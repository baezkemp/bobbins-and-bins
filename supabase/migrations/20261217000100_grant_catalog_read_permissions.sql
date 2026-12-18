-- Grant authenticated users read access to the shared product catalog.
-- RLS policies still control which operations are permitted.

grant select on table
  public.products,
  public.product_variants,
  public.product_fibers
to authenticated;