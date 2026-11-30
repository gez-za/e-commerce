-- ============================================================
-- NGOÀ FOOTWEAR — inventory: stock levels + movement history
--
-- Policy: stock is RESERVED (held) when an order is placed, so
-- pending orders can never oversell. Cancellation releases the
-- reservation. Delivery converts the reservation into a sale.
-- ============================================================

create table public.inventory (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now(),
  constraint inventory_reserved_lte_on_hand check (quantity_reserved <= quantity_on_hand)
);

create index inventory_low_stock_idx
  on public.inventory (variant_id)
  where quantity_on_hand - quantity_reserved <= low_stock_threshold;

create trigger inventory_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  delta_on_hand integer not null,
  delta_reserved integer not null default 0,
  reason text not null check (
    reason in (
      'order_reserved',
      'order_released',
      'order_delivered',
      'manual_entry',
      'manual_exit',
      'adjustment'
    )
  ),
  reference text,
  note text,
  created_by uuid,
  created_at timestamptz not null default now()
);

create index stock_movements_variant_idx on public.stock_movements (variant_id, created_at desc);
create index stock_movements_reference_idx on public.stock_movements (reference);
