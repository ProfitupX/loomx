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
  brand text not null default 'LOOMX',
  product_name text not null default 'LOOMX // EDITION 01: PERSONA',
  edition text not null default 'WEAR • CONNECT • EXPRESS.',
  subtitle text not null default 'Your wearable digital identity. Tap any smartphone to share your Instagram ID, portfolio, or any personal link in one second.',
  fabric text not null default '',
  offer_price numeric(10,2) not null default 599.00 check (offer_price >= 0),
  real_price numeric(10,2) not null default 999.00 check (real_price >= 0),
  upi_id text not null default '8015078755@ptsbi',
  merchant_name text not null default 'LOOMX Smartwear',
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

-- 3B. User Accounts & Custom Share Profiles (Mobile + 4-Digit PIN)
create table if not exists public.user_profiles (
  id bigint generated always as identity primary key,
  unique_code text not null unique,
  mobile text not null unique,
  pin_hash text not null,
  order_id bigint references public.orders(id) on delete set null,
  display_name text not null default '',
  tagline text not null default '',
  avatar_url text not null default '',
  template_mode text not null default 'song'
    check (template_mode in ('single_link', 'song', 'voice_note', 'photo_album', 'video', 'digital_id', 'all_in_one')),
  theme_id text not null default 'afterglow'
    check (theme_id in ('afterglow', 'midnight', 'rose', 'sand')),
  auto_redirect_url text not null default '',
  auto_redirect_label text not null default '',
  song_title text not null default '',
  song_artist text not null default '',
  spotify_url text not null default '',
  voice_note_url text not null default '',
  voice_note_caption text not null default '',
  video_url text not null default '',
  video_caption text not null default '',
  photos jsonb not null default '[]'::jsonb,
  digital_id jsonb not null default '{}'::jsonb,
  custom_links jsonb not null default '[]'::jsonb,
  view_count integer not null default 0 check (view_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_profiles_code on public.user_profiles (unique_code);
create index if not exists idx_user_profiles_mobile on public.user_profiles (mobile);

create table if not exists private.user_sessions (
  token text primary key,
  user_id bigint not null references public.user_profiles(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- 4. Enable Row-Level Security (RLS) on ALL public tables
alter table public.product_settings enable row level security;
alter table public.product_bundles enable row level security;
alter table public.product_sizes enable row level security;
alter table public.song_presets enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.faqs enable row level security;
alter table public.user_profiles enable row level security;

-- Least-privilege table grants for Data API
grant usage on schema public to anon, authenticated;
grant select on public.product_settings, public.product_bundles, public.product_sizes, public.song_presets, public.reviews, public.faqs to anon, authenticated;
revoke all on public.orders, public.user_profiles from anon, authenticated;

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

-- 5. Storage Buckets (Payment Proofs + User Media: Voice Notes, Photos, Videos)
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('user-media', 'user-media', true)
on conflict (id) do nothing;

drop policy if exists "Public upload payment proofs" on storage.objects;
create policy "Public upload payment proofs" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id in ('payment-proofs', 'user-media'));

drop policy if exists "Public view payment proofs" on storage.objects;
create policy "Public view payment proofs" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('payment-proofs', 'user-media'));

-- 5B. Helper: Normalize Indian 10-digit mobile & ensure user account + unique share link
create or replace function private.normalize_mobile(p_phone text)
returns text
language plpgsql
immutable
as $$
declare
  v_digits text;
begin
  v_digits := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  if length(v_digits) >= 10 then
    return right(v_digits, 10);
  end if;
  return v_digits;
end;
$$;

create or replace function private.ensure_user_account(
  p_phone text,
  p_name text default '',
  p_order_id bigint default null,
  p_preferred_code text default '',
  p_song_title text default '',
  p_spotify_url text default '',
  p_dedication_note text default ''
)
returns public.user_profiles
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_mobile text;
  v_pin text;
  v_code text;
  v_existing public.user_profiles;
  v_created public.user_profiles;
begin
  v_mobile := private.normalize_mobile(p_phone);
  if length(v_mobile) < 6 then
    raise exception 'Valid mobile number is required';
  end if;

  select * into v_existing from public.user_profiles where mobile = v_mobile;
  if v_existing.id is not null then
    if p_order_id is not null and v_existing.order_id is null then
      update public.user_profiles set order_id = p_order_id, updated_at = now()
      where id = v_existing.id
      returning * into v_existing;
    end if;
    return v_existing;
  end if;

  v_pin := right(v_mobile, 4);
  v_code := coalesce(
    nullif(upper(trim(p_preferred_code)), ''),
    'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6))
  );
  while exists (select 1 from public.user_profiles where unique_code = v_code) loop
    v_code := 'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));
  end loop;

  insert into public.user_profiles (
    unique_code, mobile, pin_hash, order_id, display_name, tagline,
    template_mode, theme_id, song_title, song_artist, spotify_url,
    auto_redirect_url, auto_redirect_label
  ) values (
    v_code,
    v_mobile,
    extensions.crypt(v_pin, extensions.gen_salt('bf')),
    p_order_id,
    coalesce(nullif(trim(p_name), ''), 'Loomx Member'),
    coalesce(trim(p_dedication_note), ''),
    case when nullif(trim(p_spotify_url), '') is not null then 'song' else 'all_in_one' end,
    'afterglow',
    coalesce(nullif(trim(p_song_title), ''), 'Kanimaa (Retro)'),
    'Loomx Smartwear',
    coalesce(nullif(trim(p_spotify_url), ''), 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan'),
    coalesce(trim(p_spotify_url), ''),
    coalesce(nullif(trim(p_song_title), ''), 'Open Link')
  )
  returning * into v_created;

  return v_created;
end;
$$;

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
  v_user public.user_profiles;
begin
  if coalesce(trim(p_customer_name), '') = '' or coalesce(trim(p_customer_phone), '') = '' then
    raise exception 'Customer name and phone are required';
  end if;

  v_code := 'LMX-' || lpad((floor(random() * 900000 + 100000))::text, 6, '0');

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

  -- Auto-create user account + unique share URL (default 4-digit PIN = last 4 digits of phone)
  v_user := private.ensure_user_account(
    v_row.customer_phone,
    v_row.customer_name,
    v_row.id,
    v_row.order_code,
    v_row.song_title,
    v_row.spotify_url,
    v_row.dedication_note
  );

  -- Decrement live stock safely
  update public.product_sizes
  set stock = greatest(stock - greatest(coalesce(p_qty, 1), 1), 0)
  where label = p_size_label;

  return jsonb_build_object(
    'id', v_row.id,
    'order_code', v_row.order_code,
    'user_code', v_user.unique_code,
    'default_pin', right(v_user.mobile, 4),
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
    'users', coalesce((
      select jsonb_agg(to_jsonb(u) - 'pin_hash' order by u.created_at desc)
      from public.user_profiles u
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

  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
  end if;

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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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
  if length(coalesce(trim(p_customer_phone), '')) >= 6 then
    perform private.ensure_user_account(
      v_row.customer_phone,
      v_row.customer_name,
      v_row.id,
      v_row.order_code,
      v_row.song_title,
      v_row.spotify_url,
      v_row.dedication_note
    );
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

-- 10B. User Auth, Profile Editor & Public Share Link RPCs
create or replace function private.assert_user(p_token text)
returns bigint
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_uid bigint;
begin
  select user_id into v_uid
  from private.user_sessions
  where token = p_token
    and expires_at > now();

  if v_uid is null then
    raise exception 'Unauthorized: Please sign in with your mobile & 4-digit PIN';
  end if;
  return v_uid;
end;
$$;

create or replace function public.user_register(
  p_mobile text,
  p_pin text,
  p_display_name text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_mobile text;
  v_pin text;
  v_code text;
  v_user public.user_profiles;
  v_token text;
begin
  v_mobile := private.normalize_mobile(p_mobile);
  v_pin := trim(coalesce(p_pin, ''));

  if length(v_mobile) < 10 then
    raise exception 'Enter a valid 10-digit mobile number';
  end if;
  if v_pin !~ '^\d{4}$' then
    raise exception 'PIN must be exactly 4 digits';
  end if;
  if exists (select 1 from public.user_profiles where mobile = v_mobile) then
    raise exception 'Account already exists for this mobile number. Please sign in.';
  end if;

  v_code := 'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));
  while exists (select 1 from public.user_profiles where unique_code = v_code) loop
    v_code := 'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));
  end loop;

  insert into public.user_profiles (
    unique_code, mobile, pin_hash, display_name,
    template_mode, theme_id, song_title, song_artist, spotify_url
  ) values (
    v_code,
    v_mobile,
    extensions.crypt(v_pin, extensions.gen_salt('bf')),
    coalesce(nullif(trim(p_display_name), ''), 'Loomx Member'),
    'song',
    'afterglow',
    'Kanimaa (Retro)',
    'Santhosh Narayanan',
    'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan'
  )
  returning * into v_user;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into private.user_sessions (token, user_id, expires_at)
  values (v_token, v_user.id, now() + interval '7 days');

  return jsonb_build_object(
    'token', v_token,
    'profile', to_jsonb(v_user) - 'pin_hash'
  );
end;
$$;

create or replace function public.user_login(
  p_mobile text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_mobile text;
  v_user public.user_profiles;
  v_token text;
begin
  v_mobile := private.normalize_mobile(p_mobile);

  select * into v_user from public.user_profiles where mobile = v_mobile;
  if v_user.id is null or extensions.crypt(coalesce(trim(p_pin), ''), v_user.pin_hash) <> v_user.pin_hash then
    raise exception 'Invalid mobile number or 4-digit PIN';
  end if;

  if not v_user.is_active then
    raise exception 'Account is currently paused. Contact Loomx support.';
  end if;

  delete from private.user_sessions where expires_at <= now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into private.user_sessions (token, user_id, expires_at)
  values (v_token, v_user.id, now() + interval '7 days');

  return jsonb_build_object(
    'token', v_token,
    'profile', to_jsonb(v_user) - 'pin_hash'
  );
end;
$$;

create or replace function public.user_logout(p_token text)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  delete from private.user_sessions where token = p_token;
end;
$$;

create or replace function public.user_get_my_profile(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_uid bigint;
  v_user public.user_profiles;
begin
  v_uid := private.assert_user(p_token);
  select * into v_user from public.user_profiles where id = v_uid;
  return to_jsonb(v_user) - 'pin_hash';
end;
$$;

create or replace function public.user_update_my_profile(
  p_token text,
  p_payload jsonb,
  p_new_pin text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_uid bigint;
  v_user public.user_profiles;
  v_clean_pin text;
begin
  v_uid := private.assert_user(p_token);
  v_clean_pin := trim(coalesce(p_new_pin, ''));

  if v_clean_pin <> '' and v_clean_pin !~ '^\d{4}$' then
    raise exception 'New PIN must be exactly 4 digits';
  end if;

  update public.user_profiles
  set display_name = coalesce(nullif(trim(p_payload->>'display_name'), ''), display_name),
      tagline = coalesce(p_payload->>'tagline', tagline),
      avatar_url = coalesce(p_payload->>'avatar_url', avatar_url),
      template_mode = coalesce(nullif(p_payload->>'template_mode', ''), template_mode),
      theme_id = coalesce(nullif(p_payload->>'theme_id', ''), theme_id),
      auto_redirect_url = coalesce(p_payload->>'auto_redirect_url', auto_redirect_url),
      auto_redirect_label = coalesce(p_payload->>'auto_redirect_label', auto_redirect_label),
      song_title = coalesce(p_payload->>'song_title', song_title),
      song_artist = coalesce(p_payload->>'song_artist', song_artist),
      spotify_url = coalesce(p_payload->>'spotify_url', spotify_url),
      voice_note_url = coalesce(p_payload->>'voice_note_url', voice_note_url),
      voice_note_caption = coalesce(p_payload->>'voice_note_caption', voice_note_caption),
      video_url = coalesce(p_payload->>'video_url', video_url),
      video_caption = coalesce(p_payload->>'video_caption', video_caption),
      photos = coalesce(p_payload->'photos', photos),
      digital_id = coalesce(p_payload->'digital_id', digital_id),
      custom_links = coalesce(p_payload->'custom_links', custom_links),
      pin_hash = case
        when v_clean_pin <> '' then extensions.crypt(v_clean_pin, extensions.gen_salt('bf'))
        else pin_hash
      end,
      updated_at = now()
  where id = v_uid
  returning * into v_user;

  return to_jsonb(v_user) - 'pin_hash';
end;
$$;

-- Public Stranger Viewer RPC (NEVER returns pin_hash or mobile)
create or replace function public.get_public_user_profile(
  p_code text,
  p_record_view boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user public.user_profiles;
begin
  select * into v_user
  from public.user_profiles
  where lower(unique_code) = lower(trim(coalesce(p_code, '')))
    and is_active = true;

  if v_user.id is null then
    return null;
  end if;

  if coalesce(p_record_view, true) then
    update public.user_profiles
    set view_count = view_count + 1
    where id = v_user.id
    returning * into v_user;
  end if;

  return jsonb_build_object(
    'unique_code', v_user.unique_code,
    'display_name', v_user.display_name,
    'tagline', v_user.tagline,
    'avatar_url', v_user.avatar_url,
    'template_mode', v_user.template_mode,
    'theme_id', v_user.theme_id,
    'auto_redirect_url', v_user.auto_redirect_url,
    'auto_redirect_label', v_user.auto_redirect_label,
    'song_title', v_user.song_title,
    'song_artist', v_user.song_artist,
    'spotify_url', v_user.spotify_url,
    'voice_note_url', v_user.voice_note_url,
    'voice_note_caption', v_user.voice_note_caption,
    'video_url', v_user.video_url,
    'video_caption', v_user.video_caption,
    'photos', v_user.photos,
    'digital_id', v_user.digital_id,
    'custom_links', v_user.custom_links,
    'view_count', v_user.view_count
  );
end;
$$;

-- 10C. Admin CRUD RPCs for User Accounts & Share Links
create or replace function public.admin_upsert_user(
  p_token text,
  p_id bigint default null,
  p_mobile text default '',
  p_pin text default '',
  p_unique_code text default '',
  p_display_name text default '',
  p_tagline text default '',
  p_template_mode text default 'song',
  p_theme_id text default 'afterglow',
  p_auto_redirect_url text default '',
  p_song_title text default '',
  p_spotify_url text default '',
  p_is_active boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  v_mobile text;
  v_code text;
  v_pin text;
  v_user public.user_profiles;
begin
  perform private.assert_admin(p_token);
  v_mobile := private.normalize_mobile(p_mobile);
  v_pin := trim(coalesce(p_pin, ''));

  if length(v_mobile) < 10 then
    raise exception 'Enter a valid 10-digit mobile number';
  end if;

  if p_id is null then
    if v_pin = '' then
      v_pin := right(v_mobile, 4);
    end if;
    if v_pin !~ '^\d{4}$' then
      raise exception 'PIN must be 4 digits';
    end if;

    v_code := coalesce(
      nullif(upper(trim(p_unique_code)), ''),
      'LMX-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6))
    );

    insert into public.user_profiles (
      unique_code, mobile, pin_hash, display_name, tagline,
      template_mode, theme_id, auto_redirect_url,
      song_title, spotify_url, is_active
    ) values (
      v_code,
      v_mobile,
      extensions.crypt(v_pin, extensions.gen_salt('bf')),
      coalesce(nullif(trim(p_display_name), ''), 'Loomx Member'),
      coalesce(trim(p_tagline), ''),
      coalesce(nullif(p_template_mode, ''), 'song'),
      coalesce(nullif(p_theme_id, ''), 'afterglow'),
      coalesce(trim(p_auto_redirect_url), ''),
      coalesce(nullif(trim(p_song_title), ''), 'Kanimaa (Retro)'),
      coalesce(trim(p_spotify_url), ''),
      coalesce(p_is_active, true)
    ) returning * into v_user;
  else
    if v_pin <> '' and v_pin !~ '^\d{4}$' then
      raise exception 'Reset PIN must be 4 digits';
    end if;

    update public.user_profiles
    set mobile = v_mobile,
        unique_code = coalesce(nullif(upper(trim(p_unique_code)), ''), unique_code),
        display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
        tagline = coalesce(p_tagline, tagline),
        template_mode = coalesce(nullif(p_template_mode, ''), template_mode),
        theme_id = coalesce(nullif(p_theme_id, ''), theme_id),
        auto_redirect_url = coalesce(p_auto_redirect_url, auto_redirect_url),
        song_title = coalesce(p_song_title, song_title),
        spotify_url = coalesce(p_spotify_url, spotify_url),
        is_active = coalesce(p_is_active, is_active),
        pin_hash = case when v_pin <> '' then extensions.crypt(v_pin, extensions.gen_salt('bf')) else pin_hash end,
        updated_at = now()
    where id = p_id
    returning * into v_user;
  end if;

  return to_jsonb(v_user) - 'pin_hash';
end;
$$;

create or replace function public.admin_delete_user(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.user_profiles where id = p_id;
end;
$$;

create or replace function public.admin_ensure_order_accounts(p_token text)
returns integer
language plpgsql
security definer
set search_path = public, private, extensions
as $$
declare
  rec record;
  v_count integer := 0;
begin
  perform private.assert_admin(p_token);
  for rec in
    select id, customer_phone, customer_name, order_code, song_title, spotify_url, dedication_note
    from public.orders
    order by created_at asc
  loop
    if length(private.normalize_mobile(rec.customer_phone)) >= 6 then
      perform private.ensure_user_account(
        rec.customer_phone,
        rec.customer_name,
        rec.id,
        rec.order_code,
        rec.song_title,
        rec.spotify_url,
        rec.dedication_note
      );
      v_count := v_count + 1;
    end if;
  end loop;
  return v_count;
end;
$$;

grant execute on function
  public.user_register(text, text, text),
  public.user_login(text, text),
  public.user_logout(text),
  public.user_get_my_profile(text),
  public.user_update_my_profile(text, jsonb, text),
  public.get_public_user_profile(text, boolean)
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
  public.admin_upsert_user(text, bigint, text, text, text, text, text, text, text, text, text, text, boolean),
  public.admin_delete_user(text, bigint),
  public.admin_ensure_order_accounts(text)
to anon, authenticated;

-- 11. Idempotent Seed Data (populates initial website catalog cleanly)
insert into public.product_settings (
  id, brand, product_name, edition, subtitle, fabric, offer_price, real_price, upi_id, merchant_name
) values (
  1,
  'LOOMX',
  'LOOMX // EDITION 01: PERSONA',
  'WEAR • CONNECT • EXPRESS.',
  'Your wearable digital identity. Tap any smartphone to share your Instagram ID, portfolio, or any personal link in one second.',
  '',
  599.00,
  999.00,
  '8015078755@ptsbi',
  'LOOMX Smartwear'
)
on conflict (id) do update
  set brand = excluded.brand,
      product_name = excluded.product_name,
      edition = excluded.edition,
      subtitle = excluded.subtitle,
      fabric = excluded.fabric,
      offer_price = excluded.offer_price,
      real_price = excluded.real_price,
      upi_id = excluded.upi_id,
      merchant_name = excluded.merchant_name,
      updated_at = now();

insert into public.product_bundles (slug, name, qty, badge, tagline, price, compare_at, advance, cod, save_text, sort_order) values
  ('solo', 'Single Tee', 1, '40% OFF • 1st 10', '1 Persona Edition Tee • Pay ₹299 advance + ₹300 COD', 599, 999, 299.00, 300.00, '40% OFF (Save ₹400)', 1),
  ('duo', 'Duo Pack', 2, '2 Tees • 43% OFF', '2 Persona Edition Tees • Link different profiles on each', 1148, 1998, 574.00, 574.00, 'Save ₹850', 2),
  ('squad', 'Crew Trio Pack', 3, '3 Tees • 45% OFF', '3 Persona Edition Tees for creators, friends & teams', 1647, 2997, 824.00, 823.00, 'Save ₹1,350', 3)
on conflict (slug) do update
  set name = excluded.name,
      qty = excluded.qty,
      badge = excluded.badge,
      tagline = excluded.tagline,
      price = excluded.price,
      compare_at = excluded.compare_at,
      advance = excluded.advance,
      cod = excluded.cod,
      save_text = excluded.save_text,
      sort_order = excluded.sort_order;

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

delete from public.reviews where quote ~* 'spotify|gsm|fabric|cotton|streetwear|playlist|kanimaa';
delete from public.faqs where question ~* 'spotify|cloth|song' or answer ~* 'spotify|gsm|cotton|fabric';

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Karthik Raj', 'Coimbatore', 'Edition 01: Persona', 5,
  'Someone tapped the green sleeve badge at college and my Instagram ID opened straight up on their phone. Clean fit and super sharp back print.',
  'Instagram Auto-Open'
where not exists (select 1 from public.reviews where customer_name = 'Karthik Raj');

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Meera & Siddharth', 'Chennai', 'Duo Pack', 5,
  'Grabbed the ₹599 First-10 launch offer with just ₹299 advance UPI and paid ₹300 on delivery. Updating my Digital ID link takes 5 seconds.',
  'Digital ID Card'
where not exists (select 1 from public.reviews where customer_name = 'Meera & Siddharth');

insert into public.reviews (customer_name, city, tag, rating, quote, linked_track)
select 'Ananya Verma', 'Bengaluru', 'Verified Drop', 5,
  'Way cooler than giving out paper business cards or spelling out your Instagram handle. One tap on the tee shares everything instantly.',
  'WEAR • CONNECT • EXPRESS'
where not exists (select 1 from public.reviews where customer_name = 'Ananya Verma');

insert into public.faqs (question, answer, sort_order)
select 'How does LOOMX // EDITION 01: PERSONA work?',
  'Tap the top or back of any iPhone or Android smartphone onto the mint sleeve badge for 1 second. Your connected Instagram profile, Digital ID, or custom link opens immediately on their screen—no app needed.',
  1
where not exists (select 1 from public.faqs where question like 'How does LOOMX // EDITION 01%');

insert into public.faqs (question, answer, sort_order)
select 'What can I connect to my Persona Edition tee?',
  'Anything you want—your Instagram ID, WhatsApp, portfolio, LinkedIn, Digital Contact Card, or custom URL. You can set your initial link during checkout or edit it anytime in My Tee.',
  2
where not exists (select 1 from public.faqs where question like 'What can I connect%');

insert into public.faqs (question, answer, sort_order)
select 'How does the First 10 Customers ₹599 Offer + ₹299 Advance work?',
  'The first 10 buyers get 40% OFF the regular ₹999 price—only ₹599 total. You pay just ₹299 advance now via UPI (uploading your screenshot) and pay the remaining ₹300 in cash at delivery.',
  3
where not exists (select 1 from public.faqs where question like 'How does the First 10 Customers%');

insert into public.faqs (question, answer, sort_order)
select 'Can I wash the tee normally without damaging the sleeve badge?',
  'Yes! The smart sleeve unit is sealed, sweat-proof, and wash-safe with no battery or charging required. Simply wash inside-out in cold water.',
  4
where not exists (select 1 from public.faqs where question like 'Can I wash the tee normally%');

-- Demo User Account (Mobile: 9876543210, PIN: 3210, Public View: /u/LMX-DEMO)
insert into public.user_profiles (
  unique_code, mobile, pin_hash, display_name, tagline,
  template_mode, theme_id, song_title, song_artist, spotify_url,
  digital_id, custom_links
) values (
  'LMX-DEMO',
  '9876543210',
  extensions.crypt('3210', extensions.gen_salt('bf')),
  'Karthik Raj',
  'Tap my tee to hear my current vibe',
  'all_in_one',
  'afterglow',
  'Kanimaa (Retro)',
  'Santhosh Narayanan',
  'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
  '{"role":"Music Lover • Chennai","instagram":"https://instagram.com","bio":"Sharing songs, moments & vibes."}'::jsonb,
  '[{"label":"Instagram","url":"https://instagram.com"},{"label":"Spotify Playlist","url":"https://open.spotify.com"}]'::jsonb
)
on conflict (mobile) do nothing;

-- ============================================================================
-- 11. GENESIS 001 AR DIGITAL ARTIFACT & OWNERSHIP CLAIM VERIFICATION
-- ============================================================================
create table if not exists public.genesis_claims (
  id bigint generated always as identity primary key,
  claim_code text not null unique,
  edition_number text not null default '001 / 100',
  collection_name text not null default 'GENESIS 001',
  artwork_slug text not null default 'chrome_x',
  owner_name text not null default '',
  owner_mobile text not null default '',
  owner_city text not null default '',
  ar_scan_count integer not null default 0 check (ar_scan_count >= 0),
  is_claimed boolean not null default false,
  claimed_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_genesis_claims_code on public.genesis_claims (claim_code);

alter table public.genesis_claims enable row level security;
revoke all on public.genesis_claims from anon, authenticated;

-- Public verify / AR scan check (NEVER exposes owner_mobile publicly)
create or replace function public.verify_genesis_code(
  p_claim_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.genesis_claims;
begin
  select * into v_row
  from public.genesis_claims
  where upper(claim_code) = upper(trim(coalesce(p_claim_code, '')))
    and is_active = true;

  if v_row.id is null then
    return jsonb_build_object('valid', false, 'reason', 'Claim code not found');
  end if;

  update public.genesis_claims
  set ar_scan_count = ar_scan_count + 1,
      updated_at = now()
  where id = v_row.id
  returning * into v_row;

  return jsonb_build_object(
    'valid', true,
    'claim_code', v_row.claim_code,
    'edition_number', v_row.edition_number,
    'collection_name', v_row.collection_name,
    'artwork_slug', v_row.artwork_slug,
    'is_claimed', v_row.is_claimed,
    'owner_name', v_row.owner_name,
    'owner_city', v_row.owner_city,
    'claimed_at', v_row.claimed_at,
    'ar_scan_count', v_row.ar_scan_count
  );
end;
$$;

-- Public Genuine Ownership Claim RPC (atomically binds garment secret code to owner)
create or replace function public.claim_genesis_artifact(
  p_claim_code text,
  p_owner_name text,
  p_owner_mobile text default '',
  p_owner_city text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.genesis_claims;
  v_name text;
begin
  v_name := trim(coalesce(p_owner_name, ''));
  if length(v_name) < 2 then
    raise exception 'Enter your full name to claim ownership';
  end if;

  select * into v_row
  from public.genesis_claims
  where upper(claim_code) = upper(trim(coalesce(p_claim_code, '')))
    and is_active = true;

  if v_row.id is null then
    raise exception 'Invalid or inactive garment claim code';
  end if;

  if v_row.is_claimed then
    return jsonb_build_object(
      'valid', true,
      'already_claimed', true,
      'claim_code', v_row.claim_code,
      'edition_number', v_row.edition_number,
      'collection_name', v_row.collection_name,
      'artwork_slug', v_row.artwork_slug,
      'is_claimed', true,
      'owner_name', v_row.owner_name,
      'owner_city', v_row.owner_city,
      'claimed_at', v_row.claimed_at,
      'ar_scan_count', v_row.ar_scan_count
    );
  end if;

  update public.genesis_claims
  set owner_name = left(v_name, 80),
      owner_mobile = left(trim(coalesce(p_owner_mobile, '')), 20),
      owner_city = left(trim(coalesce(p_owner_city, '')), 60),
      is_claimed = true,
      claimed_at = now(),
      ar_scan_count = ar_scan_count + 1,
      updated_at = now()
  where id = v_row.id
  returning * into v_row;

  return jsonb_build_object(
    'valid', true,
    'already_claimed', false,
    'claim_code', v_row.claim_code,
    'edition_number', v_row.edition_number,
    'collection_name', v_row.collection_name,
    'artwork_slug', v_row.artwork_slug,
    'is_claimed', true,
    'owner_name', v_row.owner_name,
    'owner_city', v_row.owner_city,
    'claimed_at', v_row.claimed_at,
    'ar_scan_count', v_row.ar_scan_count
  );
end;
$$;

-- Admin Genesis Claims CRUD RPCs
create or replace function public.admin_list_genesis_claims(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  return coalesce(
    (select jsonb_agg(to_jsonb(g) order by g.id desc) from public.genesis_claims g),
    '[]'::jsonb
  );
end;
$$;

create or replace function public.admin_upsert_genesis_claim(
  p_token text,
  p_id bigint default null,
  p_claim_code text default '',
  p_edition_number text default '001 / 100',
  p_collection_name text default 'GENESIS 001',
  p_artwork_slug text default 'chrome_x',
  p_owner_name text default '',
  p_owner_mobile text default '',
  p_owner_city text default '',
  p_is_claimed boolean default false,
  p_is_active boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_code text;
  v_row public.genesis_claims;
begin
  perform private.assert_admin(p_token);
  v_code := upper(trim(coalesce(p_claim_code, '')));
  if v_code = '' then
    v_code := 'LMX-GEN-' || lpad((100 + floor(random() * 900))::int::text, 3, '0');
  end if;

  if p_id is null then
    insert into public.genesis_claims (
      claim_code, edition_number, collection_name, artwork_slug,
      owner_name, owner_mobile, owner_city, is_claimed, claimed_at, is_active
    ) values (
      v_code,
      coalesce(nullif(trim(p_edition_number), ''), '001 / 100'),
      coalesce(nullif(trim(p_collection_name), ''), 'GENESIS 001'),
      coalesce(nullif(trim(p_artwork_slug), ''), 'chrome_x'),
      trim(coalesce(p_owner_name, '')),
      trim(coalesce(p_owner_mobile, '')),
      trim(coalesce(p_owner_city, '')),
      coalesce(p_is_claimed, false),
      case when coalesce(p_is_claimed, false) then now() else null end,
      coalesce(p_is_active, true)
    )
    returning * into v_row;
  else
    update public.genesis_claims
    set claim_code = v_code,
        edition_number = coalesce(nullif(trim(p_edition_number), ''), edition_number),
        collection_name = coalesce(nullif(trim(p_collection_name), ''), collection_name),
        artwork_slug = coalesce(nullif(trim(p_artwork_slug), ''), artwork_slug),
        owner_name = trim(coalesce(p_owner_name, '')),
        owner_mobile = trim(coalesce(p_owner_mobile, '')),
        owner_city = trim(coalesce(p_owner_city, '')),
        is_claimed = coalesce(p_is_claimed, false),
        claimed_at = case when coalesce(p_is_claimed, false) then coalesce(claimed_at, now()) else null end,
        is_active = coalesce(p_is_active, true),
        updated_at = now()
    where id = p_id
    returning * into v_row;
  end if;

  return to_jsonb(v_row);
end;
$$;

create or replace function public.admin_delete_genesis_claim(p_token text, p_id bigint)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
begin
  perform private.assert_admin(p_token);
  delete from public.genesis_claims where id = p_id;
end;
$$;

grant execute on function
  public.verify_genesis_code(text),
  public.claim_genesis_artifact(text, text, text, text)
to anon, authenticated;

grant execute on function
  public.admin_list_genesis_claims(text),
  public.admin_upsert_genesis_claim(text, bigint, text, text, text, text, text, text, text, boolean, boolean),
  public.admin_delete_genesis_claim(text, bigint)
to anon, authenticated;

-- Seed initial Genesis 001 Secret Garment Claim Codes
insert into public.genesis_claims (claim_code, edition_number, collection_name, artwork_slug, is_claimed)
values
  ('LMX-GEN-001', '001 / 100', 'GENESIS 001', 'chrome_x', false),
  ('LMX-GEN-002', '002 / 100', 'GENESIS 001', 'chrome_x', false),
  ('LMX-GEN-003', '003 / 100', 'GENESIS 001', 'pulse_vinyl', false),
  ('LMX-GEN-004', '004 / 100', 'GENESIS 001', 'prism_mono', false),
  ('LMX-GEN-005', '005 / 100', 'GENESIS 001', 'cyber_crest', false)
on conflict (claim_code) do nothing;
