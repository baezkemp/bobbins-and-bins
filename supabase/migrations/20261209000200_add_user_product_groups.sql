
-- ============================================================
-- Bobbins & Bins
-- Add user-owned product groups
-- ============================================================

-- ------------------------------------------------------------
-- 1. PRODUCT GROUPS
-- ------------------------------------------------------------

create table if not exists public.user_products (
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

  brand text,
  product_name text not null,
  color text not null,
  color_number text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Required for the composite foreign key below.
  unique (id, user_id)
);

create index if not exists user_products_user_id_idx
  on public.user_products(user_id);


-- ------------------------------------------------------------
-- 2. CONNECT STASH ENTRIES TO PRODUCT GROUPS
-- ------------------------------------------------------------

alter table public.stash_entries
  add column if not exists product_group_id uuid;

create index if not exists stash_entries_product_group_id_idx
  on public.stash_entries(product_group_id);

-- The composite foreign key ensures that a stash entry
-- can only reference a product group owned by the same user.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'stash_entries_product_group_user_fk'
      and conrelid = 'public.stash_entries'::regclass
  ) then
    alter table public.stash_entries
      add constraint stash_entries_product_group_user_fk
      foreign key (product_group_id, user_id)
      references public.user_products(id, user_id)
      on delete restrict;
  end if;
end;
$$;


-- ------------------------------------------------------------
-- 3. GROUP EXISTING INVENTORY CONSERVATIVELY
-- ------------------------------------------------------------

-- Every existing entry receives a group.
-- Only entries with complete matching identity information
-- are grouped together automatically.

create temporary table stash_entry_group_map as
with candidates as (
  select
    se.id as stash_entry_id,
    se.user_id,
    se.category,
    se.brand,
    se.product_name,
    se.color,
    se.color_number,
    se.created_at,

    case
      when nullif(btrim(se.brand), '') is not null
        and nullif(btrim(se.product_name), '') is not null
        and nullif(btrim(se.color), '') is not null
        and nullif(btrim(se.color_number), '') is not null
      then first_value(gen_random_uuid()) over (
        partition by
          se.user_id,
          se.category,
          lower(regexp_replace(btrim(se.brand), '\s+', ' ', 'g')),
          lower(regexp_replace(btrim(se.product_name), '\s+', ' ', 'g')),
          lower(regexp_replace(btrim(se.color), '\s+', ' ', 'g')),
          lower(regexp_replace(btrim(se.color_number), '\s+', ' ', 'g'))
        order by se.created_at, se.id
      )
      else gen_random_uuid()
    end as product_group_id

  from public.stash_entries se
  where se.product_group_id is null
)
select
  stash_entry_id,
  product_group_id
from candidates;


-- Create one product group for each mapped group ID.
insert into public.user_products (
  id,
  user_id,
  category,
  brand,
  product_name,
  color,
  color_number
)
select distinct on (mapping.product_group_id)
  mapping.product_group_id,
  se.user_id,
  se.category,
  se.brand,
  se.product_name,
  se.color,
  se.color_number
from stash_entry_group_map mapping
join public.stash_entries se
  on se.id = mapping.stash_entry_id
order by mapping.product_group_id, se.created_at, se.id;


-- Link the original inventory records to their groups.
update public.stash_entries se
set product_group_id = mapping.product_group_id
from stash_entry_group_map mapping
where se.id = mapping.stash_entry_id;

drop table stash_entry_group_map;


-- ------------------------------------------------------------
-- 4. UPDATED_AT TRIGGER
-- ------------------------------------------------------------

drop trigger if exists user_products_set_updated_at
  on public.user_products;

create trigger user_products_set_updated_at
before update on public.user_products
for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.user_products enable row level security;

drop policy if exists "Users manage their own product groups"
  on public.user_products;

create policy "Users manage their own product groups"
on public.user_products
for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));


-- ------------------------------------------------------------
-- 6. TABLE PERMISSIONS
-- ------------------------------------------------------------

grant usage on schema public to authenticated;

grant select, insert, update, delete
on table public.user_products
to authenticated;


-- ============================================================
-- End migration
-- ============================================================
