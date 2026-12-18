-- Separate yarn thickness category from physical package weight.

alter table public.products
  add column if not exists yarn_weight text;

alter table public.stash_entries
  add column if not exists yarn_weight text;

alter table public.products
  add constraint products_yarn_weight_check
  check (
    yarn_weight is null
    or yarn_weight in ('0', '1', '2', '3', '4', '5', '6', '7')
  );

alter table public.stash_entries
  add constraint stash_entries_yarn_weight_check
  check (
    yarn_weight is null
    or yarn_weight in ('0', '1', '2', '3', '4', '5', '6', '7')
  );