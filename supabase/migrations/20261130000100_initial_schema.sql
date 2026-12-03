-- ============================================================
-- Bobbins & Bins
-- Initial relational database schema
-- ============================================================

-- ------------------------------------------------------------
-- 1. SHARED PRODUCT CATALOG
-- ------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),

  category text not null
    check (category in (
      'yarn',
      'embroidery_floss',
      'crochet_thread',
      'sewing_thread'
    )),

  brand text,
  product_name text not null,

  weight_size text,
  weight_unit text,

  length_value numeric(10, 2)
    check (length_value is null or length_value > 0),
  length_unit text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),

  product_id uuid not null
    references public.products(id) on delete restrict,

  color text not null,
  color_number text,
  barcode text,

  created_at timestamptz not null default now()
);

create unique index if not exists product_variants_barcode_unique_idx
  on public.product_variants(barcode)
  where barcode is not null and barcode <> '';

create index if not exists product_variants_product_id_idx
  on public.product_variants(product_id);

create table if not exists public.product_fibers (
  id uuid primary key default gen_random_uuid(),

  product_id uuid not null
    references public.products(id) on delete cascade,

  fiber_name text not null,
  percentage numeric(5, 2)
    check (percentage is null or (percentage >= 0 and percentage <= 100)),

  sort_order integer not null default 0
);

create index if not exists product_fibers_product_id_idx
  on public.product_fibers(product_id);


-- ------------------------------------------------------------
-- 2. CATALOG SUBMISSIONS
-- ------------------------------------------------------------

create table if not exists public.catalog_submissions (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  product_id uuid
    references public.products(id) on delete set null,

  submitted_data jsonb not null,

  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),

  review_notes text,
  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists catalog_submissions_user_id_idx
  on public.catalog_submissions(user_id);

create index if not exists catalog_submissions_status_idx
  on public.catalog_submissions(status);


-- ------------------------------------------------------------
-- 3. PERSONAL STASH ENTRIES
-- ------------------------------------------------------------

create table if not exists public.stash_entries (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  -- A catalog reference is optional so users can save
  -- supplies that have not been added to the shared catalog.
  product_variant_id uuid
    references public.product_variants(id) on delete restrict,

  -- Product information snapshots preserve the details
  -- displayed in a user's stash if catalog data changes.
  category text not null
    check (category in (
      'yarn',
      'embroidery_floss',
      'crochet_thread',
      'sewing_thread'
    )),

  product_name text not null,
  brand text,

  color text not null,
  color_number text,
  barcode text,

  quantity integer not null default 1
    check (quantity > 0),

  quantity_unit text not null,

  weight_size text,
  weight_unit text,

  length_value numeric(10, 2)
    check (length_value is null or length_value > 0),
  length_unit text,

  dye_lot text,
  storage_location text,
  notes text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stash_entries_user_id_idx
  on public.stash_entries(user_id);

create index if not exists stash_entries_user_category_idx
  on public.stash_entries(user_id, category);

create index if not exists stash_entries_user_created_at_idx
  on public.stash_entries(user_id, created_at desc);

create index if not exists stash_entries_product_variant_idx
  on public.stash_entries(product_variant_id);


-- ------------------------------------------------------------
-- 4. PERSONAL FIBER COMPOSITION
-- ------------------------------------------------------------

-- Stores the fiber information associated with an individual
-- stash entry. This supports private products and preserves
-- the fiber details shown when the entry was saved.

create table if not exists public.stash_entry_fibers (
  id uuid primary key default gen_random_uuid(),

  stash_entry_id uuid not null
    references public.stash_entries(id) on delete cascade,

  fiber_name text not null,

  percentage numeric(5, 2)
    check (percentage is null or (percentage >= 0 and percentage <= 100)),

  sort_order integer not null default 0
);

create index if not exists stash_entry_fibers_entry_id_idx
  on public.stash_entry_fibers(stash_entry_id);


-- ------------------------------------------------------------
-- 5. PERSONAL PHOTOS
-- ------------------------------------------------------------

create table if not exists public.stash_entry_photos (
  id uuid primary key default gen_random_uuid(),

  stash_entry_id uuid not null
    references public.stash_entries(id) on delete cascade,

  storage_path text not null,

  sort_order integer not null
    check (sort_order between 0 and 2),

  created_at timestamptz not null default now(),

  -- Allows at most three photos per stash entry.
  unique (stash_entry_id, sort_order)
);

create index if not exists stash_entry_photos_entry_id_idx
  on public.stash_entry_photos(stash_entry_id);


-- ------------------------------------------------------------
-- 6. PROJECTS
-- ------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  project_name text not null,
  description text,
  status text not null default 'planned'
    check (status in ('planned', 'in_progress', 'completed', 'archived')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx
  on public.projects(user_id);


-- Connects a user's stash entries to their projects.
create table if not exists public.project_stash_entries (
  id uuid primary key default gen_random_uuid(),

  project_id uuid not null
    references public.projects(id) on delete cascade,

  stash_entry_id uuid not null
    references public.stash_entries(id) on delete cascade,

  quantity_used numeric(10, 2)
    check (quantity_used is null or quantity_used > 0),

  quantity_unit text,
  notes text,

  created_at timestamptz not null default now(),

  unique (project_id, stash_entry_id)
);

create index if not exists project_stash_entries_project_id_idx
  on public.project_stash_entries(project_id);

create index if not exists project_stash_entries_stash_entry_id_idx
  on public.project_stash_entries(stash_entry_id);


-- ------------------------------------------------------------
-- 7. USER CATEGORY SELECTIONS
-- ------------------------------------------------------------

create table if not exists public.user_stash_categories (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  category text not null
    check (category in (
      'yarn',
      'embroidery_floss',
      'crochet_thread',
      'sewing_thread'
    )),

  created_at timestamptz not null default now(),

  unique (user_id, category)
);


-- ------------------------------------------------------------
-- 8. USER PREFERENCES
-- ------------------------------------------------------------

create table if not exists public.user_preferences (
  user_id uuid primary key
    references auth.users(id) on delete cascade,

  default_stash_view text not null default 'simple_list'
    check (default_stash_view in (
      'simple_list',
      'detailed_list',
      'card_view'
    )),

  default_sort text not null default 'recently_added'
    check (default_sort in (
      'recently_added',
      'oldest_added',
      'product_name',
      'brand',
      'category',
      'color'
    )),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 9. UPDATED_AT TRIGGER
-- ------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at
  on public.products;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists catalog_submissions_set_updated_at
  on public.catalog_submissions;

create trigger catalog_submissions_set_updated_at
before update on public.catalog_submissions
for each row execute function public.set_updated_at();

drop trigger if exists stash_entries_set_updated_at
  on public.stash_entries;

create trigger stash_entries_set_updated_at
before update on public.stash_entries
for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at
  on public.projects;

create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists user_preferences_set_updated_at
  on public.user_preferences;

create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 10. ENABLE ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_fibers enable row level security;

alter table public.catalog_submissions enable row level security;

alter table public.stash_entries enable row level security;
alter table public.stash_entry_fibers enable row level security;
alter table public.stash_entry_photos enable row level security;

alter table public.projects enable row level security;
alter table public.project_stash_entries enable row level security;

alter table public.user_stash_categories enable row level security;
alter table public.user_preferences enable row level security;


-- ------------------------------------------------------------
-- 11. SHARED CATALOG READ POLICIES
-- ------------------------------------------------------------

drop policy if exists "Authenticated users can view products"
  on public.products;

create policy "Authenticated users can view products"
on public.products
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can view product variants"
  on public.product_variants;

create policy "Authenticated users can view product variants"
on public.product_variants
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can view product fibers"
  on public.product_fibers;

create policy "Authenticated users can view product fibers"
on public.product_fibers
for select
to authenticated
using (true);


-- ------------------------------------------------------------
-- 12. CATALOG SUBMISSION POLICIES
-- ------------------------------------------------------------

drop policy if exists "Users can view their own catalog submissions"
  on public.catalog_submissions;

create policy "Users can view their own catalog submissions"
on public.catalog_submissions
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can submit catalog products"
  on public.catalog_submissions;

create policy "Users can submit catalog products"
on public.catalog_submissions
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
);

drop policy if exists "Users can edit their pending submissions"
  on public.catalog_submissions;

create policy "Users can edit their pending submissions"
on public.catalog_submissions
for update
to authenticated
using (
  user_id = (select auth.uid())
  and status = 'pending'
)
with check (
  user_id = (select auth.uid())
  and status = 'pending'
);


-- ------------------------------------------------------------
-- 13. PERSONAL STASH POLICIES
-- ------------------------------------------------------------

drop policy if exists "Users manage their own stash entries"
  on public.stash_entries;

create policy "Users manage their own stash entries"
on public.stash_entries
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Users manage their own stash fibers"
  on public.stash_entry_fibers;

create policy "Users manage their own stash fibers"
on public.stash_entry_fibers
for all
to authenticated
using (
  exists (
    select 1
    from public.stash_entries
    where stash_entries.id = stash_entry_fibers.stash_entry_id
      and stash_entries.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.stash_entries
    where stash_entries.id = stash_entry_fibers.stash_entry_id
      and stash_entries.user_id = (select auth.uid())
  )
);

drop policy if exists "Users manage their own stash photos"
  on public.stash_entry_photos;

create policy "Users manage their own stash photos"
on public.stash_entry_photos
for all
to authenticated
using (
  exists (
    select 1
    from public.stash_entries
    where stash_entries.id = stash_entry_photos.stash_entry_id
      and stash_entries.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.stash_entries
    where stash_entries.id = stash_entry_photos.stash_entry_id
      and stash_entries.user_id = (select auth.uid())
  )
);


-- ------------------------------------------------------------
-- 14. PROJECT POLICIES
-- ------------------------------------------------------------

drop policy if exists "Users manage their own projects"
  on public.projects;

create policy "Users manage their own projects"
on public.projects
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Users manage their own project supplies"
  on public.project_stash_entries;

create policy "Users manage their own project supplies"
on public.project_stash_entries
for all
to authenticated
using (
  exists (
    select 1
    from public.projects
    join public.stash_entries
      on stash_entries.id = project_stash_entries.stash_entry_id
    where projects.id = project_stash_entries.project_id
      and projects.user_id = (select auth.uid())
      and stash_entries.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.projects
    join public.stash_entries
      on stash_entries.id = project_stash_entries.stash_entry_id
    where projects.id = project_stash_entries.project_id
      and projects.user_id = (select auth.uid())
      and stash_entries.user_id = (select auth.uid())
  )
);


-- ------------------------------------------------------------
-- 15. USER PREFERENCE POLICIES
-- ------------------------------------------------------------

drop policy if exists "Users manage their own stash categories"
  on public.user_stash_categories;

create policy "Users manage their own stash categories"
on public.user_stash_categories
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Users manage their own preferences"
  on public.user_preferences;

create policy "Users manage their own preferences"
on public.user_preferences
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));


-- ============================================================
-- End of initial schema migration
-- ============================================================
