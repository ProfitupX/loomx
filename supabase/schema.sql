-- ============================================================================
-- LOOMX® SOUNDWEAR — COMPLETE SUPABASE POSTGRES SCHEMA, RLS & ADMIN CRUD RPCs
-- Run this entire script once in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Extensions & Private Schema (keeps admin secrets off the public Data API)
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon, authenticated;

-- 2. Private Admin Auth & Session Tables
create table if not exists private.admin_config (
  id smallint primary key default 1 check (id = 1),
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists private.admin_sessions (
  token text primary key,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Seed Admin Password: Ganesh555@ (bcrypt salted hash, never stored in plain text)
insert into private.admin_config (id, password_hash)
values (1, extensions.crypt('Ganesh555@', extensions.gen_salt('bf')))
on conflict (id) do update
  set password_hash = excluded.password_hash,
      updated_at = now();

-- 3. Public Storefront & Operations Tables (Postgres Best Practices)
create table if not exists public.product_settings (
  id smallint primary key default 1 check (id = 1),
  brand text not null default 'Loomx®',
  product_name text not null default 'Loomx® Spotify Smart Tee',
  edition text not null default '240 GSM Oversized Smartwear',
  subtitle text not null default 'Tap any phone on the tee to play your Spotify song with your favorite people.',
  fabric text not null default '240 GSM Heavyweight French Terry Cotton',
  offer_price numeric(10,2) not null default 999.00 check (offer_price >= 0),
  real_price numeric(10,2) not null default 1199.00 check (real_price >= 0),
  upi_id text not null default '8015078755@paytm',
  merchant_name text not null default 'Loomx Smartwear',
  is_drop_live boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.product_bundles (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  qty integer not null check (qty > 0),
  badge text not null default '',
  tagline text not null default '',
  price numeric(10,2) not null check (price >= 0),
  compare_at numeric(10,2) not null check (compare_at >= 0),
  advance numeric(10,2) not null check (advance >= 0),
  cod numeric(10,2) not null check (cod >= 0),
  save_text text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_sizes (
  id bigint generated always as identity primary key,
  label text not null unique,
  stock integer not null default 10 check (stock >= 0),
  is_hot boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.song_presets (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  artist text not null,
  duration text not null default '3:21',
  mood text not null,
  spotify_url text not null default '',
  dedication_placeholder text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_code text not null unique,
  bundle_slug text not null default 'solo',
  bundle_name text not null,
  qty integer not null default 1 check (qty > 0),
  size_label text not null,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  advance_amount numeric(10,2) not null check (advance_amount >= 0),
  cod_amount numeric(10,2) not null check (cod_amount >= 0),
  song_title text not null default '',
  spotify_url text not null default '',
  dedication_name text not null default '',
  dedication_note text not null default '',
  customer_name text not null,
  customer_phone text not null,
  pincode text not null,
  city text not null,
  address text not null,
  utr_ref text not null default '',
  payment_screenshot_url text not null default '',
  payment_status text not null default 'Pending Verification'
    check (payment_status in ('Pending Verification', '50% UPI Verified', 'Fully Paid', 'Refunded', 'Rejected')),
  order_status text not null default 'New Order'
    check (order_status in ('New Order', 'Song Synced', 'Dispatched', 'Delivered', 'Cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_order_status on public.orders (order_status);
create index if not exists idx_orders_payment_status on public.orders (payment_status);
create index if not exists idx_orders_phone on public.orders (customer_phone);

create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  customer_name text not null,
  city text not null,
  tag text not null default 'Verified Drop',
  rating integer not null default 5 check (rating between 1 and 5),
  quote text not null,
  linked_track text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tap_portals (
  id bigint generated always as identity primary key,
  tap_code text not null unique,
  order_id bigint references public.orders(id) on delete set null,
  owner_name text not null default '',
  song_title text not null default 'Kanimaa (Retro)',
  artist text not null default 'Santhosh Narayanan',
  spotify_url text not null default 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
  dedication_name text not null default '',
  dedication_note text not null default '',
  mood_label text not null default 'Couple Vibe',
  pin_hash text not null default '',
  is_claimed boolean not null default false,
  tap_count integer not null default 0 check (tap_count >= 0),
  last_tapped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tap_portals_code on public.tap_portals (tap_code);

create table if not exists public.portal_vibes (
  id bigint generated always as identity primary key,
  portal_id bigint not null references public.tap_portals(id) on delete cascade,
  sender_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_portal_vibes_portal_id on public.portal_vibes (portal_id, created_at desc);

-- 4. Enable Row-Level Security (RLS) on ALL public tables
alter table public.product_settings enable row level security;
alter table public.product_bundles enable row level security;
alter table public.product_sizes enable row level security;
alter table public.song_presets enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.faqs enable row level security;
alter table public.tap_portals enable row level security;
alter table public.portal_vibes enable row level security;

-- Least-privilege table grants for Data API
grant usage on schema public to anon, authenticated;
grant select on public.product_settings, public.product_bundles, public.product_sizes, public.song_presets, public.reviews, public.faqs to anon, authenticated;
revoke all on public.orders, public.tap_portals, public.portal_vibes from anon, authenticated;

-- Public Read Policies (customers can read published storefront data only)
drop policy if exists "Public read product_settings" on public.product_settings;
create policy "Public read product_settings" on public.product_settings
  for select to anon, authenticated using (true);

drop policy if exists "Public read active bundles" on public.product_bundles;
create policy "Public read active bundles" on public.product_bundles
  for select to anon, authenticated using (is_active = true);

drop policy if exists "Public read active sizes" on public.product_sizes;
create policy "Public read active sizes" on public.product_sizes
  for select to anon, authenticated using (is_active = true);

drop policy if exists "Public read active songs" on public.song_presets;
create policy "Public read active songs" on public.song_presets
  for select to anon, authenticated using (is_active = true);

drop policy if exists "Public read published reviews" on public.reviews;
create policy "Public read published reviews" on public.reviews
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Public read published faqs" on public.faqs;
create policy "Public read published faqs" on public.faqs
  for select to anon, authenticated using (is_published = true);

-- 5. Storage Bucket for Customer UPI Payment Screenshots
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

drop policy if exists "Public upload payment proofs" on storage.objects;
create policy "Public upload payment proofs" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'payment-proofs');

drop policy if exists "Public view payment proofs" on storage.objects;
create policy "Public view payment proofs" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'payment-proofs');

-- 6. Helper: Verify Admin Session Token
create or replace function private.assert_admin(p_token text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions
as $$
begin
  if p_token is null or not exists (
    select 1
    from private.admin_sessions
    where token = p_token
      and expires_at > now()
  ) then
    raise exception 'Unauthorized: Invalid or expired admin session';
  end if;
end;
$$;

-- 7. Public Customer Checkout RPC (keeps orders SELECT locked from anon)
create or replace function public.create_customer_order(
  p_bundle_slug text,
  p_bundle_name text,
  p_qty integer,
  p_size_label text,
  p_total_amount numeric,
  p_advance_amount numeric,
  p_cod_amount numeric,
  p_song_title text,
  p_spotify_url text,
  p_dedication_name text,
  p_dedication_note text,
  p_customer_name text,
  p_customer_phone text,
  p_pincode text,
  p_city text,
  p_address text,
  p_utr_ref text,
  p_payment_screenshot_url text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text;
  v_row public.orders;
  v_pin_digits text;
begin
  if coalesce(trim(p_customer_name), '') = '' or coalesce(trim(p_customer_phone), '') = '' then
    raise exception 'Customer name and phone are required';
  end if;

  v_code := 'LMX-' || lpad((floor(random() * 900000 + 100000))::text, 6, '0');
  v_pin_digits := right(regexp_replace(trim(p_customer_phone), '\D', '', 'g'), 4);
  if length(v_pin_digits) < 4 then
    v_pin_digits := '1234';
  end if;

  insert into public.orders (
    order_code, bundle_slug, bundle_name, qty, size_label,
    total_amount, advance_amount, cod_amount,
    song_title, spotify_url, dedication_name, dedication_note,
    customer_name, customer_phone, pincode, city, address,
    utr_ref, payment_screenshot_url
  ) values (
    v_code,
    coalesce(p_bundle_slug, 'solo'),
    p_bundle_name,
    greatest(coalesce(p_qty, 1), 1),
    p_size_label,
    p_total_amount,
    p_advance_amount,
    p_cod_amount,
    coalesce(p_song_title, ''),
    coalesce(p_spotify_url, ''),
    coalesce(p_dedication_name, ''),
    coalesce(p_dedication_note, ''),
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_pincode),
    trim(p_city),
    trim(p_address),
    coalesce(trim(p_utr_ref), ''),
    coalesce(p_payment_screenshot_url, '')
  )
  returning * into v_row;

  -- Create unique Tap Portal automatically for this order (default PIN = last 4 digits of phone)
  insert into public.tap_portals (
    tap_code, order_id, owner_name, song_title, artist, spotify_url,
    dedication_name, dedication_note, mood_label, pin_hash, is_claimed
  ) values (
    v_code,
    v_row.id,
    trim(p_customer_name),
    coalesce(nullif(trim(p_song_title), ''), 'Kanimaa (Retro)'),
    'Linked on Loomx',
    coalesce(nullif(trim(p_spotify_url), ''), 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan'),
    coalesce(trim(p_dedication_name), 'Favorite Person'),
    coalesce(trim(p_dedication_note), 'Tap anytime to play our song.'),
    'Personal Mix',
    extensions.crypt(v_pin_digits, extensions.gen_salt('bf')),
    true
  )
  on conflict (tap_code) do nothing;

  -- Decrement live stock safely
  update public.product_sizes
  set stock = greatest(stock - greatest(coalesce(p_qty, 1), 1), 0)
  where label = p_size_label;

  return jsonb_build_object(
    'id', v_row.id,
    'order_code', v_row.order_code,
    'tap_code', v_code,
    'created_at', v_row.created_at
  );
end;
$$;

grant execute on function public.create_customer_order(
  text, text, integer, text, numeric, numeric, numeric,
  text, text, text, text, text, text, text, text, text, text, text
) to anon, authenticated;

-- 8. Admin Auth RPCs
create or replace function public.admin_login(p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_hash text;
  v_token text;
  v_expires timestamptz;
begin
  select password_hash into v_hash from private.admin_config where id = 1;

  if v_hash is null or extensions.crypt(coalesce(p_password, ''), v_hash) <> v_hash then
    raise exception 'Invalid password';
  end if;

  -- Clean expired sessions
  delete from private.admin_sessions where expires_at <= now();

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  v_expires := now() + interval '24 hours';

  insert into private.admin_sessions (token, expires_at)
  values (v_token, v_expires);

  return jsonb_build_object('token', v_token, 'expires_at', v_expires);
end;
$$;

create or replace function public.admin_logout(p_token text)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  delete from private.admin_sessions where token = p_token;
end;
$$;

create or replace function public.admin_change_password(p_token text, p_new_password text)
returns void
language plpgsql
security definer
set search_path = public, private, extensions
as $$
begin
  perform private.assert_admin(p_token);
  if length(coalesce(p_new_password, '')) < 6 then
    raise exception 'Password must be at least 6 characters';
  end if;
  update private.admin_config
  set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf')),
      updated_at = now()
  where id = 1;
end;
$$;

-- 9. Admin Full-Data Read RPC
create or replace function public.admin_get_all_data(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);

  return jsonb_build_object(
    'settings', (select to_jsonb(s) from public.product_settings s where s.id = 1),
    'bundles', coalesce((select jsonb_agg(b order by b.sort_order, b.id) from public.product_bundles b), '[]'::jsonb),
    'sizes', coalesce((select jsonb_agg(sz order by sz.sort_order, sz.id) from public.product_sizes sz), '[]'::jsonb),
    'songs', coalesce((select jsonb_agg(sg order by sg.sort_order, sg.id) from public.song_presets sg), '[]'::jsonb),
    'orders', coalesce((select jsonb_agg(o order by o.created_at desc) from public.orders o), '[]'::jsonb),
    'reviews', coalesce((select jsonb_agg(r order by r.created_at desc) from public.reviews r), '[]'::jsonb),
    'faqs', coalesce((select jsonb_agg(f order by f.sort_order, f.id) from public.faqs f), '[]'::jsonb),
    'portals', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'tap_code', p.tap_code,
          'order_id', p.order_id,
          'owner_name', p.owner_name,
          'song_title', p.song_title,
          'artist', p.artist,
          'spotify_url', p.spotify_url,
          'dedication_name', p.dedication_name,
          'dedication_note', p.dedication_note,
          'mood_label', p.mood_label,
          'is_claimed', p.is_claimed,
          'tap_count', p.tap_count,
          'last_tapped_at', p.last_tapped_at,
          'created_at', p.created_at
        ) order by p.created_at desc
      ) from public.tap_portals p
    ), '[]'::jsonb)
  );
end;
$$;

-- 10. Admin CRUD RPCs for Orders, Settings, Bundles, Sizes, Songs, Reviews & FAQs
create or replace function public.admin_upsert_order(
  p_token text,
  p_id bigint default null,
  p_bundle_name text default 'Solo Drop',
  p_qty integer default 1,
  p_size_label text default 'L',
  p_total_amount numeric default 999,
  p_advance_amount numeric default 499.5,
  p_cod_amount numeric default 499.5,
  p_song_title text default '',
  p_spotify_url text default '',
  p_dedication_name text default '',
  p_dedication_note text default '',
  p_customer_name text default '',
  p_customer_phone text default '',
  p_pincode text default '',
  p_city text default '',
  p_address text default '',
  p_utr_ref text default '',
  p_payment_screenshot_url text default '',
  p_payment_status text default 'Pending Verification',
  p_order_status text default 'New Order',
  p_admin_notes text default ''
)
returns public.orders
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.orders;
  v_code text;
begin
  perform private.assert_admin(p_token);

  if p_id is null then
    v_code := 'LMX-' || lpad((floor(random() * 900000 + 100000))::text, 6, '0');
    insert into public.orders (
      order_code, bundle_slug, bundle_name, qty, size_label,
      total_amount, advance_amount, cod_amount,
      song_title, spotify_url, dedication_name, dedication_note,
      customer_name, customer_phone, pincode, city, address,
      utr_ref, payment_screenshot_url, payment_status, order_status, admin_notes
    ) values (
      v_code, 'manual', p_bundle_name, p_qty, p_size_label,
      p_total_amount, p_advance_amount, p_cod_amount,
      p_song_title, p_spotify_url, p_dedication_name, p_dedication_note,
      p_customer_name, p_customer_phone, p_pincode, p_city, p_address,
      p_utr_ref, p_payment_screenshot_url, p_payment_status, p_order_status, p_admin_notes
    ) returning * into v_row;
  else
    update public.orders
    set bundle_name = p_bundle_name,
        qty = p_qty,
        size_label = p_size_label,
        total_amount = p_total_amount,
        advance_amount = p_advance_amount,
        cod_amount = p_cod_amount,
        song_title = p_song_title,
        spotify_url = p_spotify_url,
        dedication_name = p_dedication_name,
        dedication_note = p_dedication_note,
        customer_name = p_customer_name,
        customer_phone = p_customer_phone,
        pincode = p_pincode,
        city = p_city,
        address = p_address,
        utr_ref = p_utr_ref,
        payment_screenshot_url = p_payment_screenshot_url,
        payment_status = p_payment_status,
        order_status = p_order_status,
        admin_notes = p_admin_notes,
        updated_at = now()
    where id = p_id
    returning * into v_row;
  end if;

  return v_row;
end;
$$;

create or replace function public.admin_delete_order(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.orders where id = p_id;
end;
$$;

create or replace function public.admin_update_settings(
  p_token text,
  p_product_name text,
  p_edition text,
  p_subtitle text,
  p_fabric text,
  p_offer_price numeric,
  p_real_price numeric,
  p_upi_id text,
  p_merchant_name text,
  p_is_drop_live boolean
)
returns public.product_settings
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.product_settings;
begin
  perform private.assert_admin(p_token);
  update public.product_settings
  set product_name = p_product_name,
      edition = p_edition,
      subtitle = p_subtitle,
      fabric = p_fabric,
      offer_price = p_offer_price,
      real_price = p_real_price,
      upi_id = p_upi_id,
      merchant_name = p_merchant_name,
      is_drop_live = p_is_drop_live,
      updated_at = now()
  where id = 1
  returning * into v_row;
  return v_row;
end;
$$;

create or replace function public.admin_upsert_bundle(
  p_token text,
  p_id bigint default null,
  p_slug text default '',
  p_name text default '',
  p_qty integer default 1,
  p_badge text default '',
  p_tagline text default '',
  p_price numeric default 999,
  p_compare_at numeric default 1199,
  p_advance numeric default 499.5,
  p_cod numeric default 499.5,
  p_save_text text default '',
  p_sort_order integer default 0,
  p_is_active boolean default true
)
returns public.product_bundles
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.product_bundles;
begin
  perform private.assert_admin(p_token);
  if p_id is null then
    insert into public.product_bundles (
      slug, name, qty, badge, tagline, price, compare_at, advance, cod, save_text, sort_order, is_active
    ) values (
      p_slug, p_name, p_qty, p_badge, p_tagline, p_price, p_compare_at, p_advance, p_cod, p_save_text, p_sort_order, p_is_active
    ) returning * into v_row;
  else
    update public.product_bundles
    set slug = p_slug, name = p_name, qty = p_qty, badge = p_badge, tagline = p_tagline,
        price = p_price, compare_at = p_compare_at, advance = p_advance, cod = p_cod,
        save_text = p_save_text, sort_order = p_sort_order, is_active = p_is_active
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_delete_bundle(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.product_bundles where id = p_id;
end;
$$;

create or replace function public.admin_upsert_size(
  p_token text,
  p_id bigint default null,
  p_label text default '',
  p_stock integer default 10,
  p_is_hot boolean default false,
  p_sort_order integer default 0,
  p_is_active boolean default true
)
returns public.product_sizes
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.product_sizes;
begin
  perform private.assert_admin(p_token);
  if p_id is null then
    insert into public.product_sizes (label, stock, is_hot, sort_order, is_active)
    values (p_label, p_stock, p_is_hot, p_sort_order, p_is_active)
    returning * into v_row;
  else
    update public.product_sizes
    set label = p_label, stock = p_stock, is_hot = p_is_hot, sort_order = p_sort_order, is_active = p_is_active
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_delete_size(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.product_sizes where id = p_id;
end;
$$;

create or replace function public.admin_upsert_song(
  p_token text,
  p_id bigint default null,
  p_slug text default '',
  p_title text default '',
  p_artist text default '',
  p_duration text default '3:21',
  p_mood text default '',
  p_spotify_url text default '',
  p_dedication_placeholder text default '',
  p_sort_order integer default 0,
  p_is_active boolean default true
)
returns public.song_presets
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.song_presets;
begin
  perform private.assert_admin(p_token);
  if p_id is null then
    insert into public.song_presets (slug, title, artist, duration, mood, spotify_url, dedication_placeholder, sort_order, is_active)
    values (p_slug, p_title, p_artist, p_duration, p_mood, p_spotify_url, p_dedication_placeholder, p_sort_order, p_is_active)
    returning * into v_row;
  else
    update public.song_presets
    set slug = p_slug, title = p_title, artist = p_artist, duration = p_duration, mood = p_mood,
        spotify_url = p_spotify_url, dedication_placeholder = p_dedication_placeholder,
        sort_order = p_sort_order, is_active = p_is_active
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_delete_song(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.song_presets where id = p_id;
end;
$$;

create or replace function public.admin_upsert_review(
  p_token text,
  p_id bigint default null,
  p_customer_name text default '',
  p_city text default '',
  p_tag text default 'Verified Drop',
  p_rating integer default 5,
  p_quote text default '',
  p_linked_track text default '',
  p_is_published boolean default true
)
returns public.reviews
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.reviews;
begin
  perform private.assert_admin(p_token);
  if p_id is null then
    insert into public.reviews (customer_name, city, tag, rating, quote, linked_track, is_published)
    values (p_customer_name, p_city, p_tag, p_rating, p_quote, p_linked_track, p_is_published)
    returning * into v_row;
  else
    update public.reviews
    set customer_name = p_customer_name, city = p_city, tag = p_tag, rating = p_rating,
        quote = p_quote, linked_track = p_linked_track, is_published = p_is_published
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_delete_review(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.reviews where id = p_id;
end;
$$;

create or replace function public.admin_upsert_faq(
  p_token text,
  p_id bigint default null,
  p_question text default '',
  p_answer text default '',
  p_sort_order integer default 0,
  p_is_published boolean default true
)
returns public.faqs
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_row public.faqs;
begin
  perform private.assert_admin(p_token);
  if p_id is null then
    insert into public.faqs (question, answer, sort_order, is_published)
    values (p_question, p_answer, p_sort_order, p_is_published)
    returning * into v_row;
  else
    update public.faqs
    set question = p_question, answer = p_answer, sort_order = p_sort_order, is_published = p_is_published
    where id = p_id
    returning * into v_row;
  end if;
  return v_row;
end;
$$;

create or replace function public.admin_delete_faq(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.faqs where id = p_id;
end;
$$;

-- 10B. Public & Admin Tap Portal RPCs (Unique ID Song Player Portal)
create or replace function public.get_tap_portal(p_tap_code text, p_record_tap boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_portal public.tap_portals;
  v_vibes jsonb;
begin
  select * into v_portal
  from public.tap_portals
  where lower(tap_code) = lower(trim(coalesce(p_tap_code, '')));

  if v_portal.id is null then
    return null;
  end if;

  if coalesce(p_record_tap, true) then
    update public.tap_portals
    set tap_count = tap_count + 1,
        last_tapped_at = now()
    where id = v_portal.id
    returning * into v_portal;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', v.id,
      'sender_name', v.sender_name,
      'message', v.message,
      'created_at', v.created_at
    ) order by v.created_at desc
  ), '[]'::jsonb)
  into v_vibes
  from (
    select id, sender_name, message, created_at
    from public.portal_vibes
    where portal_id = v_portal.id
    order by created_at desc
    limit 25
  ) v;

  return jsonb_build_object(
    'id', v_portal.id,
    'tap_code', v_portal.tap_code,
    'owner_name', v_portal.owner_name,
    'song_title', v_portal.song_title,
    'artist', v_portal.artist,
    'spotify_url', v_portal.spotify_url,
    'dedication_name', v_portal.dedication_name,
    'dedication_note', v_portal.dedication_note,
    'mood_label', v_portal.mood_label,
    'is_claimed', v_portal.is_claimed,
    'tap_count', v_portal.tap_count,
    'last_tapped_at', v_portal.last_tapped_at,
    'vibes', v_vibes
  );
end;
$$;

create or replace function public.claim_or_update_tap_portal(
  p_tap_code text,
  p_pin text default '',
  p_new_pin text default '',
  p_owner_name text default '',
  p_song_title text default '',
  p_artist text default '',
  p_spotify_url text default '',
  p_dedication_name text default '',
  p_dedication_note text default '',
  p_mood_label text default 'Couple Vibe'
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_portal public.tap_portals;
  v_final_pin text;
begin
  select * into v_portal
  from public.tap_portals
  where lower(tap_code) = lower(trim(coalesce(p_tap_code, '')));

  if v_portal.id is null then
    raise exception 'Portal not found';
  end if;

  if v_portal.is_claimed then
    if coalesce(v_portal.pin_hash, '') = '' or extensions.crypt(coalesce(p_pin, ''), v_portal.pin_hash) <> v_portal.pin_hash then
      raise exception 'Incorrect 4-digit PIN';
    end if;
    v_final_pin := nullif(trim(coalesce(p_new_pin, '')), '');
  else
    v_final_pin := coalesce(nullif(trim(coalesce(p_new_pin, '')), ''), nullif(trim(coalesce(p_pin, '')), ''));
    if v_final_pin is null or length(v_final_pin) < 4 then
      raise exception 'Please set a 4-digit PIN to protect your tee';
    end if;
  end if;

  update public.tap_portals
  set owner_name = coalesce(nullif(trim(p_owner_name), ''), owner_name),
      song_title = coalesce(nullif(trim(p_song_title), ''), song_title),
      artist = coalesce(nullif(trim(p_artist), ''), artist),
      spotify_url = coalesce(trim(p_spotify_url), spotify_url),
      dedication_name = coalesce(trim(p_dedication_name), dedication_name),
      dedication_note = coalesce(trim(p_dedication_note), dedication_note),
      mood_label = coalesce(nullif(trim(p_mood_label), ''), mood_label),
      pin_hash = case
        when v_final_pin is not null then extensions.crypt(v_final_pin, extensions.gen_salt('bf'))
        else pin_hash
      end,
      is_claimed = true,
      updated_at = now()
  where id = v_portal.id;

  return public.get_tap_portal(v_portal.tap_code, false);
end;
$$;

create or replace function public.add_portal_vibe(
  p_tap_code text,
  p_sender_name text,
  p_message text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_portal_id bigint;
  v_vibe public.portal_vibes;
begin
  if coalesce(trim(p_sender_name), '') = '' or coalesce(trim(p_message), '') = '' then
    raise exception 'Name and message are required';
  end if;

  select id into v_portal_id
  from public.tap_portals
  where lower(tap_code) = lower(trim(coalesce(p_tap_code, '')));

  if v_portal_id is null then
    raise exception 'Portal not found';
  end if;

  insert into public.portal_vibes (portal_id, sender_name, message)
  values (v_portal_id, left(trim(p_sender_name), 40), left(trim(p_message), 160))
  returning * into v_vibe;

  return jsonb_build_object(
    'id', v_vibe.id,
    'sender_name', v_vibe.sender_name,
    'message', v_vibe.message,
    'created_at', v_vibe.created_at
  );
end;
$$;

create or replace function public.admin_upsert_portal(
  p_token text,
  p_id bigint default null,
  p_tap_code text default '',
  p_owner_name text default '',
  p_song_title text default 'Kanimaa (Retro)',
  p_artist text default 'Santhosh Narayanan',
  p_spotify_url text default '',
  p_dedication_name text default '',
  p_dedication_note text default '',
  p_mood_label text default 'Couple Vibe',
  p_new_pin text default '',
  p_is_claimed boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_code text;
  v_row public.tap_portals;
begin
  perform private.assert_admin(p_token);
  v_code := coalesce(nullif(upper(trim(p_tap_code)), ''), 'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6)));

  if p_id is null then
    insert into public.tap_portals (
      tap_code, owner_name, song_title, artist, spotify_url,
      dedication_name, dedication_note, mood_label,
      pin_hash, is_claimed
    ) values (
      v_code,
      coalesce(trim(p_owner_name), ''),
      coalesce(nullif(trim(p_song_title), ''), 'Kanimaa (Retro)'),
      coalesce(nullif(trim(p_artist), ''), 'Santhosh Narayanan'),
      coalesce(trim(p_spotify_url), ''),
      coalesce(trim(p_dedication_name), ''),
      coalesce(trim(p_dedication_note), ''),
      coalesce(nullif(trim(p_mood_label), ''), 'Couple Vibe'),
      case when nullif(trim(coalesce(p_new_pin, '')), '') is not null
        then extensions.crypt(trim(p_new_pin), extensions.gen_salt('bf'))
        else ''
      end,
      coalesce(p_is_claimed, false)
    ) returning * into v_row;
  else
    update public.tap_portals
    set tap_code = v_code,
        owner_name = coalesce(trim(p_owner_name), ''),
        song_title = coalesce(nullif(trim(p_song_title), ''), song_title),
        artist = coalesce(nullif(trim(p_artist), ''), artist),
        spotify_url = coalesce(trim(p_spotify_url), ''),
        dedication_name = coalesce(trim(p_dedication_name), ''),
        dedication_note = coalesce(trim(p_dedication_note), ''),
        mood_label = coalesce(nullif(trim(p_mood_label), ''), mood_label),
        pin_hash = case when nullif(trim(coalesce(p_new_pin, '')), '') is not null
          then extensions.crypt(trim(p_new_pin), extensions.gen_salt('bf'))
          else pin_hash
        end,
        is_claimed = coalesce(p_is_claimed, is_claimed),
        updated_at = now()
    where id = p_id
    returning * into v_row;
  end if;

  return to_jsonb(v_row) - 'pin_hash';
end;
$$;

create or replace function public.admin_batch_create_portals(p_token text, p_count integer default 5)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  i integer;
  v_code text;
  v_codes text[] := '{}';
begin
  perform private.assert_admin(p_token);
  for i in 1..least(greatest(coalesce(p_count, 1), 1), 50) loop
    v_code := 'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));
    insert into public.tap_portals (tap_code, is_claimed)
    values (v_code, false)
    on conflict (tap_code) do nothing;
    v_codes := array_append(v_codes, v_code);
  end loop;
  return to_jsonb(v_codes);
end;
$$;

create or replace function public.admin_delete_portal(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.tap_portals where id = p_id;
end;
$$;

grant execute on function
  public.get_tap_portal(text, boolean),
  public.claim_or_update_tap_portal(text, text, text, text, text, text, text, text, text, text),
  public.add_portal_vibe(text, text, text)
to anon, authenticated;

-- Grant execute on Admin RPCs (all protected inside by private.assert_admin(p_token))
grant execute on function
  public.admin_login(text),
  public.admin_logout(text),
  public.admin_change_password(text, text),
  public.admin_get_all_data(text),
  public.admin_upsert_order(text, bigint, text, integer, text, numeric, numeric, numeric, text, text, text, text, text, text, text, text, text, text, text, text, text, text),
  public.admin_delete_order(text, bigint),
  public.admin_update_settings(text, text, text, text, text, numeric, numeric, text, text, boolean),
  public.admin_upsert_bundle(text, bigint, text, text, integer, text, text, numeric, numeric, numeric, numeric, text, integer, boolean),
  public.admin_delete_bundle(text, bigint),
  public.admin_upsert_size(text, bigint, text, integer, boolean, integer, boolean),
  public.admin_delete_size(text, bigint),
  public.admin_upsert_song(text, bigint, text, text, text, text, text, text, text, integer, boolean),
  public.admin_delete_song(text, bigint),
  public.admin_upsert_review(text, bigint, text, text, text, integer, text, text, boolean),
  public.admin_delete_review(text, bigint),
  public.admin_upsert_faq(text, bigint, text, text, integer, boolean),
  public.admin_delete_faq(text, bigint),
  public.admin_upsert_portal(text, bigint, text, text, text, text, text, text, text, text, text, boolean),
  public.admin_batch_create_portals(text, integer),
  public.admin_delete_portal(text, bigint)
to anon, authenticated;

-- 11. Idempotent Seed Data (populates initial website catalog cleanly)
insert into public.product_settings (id) values (1) on conflict (id) do nothing;

insert into public.product_bundles (slug, name, qty, badge, tagline, price, compare_at, advance, cod, save_text, sort_order) values
  ('solo', 'Single Tee', 1, 'Most Bought', '1 Smart Tee with your chosen Spotify song', 999, 1199, 499.50, 499.50, 'Save ₹200', 1),
  ('duo', 'Couple / Bestie Pack', 2, '2 Tees', '2 Smart Tees synced to the same song', 1898, 2398, 949.00, 949.00, 'Save ₹500', 2),
  ('squad', 'Friends Pack', 3, 'Best Value', '3 Smart Tees with your group playlist', 2697, 3597, 1348.50, 1348.50, 'Save ₹900', 3)
on conflict (slug) do nothing;

insert into public.product_sizes (label, stock, is_hot, sort_order) values
  ('S', 9, false, 1),
  ('M', 6, false, 2),
  ('L', 4, true, 3),
  ('XL', 3, true, 4),
  ('XXL', 7, false, 5)
on conflict (label) do nothing;

insert into public.song_presets (slug, title, artist, duration, mood, spotify_url, dedication_placeholder, sort_order) values
  ('kanimaa', 'Kanimaa (Retro)', 'Santhosh Narayanan', '3:42', 'Couple Vibe', 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan', 'For my favorite person — tap to play Kanimaa.', 1),
  ('manasilaayo', 'Manasilaayo (Vettaiyan)', 'Anirudh Ravichander', '3:55', 'Tamil Trending', 'https://open.spotify.com/search/Manasilaayo%20Anirudh', 'Full vibe mode with the crew!', 2),
  ('nee-kavithaigala', 'Nee Kavithaigala', 'Pradeep Kumar • Dhibu Ninan Thomas', '4:10', 'Love Song', 'https://open.spotify.com/search/Nee%20Kavithaigala', 'Tap whenever you miss me.', 3),
  ('custom-link', 'Your Own Spotify Song', 'Paste any Tamil / English song link', '∞', 'Custom Song', '', 'Paste any Spotify song or playlist link below.', 4)
on conflict (slug) do nothing;

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Meera & Siddharth', 'Chennai', 'Couple Pack', 5,
  'Gifted the second tee on his birthday. He tapped his phone on the tee and Kanimaa started playing on Spotify right away. Best gift ever!',
  'Song: Kanimaa (Retro)'
where not exists (select 1 from public.reviews where customer_name = 'Meera & Siddharth');

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Karthik Raj', 'Coimbatore', 'Single Tee', 5,
  '240 GSM cotton feels super soft and thick for daily wear. Washed it twice already and the tap-to-play song still opens in one second.',
  'Song: Manasilaayo'
where not exists (select 1 from public.reviews where customer_name = 'Karthik Raj');

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Ananya Verma', 'Bengaluru', 'Friends Pack', 5,
  'Paying 50% by UPI and 50% Cash on Delivery made ordering super easy. Uploaded the screenshot, got confirmation right away, and delivered in 4 days.',
  'Song: Nee Kavithaigala'
where not exists (select 1 from public.reviews where customer_name = 'Ananya Verma');

insert into public.faqs (question, answer, sort_order)
select 'How does the Loomx® Smart Tee play a song on a phone?',
  'Hold the top or back of any iPhone or Android phone near the tee for 1 second. Your selected Spotify song or playlist opens right away on screen—no extra app or battery needed.',
  1
where not exists (select 1 from public.faqs where question like 'How does the Loomx%');

insert into public.faqs (question, answer, sort_order)
select 'Can I choose my own Tamil or favorite Spotify song?',
  'Yes! Pick any trending song preset or paste your own Spotify song or playlist link on this page. It comes pre-linked before shipping, and you can also change it anytime.',
  2
where not exists (select 1 from public.faqs where question like 'Can I choose my own%');

insert into public.faqs (question, answer, sort_order)
select 'How does 50% Advance UPI + 50% Cash on Delivery work?',
  'Pay just 50% now using any UPI app (GPay, PhonePe, or Paytm) and upload the payment screenshot to confirm your order. Pay the remaining 50% in cash when the tee reaches your home.',
  3
where not exists (select 1 from public.faqs where question like 'How does 50% Advance%');

insert into public.faqs (question, answer, sort_order)
select 'Can I wash this t-shirt normally?',
  'Yes, 100% wash-safe and sweat-proof. Wash inside-out in cold water and do not iron directly on the back print.',
  4
where not exists (select 1 from public.faqs where question like 'Can I wash this%');

insert into public.faqs (question, answer, sort_order)
select 'What is the cloth quality and fit?',
  'Made with 240 GSM 100% combed French Terry cotton in a relaxed, oversized unisex fit—breathable, heavy, and comfortable for everyday wear.',
  5
where not exists (select 1 from public.faqs where question like 'What is the cloth%');

-- Demo Tap Portal (URL: /t/LMX-DEMO, Edit PIN: 1234)
insert into public.tap_portals (
  tap_code, owner_name, song_title, artist, spotify_url,
  dedication_name, dedication_note, mood_label, pin_hash, is_claimed, tap_count
) values (
  'LMX-DEMO',
  'Karthik',
  'Kanimaa (Retro)',
  'Santhosh Narayanan',
  'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
  'Priya',
  'Tap my tee anytime you want to hear our song.',
  'Couple Vibe',
  extensions.crypt('1234', extensions.gen_salt('bf')),
  true,
  18
)
on conflict (tap_code) do nothing;
