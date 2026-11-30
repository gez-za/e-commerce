-- ============================================================
-- NGOÀ FOOTWEAR — settings + newsletter
-- ============================================================

create table public.store_settings (
  key text primary key check (length(key) between 1 and 60),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create trigger store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source text not null default 'site',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index newsletter_created_idx on public.newsletter_subscribers (created_at desc);

-- default store settings
insert into public.store_settings (key, value) values
  ('store', jsonb_build_object(
    'storeName', 'NGOÀ FOOTWEAR',
    'announcement', 'Livraison offerte à Douala dès 60 000 FCFA',
    'contactPhone', '+237 690 000 000',
    'contactEmail', 'contact@ngoa-footwear.cm',
    'whatsapp', '+237 690 000 000',
    'addressLine', 'Bonapriso, Douala, Cameroun',
    'instagramUrl', 'https://instagram.com/ngoa.footwear',
    'facebookUrl', 'https://facebook.com/ngoa.footwear',
    'tiktokUrl', null,
    'heroTitle', 'Marchez avec intention.',
    'heroSubtitle', 'Sneakers premium, éditions limitées, livrées dans tout le Cameroun.',
    'aboutText', null,
    'deliveryInfo', null,
    'returnPolicy', null,
    'legalInfo', null
  )),
  ('homepage', jsonb_build_object(
    'featuredCollectionSlug', 'classiques',
    'storyTitle', 'Une maison camerounaise',
    'storyText', 'NGOÀ FOOTWEAR habille les pas avec exigence : matières choisies, séries limitées, finitions irréprochables.'
  )),
  ('payments', jsonb_build_array(
    jsonb_build_object('id', 'cod', 'label', 'Paiement à la livraison', 'active', true)
  ));

-- default delivery zones (fees editable by the owner)
insert into public.delivery_zones (slug, name, description, fee_xaf, estimated_days, active, position) values
  ('douala', 'Douala', 'Livraison dans tout Douala', 1000, '24 à 48 h', true, 0),
  ('yaounde', 'Yaoundé', 'Livraison dans tout Yaoundé', 1500, '24 à 48 h', true, 1),
  ('autres-villes', 'Autres villes', 'Bafoussam, Kribi, Limbe, Garoua et le reste du pays', 2500, '2 à 5 jours', true, 2);
