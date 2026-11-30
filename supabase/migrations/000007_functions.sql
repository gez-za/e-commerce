-- ============================================================
-- NGOÀ FOOTWEAR — database functions (RPCs)
-- All money, stock and status transitions are computed here.
-- ============================================================

-- ---------- helpers ----------

create or replace function public.normalize_phone(p_input text)
returns text
language plpgsql
immutable
as $$
declare
  v_digits text := regexp_replace(coalesce(p_input, ''), '\D', '', 'g');
begin
  if length(v_digits) > 9 and left(v_digits, 3) = '237' then
    v_digits := substr(v_digits, 4);
  end if;
  if length(v_digits) = 10 and left(v_digits, 1) = '0' then
    v_digits := substr(v_digits, 2);
  end if;
  if length(v_digits) = 9 and v_digits ~ '^[26][0-9]{8}$' then
    return v_digits;
  end if;
  return null;
end;
$$;

-- ---------- place order (guest checkout, cash on delivery) ----------

create or replace function public.place_order(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text := nullif(trim(coalesce(p_payload ->> 'fullName', '')), '');
  v_phone text;
  v_email text := nullif(lower(trim(coalesce(p_payload ->> 'email', ''))), '');
  v_city text := nullif(trim(coalesce(p_payload ->> 'city', '')), '');
  v_neighborhood text := nullif(trim(coalesce(p_payload ->> 'neighborhood', '')), '');
  v_address text := nullif(trim(coalesce(p_payload ->> 'address', '')), '');
  v_instructions text := nullif(trim(coalesce(p_payload ->> 'deliveryInstructions', '')), '');
  v_zone_id uuid := nullif(p_payload ->> 'deliveryZoneId', '')::uuid;
  v_items jsonb := p_payload -> 'items';
  v_items_out jsonb := '[]'::jsonb;
  v_zone public.delivery_zones%rowtype;
  v_item record;
  v_out jsonb;
  v_rec record;
  v_customer_id uuid;
  v_order_id uuid;
  v_reference text;
  v_subtotal bigint := 0;
  v_fee bigint;
  v_total bigint;
  v_unit bigint;
  v_available integer;
  v_recent integer;
  v_attempts integer := 0;
begin
  if v_full_name is null or length(v_full_name) < 2 or length(v_full_name) > 80 then
    raise exception 'Nom complet invalide';
  end if;

  v_phone := public.normalize_phone(p_payload ->> 'phone');
  if v_phone is null then
    raise exception 'Numéro de téléphone invalide';
  end if;

  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Adresse email invalide';
  end if;
  if v_city is null or length(v_city) > 60 then
    raise exception 'Ville invalide';
  end if;
  if v_neighborhood is null or length(v_neighborhood) > 60 then
    raise exception 'Quartier invalide';
  end if;
  if v_address is null or length(v_address) < 5 or length(v_address) > 200 then
    raise exception 'Adresse de livraison invalide';
  end if;
  if v_instructions is not null and length(v_instructions) > 300 then
    raise exception 'Instructions de livraison trop longues';
  end if;

  if v_zone_id is null then
    raise exception 'Zone de livraison requise';
  end if;
  select * into v_zone from public.delivery_zones where id = v_zone_id and active = true;
  if not found then
    raise exception 'Zone de livraison indisponible';
  end if;
  v_fee := v_zone.fee_xaf;

  -- basic anti-abuse: max 5 orders per phone number per hour
  select count(*) into v_recent from public.orders
    where phone = v_phone and created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    raise exception 'Trop de commandes récentes, réessayez plus tard';
  end if;

  if jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) = 0 then
    raise exception 'Votre panier est vide';
  end if;
  if jsonb_array_length(v_items) > 50 then
    raise exception 'Panier trop volumineux';
  end if;

  -- reject malformed lines before any casts
  if exists (
    select 1
    from jsonb_array_elements(v_items) as elem
    where jsonb_typeof(elem -> 'variantId') is distinct from 'string'
       or coalesce(elem ->> 'variantId', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or coalesce(elem ->> 'quantity', '') !~ '^[0-9]{1,2}$'
  ) then
    raise exception 'Panier invalide';
  end if;

  -- validate, lock and price each line (ordered by variant id: no deadlocks)
  for v_item in
    select
      (elem ->> 'variantId')::uuid as vid,
      sum((elem ->> 'quantity')::int)::int as qty
    from jsonb_array_elements(v_items) as elem
    group by 1
    order by 1
  loop
    if v_item.qty is null or v_item.qty < 1 or v_item.qty > 20 then
      raise exception 'Quantité invalide';
    end if;

    perform 1 from public.inventory where variant_id = v_item.vid for update;

    select
      var.id,
      var.size,
      var.color_name,
      var.sku,
      var.price_xaf as variant_price,
      p.id as product_id,
      p.name as product_name,
      p.slug as product_slug,
      p.price_xaf as product_price,
      p.status as product_status,
      coalesce(inv.quantity_on_hand, 0) as quantity_on_hand,
      coalesce(inv.quantity_reserved, 0) as quantity_reserved,
      (
        select pi.url from public.product_images pi
        where pi.product_id = p.id
        order by pi.position
        limit 1
      ) as image_url
    into v_rec
    from public.product_variants var
    join public.products p on p.id = var.product_id
    left join public.inventory inv on inv.variant_id = var.id
    where var.id = v_item.vid;

    if not found then
      raise exception 'Produit ou variante introuvable';
    end if;
    if v_rec.product_status <> 'published' then
      raise exception 'Ce produit n''est plus disponible';
    end if;

    v_available := v_rec.quantity_on_hand - v_rec.quantity_reserved;
    if v_available < v_item.qty then
      raise exception 'Stock insuffisant pour % (taille %)', v_rec.product_name, v_rec.size;
    end if;

    v_unit := coalesce(v_rec.variant_price, v_rec.product_price);
    v_subtotal := v_subtotal + (v_unit * v_item.qty);

    v_items_out := v_items_out || jsonb_build_array(jsonb_build_object(
      'variantId', v_rec.id,
      'productId', v_rec.product_id,
      'qty', v_item.qty,
      'unitPrice', v_unit,
      'lineTotal', v_unit * v_item.qty,
      'name', v_rec.product_name,
      'slug', v_rec.product_slug,
      'image', v_rec.image_url,
      'size', v_rec.size,
      'color', v_rec.color_name,
      'sku', v_rec.sku
    ));
  end loop;

  if jsonb_array_length(v_items_out) = 0 then
    raise exception 'Votre panier est vide';
  end if;

  v_total := v_subtotal + v_fee;

  -- customer (upsert by phone)
  insert into public.customers (phone, full_name, email, city, neighborhood, address)
  values (v_phone, v_full_name, v_email, v_city, v_neighborhood, v_address)
  on conflict (phone) do update set
    full_name = excluded.full_name,
    email = coalesce(excluded.email, public.customers.email),
    city = excluded.city,
    neighborhood = excluded.neighborhood,
    address = excluded.address
  returning id into v_customer_id;

  -- unique human-friendly reference
  loop
    v_reference := 'NGO-' || (
      select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
      from generate_series(1, 6)
    );
    exit when not exists (select 1 from public.orders where reference = v_reference);
    v_attempts := v_attempts + 1;
    if v_attempts >= 20 then
      raise exception 'Impossible de générer une référence de commande';
    end if;
  end loop;

  insert into public.orders (
    reference, customer_id, status, payment_method, payment_status,
    subtotal_xaf, delivery_fee_xaf, total_xaf, delivery_zone_id,
    city, neighborhood, address, delivery_instructions, phone, email
  ) values (
    v_reference, v_customer_id, 'pending', 'cod', 'unpaid',
    v_subtotal, v_fee, v_total, v_zone.id,
    v_city, v_neighborhood, v_address, v_instructions, v_phone, v_email
  )
  returning id into v_order_id;

  -- order lines + stock reservation
  for v_out in select jsonb_array_elements(v_items_out) loop
    insert into public.order_items (
      order_id, product_id, variant_id, product_slug, product_name, product_image,
      variant_size, variant_color, sku, unit_price_xaf, quantity, line_total_xaf
    ) values (
      v_order_id,
      (v_out ->> 'productId')::uuid,
      (v_out ->> 'variantId')::uuid,
      v_out ->> 'slug',
      v_out ->> 'name',
      v_out ->> 'image',
      v_out ->> 'size',
      v_out ->> 'color',
      v_out ->> 'sku',
      (v_out ->> 'unitPrice')::bigint,
      (v_out ->> 'qty')::int,
      (v_out ->> 'lineTotal')::bigint
    );

    update public.inventory
      set quantity_reserved = quantity_reserved + (v_out ->> 'qty')::int
      where variant_id = (v_out ->> 'variantId')::uuid;

    insert into public.stock_movements (variant_id, delta_on_hand, delta_reserved, reason, reference)
    values ((v_out ->> 'variantId')::uuid, 0, (v_out ->> 'qty')::int, 'order_reserved', v_reference);
  end loop;

  return jsonb_build_object(
    'reference', v_reference,
    'orderId', v_order_id,
    'subtotalXaf', v_subtotal,
    'deliveryFeeXaf', v_fee,
    'totalXaf', v_total,
    'deliveryZone', v_zone.name,
    'estimatedDays', v_zone.estimated_days
  );
end;
$$;

revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated, service_role;

-- ---------- order status transitions (admin) ----------

create or replace function public.update_order_status(
  p_order_id uuid,
  p_status text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_line record;
  v_new_on_hand integer;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé';
  end if;
  if p_status not in ('confirmed', 'preparing', 'shipped', 'delivered', 'cancelled') then
    raise exception 'Statut invalide';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Commande introuvable';
  end if;

  if p_status = 'confirmed' then
    if v_order.status <> 'pending' then
      raise exception 'Seule une commande en attente peut être confirmée';
    end if;
    update public.orders
      set status = 'confirmed', confirmed_at = now(), admin_note = coalesce(p_note, admin_note)
      where id = p_order_id;

  elsif p_status = 'preparing' then
    if v_order.status <> 'confirmed' then
      raise exception 'Seule une commande confirmée peut être préparée';
    end if;
    update public.orders
      set status = 'preparing', admin_note = coalesce(p_note, admin_note)
      where id = p_order_id;

  elsif p_status = 'shipped' then
    if v_order.status <> 'preparing' then
      raise exception 'Seule une commande en préparation peut être expédiée';
    end if;
    update public.orders
      set status = 'shipped', shipped_at = now(), admin_note = coalesce(p_note, admin_note)
      where id = p_order_id;

  elsif p_status = 'delivered' then
    if v_order.status <> 'shipped' then
      raise exception 'Seule une commande expédiée peut être livrée';
    end if;

    for v_line in
      select variant_id, quantity from public.order_items where order_id = p_order_id
    loop
      if v_line.variant_id is not null then
        update public.inventory
          set quantity_on_hand = quantity_on_hand - v_line.quantity,
              quantity_reserved = quantity_reserved - v_line.quantity
          where variant_id = v_line.variant_id
          returning quantity_on_hand into v_new_on_hand;

        if v_line.product_id is not null then
          update public.products
            set sales_count = sales_count + v_line.quantity
            where id = v_line.product_id;
        end if;

        insert into public.stock_movements (variant_id, delta_on_hand, delta_reserved, reason, reference, created_by)
        values (v_line.variant_id, -v_line.quantity, -v_line.quantity, 'order_delivered', v_order.reference, auth.uid());
      end if;
    end loop;

    -- cash on delivery: money is collected at delivery
    update public.orders
      set status = 'delivered',
          delivered_at = now(),
          payment_status = 'paid',
          admin_note = coalesce(p_note, admin_note)
      where id = p_order_id;

  elsif p_status = 'cancelled' then
    if v_order.status not in ('pending', 'confirmed', 'preparing') then
      raise exception 'Cette commande ne peut plus être annulée';
    end if;

    for v_line in
      select variant_id, quantity from public.order_items where order_id = p_order_id
    loop
      if v_line.variant_id is not null then
        update public.inventory
          set quantity_reserved = quantity_reserved - v_line.quantity
          where variant_id = v_line.variant_id;

        insert into public.stock_movements (variant_id, delta_on_hand, delta_reserved, reason, reference, note, created_by)
        values (v_line.variant_id, 0, -v_line.quantity, 'order_released', v_order.reference, p_note, auth.uid());
      end if;
    end loop;

    update public.orders
      set status = 'cancelled',
          cancelled_at = now(),
          cancelled_reason = coalesce(p_note, 'Annulée par l''administration'),
          admin_note = coalesce(p_note, admin_note)
      where id = p_order_id;
  end if;

  select * into v_order from public.orders where id = p_order_id;

  return jsonb_build_object(
    'id', v_order.id,
    'reference', v_order.reference,
    'status', v_order.status,
    'paymentStatus', v_order.payment_status,
    'totalXaf', v_order.total_xaf
  );
end;
$$;

revoke all on function public.update_order_status(uuid, text, text) from public;
grant execute on function public.update_order_status(uuid, text, text) to authenticated, service_role;

-- ---------- secure order tracking ----------

create or replace function public.track_order(p_reference text, p_phone text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_zone public.delivery_zones%rowtype;
  v_phone text;
  v_items jsonb;
begin
  v_phone := public.normalize_phone(p_phone);
  if p_reference is null or v_phone is null then
    return jsonb_build_object('found', false);
  end if;
  if upper(p_reference) !~ '^NGO-[A-HJ-NP-Z2-9]{6}$' then
    return jsonb_build_object('found', false);
  end if;

  select * into v_order
    from public.orders
    where reference = upper(p_reference)
      and phone = v_phone
    limit 1;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select * into v_zone from public.delivery_zones where id = v_order.delivery_zone_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'name', oi.product_name,
        'size', oi.variant_size,
        'color', oi.variant_color,
        'quantity', oi.quantity,
        'image', oi.product_image,
        'lineTotalXaf', oi.line_total_xaf
      )
      order by oi.id
    ),
    '[]'::jsonb
  )
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  return jsonb_build_object(
    'found', true,
    'reference', v_order.reference,
    'status', v_order.status,
    'createdAt', v_order.created_at,
    'confirmedAt', v_order.confirmed_at,
    'shippedAt', v_order.shipped_at,
    'deliveredAt', v_order.delivered_at,
    'cancelledAt', v_order.cancelled_at,
    'cancelledReason', v_order.cancelled_reason,
    'paymentMethod', v_order.payment_method,
    'paymentStatus', v_order.payment_status,
    'subtotalXaf', v_order.subtotal_xaf,
    'deliveryFeeXaf', v_order.delivery_fee_xaf,
    'totalXaf', v_order.total_xaf,
    'city', v_order.city,
    'neighborhood', v_order.neighborhood,
    'deliveryZone', case when v_zone.id is null then null else v_zone.name end,
    'estimatedDays', case when v_zone.id is null then null else v_zone.estimated_days end,
    'items', v_items
  );
end;
$$;

revoke all on function public.track_order(text, text) from public;
grant execute on function public.track_order(text, text) to anon, authenticated, service_role;

-- ---------- stock adjustment (admin) ----------

create or replace function public.adjust_inventory(
  p_variant_id uuid,
  p_change integer,
  p_reason text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.inventory%rowtype;
  v_new_on_hand integer;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé';
  end if;
  if p_reason not in ('manual_entry', 'manual_exit', 'adjustment') then
    raise exception 'Motif invalide';
  end if;
  if p_change is null or p_change = 0 or abs(p_change) > 9999 then
    raise exception 'Quantité invalide';
  end if;

  select * into v_row from public.inventory where variant_id = p_variant_id for update;
  if not found then
    raise exception 'Aucun enregistrement de stock pour cette variante';
  end if;

  v_new_on_hand := v_row.quantity_on_hand + p_change;
  if v_new_on_hand < 0 then
    raise exception 'Le stock ne peut pas devenir négatif';
  end if;
  if v_new_on_hand < v_row.quantity_reserved then
    raise exception 'Le stock ne peut pas être inférieur aux commandes en cours';
  end if;

  update public.inventory
    set quantity_on_hand = v_new_on_hand
    where variant_id = p_variant_id;

  insert into public.stock_movements (variant_id, delta_on_hand, delta_reserved, reason, note, created_by)
  values (p_variant_id, p_change, 0, p_reason, p_note, auth.uid());

  return jsonb_build_object(
    'variantId', p_variant_id,
    'quantityOnHand', v_new_on_hand,
    'quantityReserved', v_row.quantity_reserved,
    'available', v_new_on_hand - v_row.quantity_reserved
  );
end;
$$;

revoke all on function public.adjust_inventory(uuid, integer, text, text) from public;
grant execute on function public.adjust_inventory(uuid, integer, text, text) to authenticated, service_role;

-- ---------- dashboard metrics ----------

create or replace function public.get_admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_stats jsonb;
  v_recent jsonb;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé';
  end if;

  select coalesce(jsonb_agg(entry), '[]'::jsonb)
  into v_recent
  from (
    select jsonb_build_object(
        'id', o.id,
        'reference', o.reference,
        'status', o.status,
        'totalXaf', o.total_xaf,
        'createdAt', o.created_at,
        'customerName', c.full_name,
        'city', o.city
      ) as entry
    from public.orders o
    join public.customers c on c.id = o.customer_id
    order by o.created_at desc
    limit 8
  ) recent;

  select jsonb_build_object(
    'orders', (
      select jsonb_build_object(
        'totalOrders', count(*),
        'pendingOrders', count(*) filter (where status = 'pending'),
        'confirmedOrders', count(*) filter (where status = 'confirmed'),
        'preparingOrders', count(*) filter (where status = 'preparing'),
        'shippedOrders', count(*) filter (where status = 'shipped'),
        'deliveredOrders', count(*) filter (where status = 'delivered'),
        'cancelledOrders', count(*) filter (where status = 'cancelled'),
        'orderedRevenueXaf', coalesce(sum(total_xaf) filter (where status <> 'cancelled'), 0),
        'collectedRevenueXaf', coalesce(sum(total_xaf) filter (where status = 'delivered' and payment_status = 'paid'), 0),
        'awaitingPaymentXaf', coalesce(sum(total_xaf) filter (where status in ('pending', 'confirmed', 'preparing', 'shipped')), 0)
      ) from public.orders
    ),
    'customers', (select count(*) from public.customers),
    'products', (select count(*) from public.products),
    'publishedProducts', (select count(*) from public.products where status = 'published'),
    'lowStock', (select count(*) from public.inventory where quantity_on_hand - quantity_reserved <= low_stock_threshold),
    'outOfStock', (select count(*) from public.inventory where quantity_on_hand - quantity_reserved <= 0),
    'newsletter', (select count(*) from public.newsletter_subscribers where active),
    'recentOrders', v_recent
  ) into v_stats;

  return v_stats;
end;
$$;

revoke all on function public.get_admin_stats() from public;
grant execute on function public.get_admin_stats() to authenticated, service_role;
