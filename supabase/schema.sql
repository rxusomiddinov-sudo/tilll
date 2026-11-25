create extension if not exists pgcrypto;

create table if not exists public.site_content (
  id text primary key,
  brand text,
  hero_tag text,
  hero_title text,
  hero_accent text,
  hero_lead text,
  hero_image text,
  primary_cta_text text,
  primary_cta_link text,
  secondary_cta_text text,
  secondary_cta_link text,
  advantages_title text,
  advantages_subtitle text,
  advantages jsonb default '[]'::jsonb,
  steps_title text,
  steps_subtitle text,
  steps jsonb default '[]'::jsonb,
  courses_title text,
  courses_subtitle text,
  teachers_title text,
  teachers_subtitle text,
  about_title text,
  about_text text,
  reviews_title text,
  reviews_subtitle text,
  contact_title text,
  contact_subtitle text,
  signup_title text,
  signup_text text,
  phone_1 text,
  phone_2 text,
  address text,
  telegram text,
  instagram text,
  results_link text,
  footer_note text,
  stats jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price integer,
  period text,
  description text,
  features jsonb default '[]'::jsonb,
  badge text,
  cta_text text,
  cta_link text,
  sort_order integer default 0,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  bio text,
  photo_url text,
  sort_order integer default 0,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  text text not null,
  photo_url text,
  sort_order integer default 0,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'admin' check (role in ('admin', 'superadmin')),
  created_at timestamptz default now()
);

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.is_superadmin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid() and role = 'superadmin');
$$;

create or replace function public.current_admin_role()
returns text language sql security definer set search_path = public stable as $$
  select role from public.admin_users where user_id = auth.uid() limit 1;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_superadmin() from public;
revoke all on function public.current_admin_role() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_superadmin() to authenticated;
grant execute on function public.current_admin_role() to authenticated;

alter table public.site_content enable row level security;
alter table public.courses enable row level security;
alter table public.teachers enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content
  for select to anon, authenticated using (true);

drop policy if exists "site_content_admin_all" on public.site_content;
create policy "site_content_admin_all" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "courses_public_read" on public.courses;
create policy "courses_public_read" on public.courses
  for select to anon, authenticated using (active = true);

drop policy if exists "courses_admin_all" on public.courses;
create policy "courses_admin_all" on public.courses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "teachers_public_read" on public.teachers;
create policy "teachers_public_read" on public.teachers
  for select to anon, authenticated using (active = true);

drop policy if exists "teachers_admin_all" on public.teachers;
create policy "teachers_admin_all" on public.teachers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated using (active = true);

drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all" on public.reviews
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_users_read_self" on public.admin_users;
create policy "admin_users_read_self" on public.admin_users
  for select to authenticated using (user_id = auth.uid() or public.is_superadmin());

drop policy if exists "admin_users_superadmin_all" on public.admin_users;
create policy "admin_users_superadmin_all" on public.admin_users
  for all to authenticated using (public.is_superadmin()) with check (public.is_superadmin());

grant select on public.site_content, public.courses, public.teachers, public.reviews to anon;
grant all on public.site_content, public.courses, public.teachers, public.reviews to authenticated;
grant select, insert, update, delete on public.admin_users to authenticated;

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

insert into public.site_content (
  id, brand, hero_tag, hero_title, hero_accent, hero_lead, hero_image,
  primary_cta_text, primary_cta_link, secondary_cta_text, secondary_cta_link,
  advantages_title, advantages_subtitle, advantages, steps_title, steps_subtitle, steps,
  courses_title, courses_subtitle, teachers_title, teachers_subtitle,
  about_title, about_text, reviews_title, reviews_subtitle,
  contact_title, contact_subtitle, signup_title, signup_text,
  phone_1, phone_2, address, telegram, instagram, results_link, footer_note, stats
) values (
  'main',
  $txt$Turk Tili$txt$,
  $txt$🇹🇷 Online va offline kurs$txt$,
  $txt$Turk tili –$txt$,
  $txt$siz kutgan natija!$txt$,
  $txt$Noldan boshlab B1, B2 va C1 darajagacha. 3 oy ichida sertifikat imtihoniga tayyorgarlik – tajribali ustoz bilan.$txt$,
  '',
  $txt$Birinchi dars bepul$txt$,
  $txt$https://t.me/Language_time883$txt$,
  $txt$Narxlarni koʻrish$txt$,
  $txt$#narxlar$txt$,
  $txt$Nega aynan biz?$txt$,
  $txt$Muntazam darslar – maqsad sari ishonchli qadam.$txt$,
  $json$[
    {"icon":"👩‍🏫","title":"Tajribali ustoz","text":"Har bir oʻquvchiga individual eʼtibor va tushunarli tushuntirish."},
    {"icon":"📜","title":"Sertifikat imtihoni","text":"3 oyda sertifikat imtihoniga toʻliq tayyorgarlik."},
    {"icon":"🗣️","title":"Soʻzlashuv va grammatika","text":"Gapirish, oʻqish va yozish koʻnikmalari birgalikda rivojlanadi."},
    {"icon":"💻","title":"Online va offline","text":"Oʻzingizga qulay formatni tanlang – masofadan yoki sinfxonada."}
  ]$json$::jsonb,
  $txt$Kurs qanday oʻtadi?$txt$,
  $txt$Noldan imtihongacha – 3 ta aniq qadam.$txt$,
  $json$[
    {"title":"Turk tilini noldan oʻrganish.","text":"Alifbo, asosiy grammatika va kundalik soʻzlar."},
    {"title":"Gapirish, oʻqish va yozish.","text":"Amaliy mashgʻulotlar va doimiy takrorlash."},
    {"title":"3 oyda imtihonga tayyorgarlik.","text":"Sertifikat imtihoniga (B1, B2/C1) tayyor boʻlasiz."}
  ]$json$::jsonb,
  $txt$Kurs narxlari$txt$,
  $txt$Birinchi dars – bepul. Qulay narxlar, aniq natija.$txt$,
  $txt$Oʻqituvchilar$txt$,
  $txt$Har bir oʻquvchiga individual eʼtibor va tushunarli tushuntirish.$txt$,
  $txt$Markaz haqida$txt$,
  $txt$Turk Tili Kurslari – B1 · B2 · C1. Online va offline formatlarda turk tilini noldan oʻrganish, soʻzlashuv va grammatika mashgʻulotlari hamda 3 oy ichida sertifikat imtihoniga tayyorgarlik.$txt$,
  $txt$Oʻquvchilar fikrlari$txt$,
  $txt$Oʻquvchilarimizning sertifikat va fikrlarini Telegram kanalimizda koʻring.$txt$,
  $txt$Aloqa$txt$,
  $txt$Savollaringiz bormi? Biz bilan bogʻlaning yoki birinchi bepul darsga yoziling.$txt$,
  $txt$Birinchi dars bepul!$txt$,
  $txt$Ismingiz va telefon raqamingizni qoldiring – Telegram orqali siz bilan bogʻlanamiz.$txt$,
  $txt$+998 99 903 58 18$txt$,
  $txt$+998 50 729 06 19$txt$,
  '',
  $txt$https://t.me/Language_time883$txt$,
  $txt$https://www.instagram.com/turktili_kurslari_$txt$,
  $txt$https://t.me/languagezuhraturk$txt$,
  $txt$Turk Tili Kurslari – B1 · B2 · C1$txt$,
  $json$[
    {"value":"17,7 ming+","label":"Instagram obunachilar"},
    {"value":"B1–C1","label":"Darajalar"},
    {"value":"3 oy","label":"Imtihonga tayyorgarlik"},
    {"value":"Bepul","label":"Birinchi dars"}
  ]$json$::jsonb
)
on conflict (id) do update set
  updated_at = now();

insert into public.courses (title, price, period, features, badge, cta_text, cta_link, sort_order, active)
select $txt$Guruhli darslar$txt$, 500000, $txt$soʻm / oy$txt$,
  $json$["Tajribali ustoz","Grammatika va soʻzlashuv","Imtihonga tayyorgarlik"]$json$::jsonb,
  '', $txt$Yozilish$txt$, $txt$https://t.me/Language_time883$txt$, 1, true
where not exists (select 1 from public.courses where title = $txt$Guruhli darslar$txt$);

insert into public.courses (title, price, period, features, badge, cta_text, cta_link, sort_order, active)
select $txt$Individual darslar$txt$, 1500000, $txt$soʻm / oy$txt$,
  $json$["Shaxsiy dastur","Qulay vaqt jadvali","Maksimal eʼtibor"]$json$::jsonb,
  $txt$Tezkor natija$txt$, $txt$Yozilish$txt$, $txt$https://t.me/Language_time883$txt$, 2, true
where not exists (select 1 from public.courses where title = $txt$Individual darslar$txt$);

insert into public.teachers (name, role, bio, photo_url, sort_order, active)
select $txt$Tajribali ustoz$txt$, '', $txt$Har bir oʻquvchiga individual eʼtibor va tushunarli tushuntirish.$txt$, '', 1, true
where not exists (select 1 from public.teachers where name = $txt$Tajribali ustoz$txt$);
