
-- Allow administrators to see all catalog submissions.
create policy "Admins can view all catalog submissions"
on public.catalog_submissions
for select
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

-- Perform approval/rejection atomically and only for admins.
create or replace function public.admin_review_catalog_submission(
  p_submission_id uuid,
  p_decision text,
  p_review_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_submission public.catalog_submissions%rowtype;
  v_data jsonb;
  v_product_id uuid;
  v_variant_id uuid;
  v_fiber jsonb;
  v_barcode text;
begin
  if (auth.jwt() -> 'app_metadata' ->> 'role') <> 'admin'
     or auth.jwt() -> 'app_metadata' ->> 'role' is null then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid review decision';
  end if;

  select *
  into v_submission
  from public.catalog_submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found';
  end if;

  if v_submission.status <> 'pending' then
    raise exception 'This submission has already been reviewed';
  end if;

  v_data := v_submission.submitted_data;
  v_barcode := nullif(trim(v_data ->> 'barcode'), '');

  if p_decision = 'approved' then
    if nullif(trim(v_data ->> 'product_name'), '') is null
       or nullif(trim(v_data ->> 'color'), '') is null
       or nullif(trim(v_data ->> 'category'), '') is null then
      raise exception 'Submission is missing required product information';
    end if;

    if v_barcode is not null and exists (
      select 1
      from public.product_variants
      where barcode = v_barcode
    ) then
      raise exception 'This barcode already exists in the shared catalog';
    end if;

    insert into public.products (
      category,
      brand,
      product_name,
      weight_size,
      weight_unit,
      yarn_weight,
      length_value,
      length_unit
    )
    values (
      v_data ->> 'category',
      nullif(trim(v_data ->> 'brand'), ''),
      trim(v_data ->> 'product_name'),
      nullif(v_data ->> 'weight_size', ''),
      nullif(v_data ->> 'weight_unit', ''),
      nullif(v_data ->> 'yarn_weight', ''),
      nullif(v_data ->> 'length_value', '')::numeric,
      nullif(v_data ->> 'length_unit', '')
    )
    returning id into v_product_id;

    insert into public.product_variants (
      product_id,
      color,
      color_number,
      barcode
    )
    values (
      v_product_id,
      trim(v_data ->> 'color'),
      nullif(trim(v_data ->> 'color_number'), ''),
      v_barcode
    )
    returning id into v_variant_id;

    if jsonb_typeof(v_data -> 'fibers') = 'array' then
      for v_fiber in
        select value
        from jsonb_array_elements(v_data -> 'fibers')
      loop
        if nullif(trim(v_fiber ->> 'fiber_name'), '') is not null then
          insert into public.product_fibers (
            product_id,
            fiber_name,
            percentage,
            sort_order
          )
          values (
            v_product_id,
            trim(v_fiber ->> 'fiber_name'),
            nullif(v_fiber ->> 'percentage', '')::numeric,
            (select count(*) from public.product_fibers
             where product_id = v_product_id)
          );
        end if;
      end loop;
    end if;

    update public.catalog_submissions
    set
      status = 'approved',
      product_id = v_product_id,
      review_notes = p_review_notes,
      reviewed_at = now()
    where id = p_submission_id;

    return v_product_id;
  end if;

  update public.catalog_submissions
  set
    status = 'rejected',
    review_notes = p_review_notes,
    reviewed_at = now()
  where id = p_submission_id;

  return null;
end;
$$;

revoke all on function public.admin_review_catalog_submission(uuid, text, text)
from public, anon;

grant execute on function public.admin_review_catalog_submission(uuid, text, text)
to authenticated;
