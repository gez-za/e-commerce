-- ============================================================
-- NGOÀ FOOTWEAR — catalog: categories, collections, products,
-- images, variants
-- ============================================================

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 80),
  description text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 80),
  description text,
  cover_image_url text,
  status text not null default 'published' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger collections_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 120),
  description text not null check (length(description) between 1 and 5000),
  category_id uuid not null references public.categories (id) on delete restrict,
  collection_id uuid references public.collections (id) on delete set null,
  price_xaf bigint not null check (price_xaf > 0),
  compare_at_price_xaf bigint check (compare_at_price_xaf is null or compare_at_price_xaf > price_xaf),
  model_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_featured boolean not null default false,
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  sales_count integer not null default 0 check (sales_count >= 0),
  material text,
  care text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_status_idx on public.products (status);
create index products_category_idx on public.products (category_id);
create index products_collection_idx on public.products (collection_id);
create index products_created_idx on public.products (created_at desc);
create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, position);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text not null check (length(size) between 1 and 12),
  color_name text not null check (length(color_name) between 1 and 40),
  color_hex text check (color_hex is null or color_hex ~ '^#[0-9a-fA-F]{6}$'),
  sku text not null unique,
  price_xaf bigint check (price_xaf is null or price_xaf > 0),
  created_at timestamptz not null default now(),
  unique (product_id, size, color_name)
);

create index product_variants_product_idx on public.product_variants (product_id);
create index product_variants_color_idx on public.product_variants (color_name);
create index product_variants_size_idx on public.product_variants (size);
