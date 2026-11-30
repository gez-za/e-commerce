-- ============================================================
-- NGOÀ FOOTWEAR — commerce: customers, delivery zones, orders
-- ============================================================

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 80),
  description text,
  fee_xaf bigint not null default 0 check (fee_xaf >= 0),
  estimated_days text not null check (length(estimated_days) between 1 and 60),
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger delivery_zones_updated_at
  before update on public.delivery_zones
  for each row execute function public.set_updated_at();

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique check (phone ~ '^[26][0-9]{8}$'),
  full_name text not null check (length(full_name) between 1 and 80),
  email text,
  city text,
  neighborhood text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_name_idx on public.customers (full_name);

create trigger customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^NGO-[A-HJ-NP-Z2-9]{6}$'),
  customer_id uuid not null references public.customers (id) on delete restrict,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')
  ),
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  subtotal_xaf bigint not null check (subtotal_xaf >= 0),
  delivery_fee_xaf bigint not null default 0 check (delivery_fee_xaf >= 0),
  total_xaf bigint not null check (total_xaf >= 0),
  delivery_zone_id uuid references public.delivery_zones (id) on delete set null,
  city text not null check (length(city) between 1 and 60),
  neighborhood text not null check (length(neighborhood) between 1 and 60),
  address text not null check (length(address) between 1 and 200),
  delivery_instructions text,
  phone text not null check (phone ~ '^[26][0-9]{8}$'),
  email text,
  admin_note text,
  cancelled_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz
);

create index orders_status_idx on public.orders (status, created_at desc);
create index orders_customer_idx on public.orders (customer_id);
create index orders_phone_idx on public.orders (phone);
create index orders_created_idx on public.orders (created_at desc);

create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_slug text not null,
  product_name text not null,
  product_image text,
  variant_size text not null,
  variant_color text not null,
  sku text not null,
  unit_price_xaf bigint not null check (unit_price_xaf >= 0),
  quantity integer not null check (quantity > 0),
  line_total_xaf bigint not null check (line_total_xaf >= 0)
);

create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
