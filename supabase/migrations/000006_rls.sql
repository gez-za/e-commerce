-- ============================================================
-- NGOÀ FOOTWEAR — Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory enable row level security;
alter table public.stock_movements enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- ---------- profiles ----------

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------- categories ----------

create policy "categories_public_read"
  on public.categories for select
  using (true);

create policy "categories_admin_write"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- collections ----------

create policy "collections_public_read"
  on public.collections for select
  using (status = 'published' or public.is_admin());

create policy "collections_admin_write"
  on public.collections for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- products ----------

create policy "products_public_read"
  on public.products for select
  using (status = 'published' or public.is_admin());

create policy "products_admin_write"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- product_images ----------

create policy "product_images_public_read"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id
        and p.status = 'published'
    )
  );

create policy "product_images_admin_write"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- product_variants ----------

create policy "product_variants_public_read"
  on public.product_variants for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id
        and p.status = 'published'
    )
  );

create policy "product_variants_admin_write"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- inventory ----------

-- stock levels are public (needed for availability), writes only via RPC
create policy "inventory_public_read"
  on public.inventory for select
  using (true);

-- ---------- stock_movements ----------

create policy "stock_movements_admin_read"
  on public.stock_movements for select
  using (public.is_admin());

-- ---------- delivery_zones ----------

create policy "delivery_zones_public_read"
  on public.delivery_zones for select
  using (active = true or public.is_admin());

create policy "delivery_zones_admin_write"
  on public.delivery_zones for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- customers ----------

create policy "customers_admin_read"
  on public.customers for select
  using (public.is_admin());

create policy "customers_admin_update"
  on public.customers for update
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- orders ----------

create policy "orders_admin_read"
  on public.orders for select
  using (public.is_admin());

-- no insert/update policies: orders change only through SECURITY DEFINER RPCs

-- ---------- order_items ----------

create policy "order_items_admin_read"
  on public.order_items for select
  using (public.is_admin());

-- ---------- store_settings ----------

create policy "settings_public_read"
  on public.store_settings for select
  using (true);

create policy "settings_admin_write"
  on public.store_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- newsletter ----------

create policy "newsletter_insert"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "newsletter_admin_read"
  on public.newsletter_subscribers for select
  using (public.is_admin());

create policy "newsletter_admin_update"
  on public.newsletter_subscribers for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "newsletter_admin_delete"
  on public.newsletter_subscribers for delete
  using (public.is_admin());
