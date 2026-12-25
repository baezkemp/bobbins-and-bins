
-- Add recommended needle and hook sizes to shared products.
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS recommended_needle_size text,
ADD COLUMN IF NOT EXISTS recommended_hook_size text;

-- Add the same fields to personal stash entries.
ALTER TABLE public.stash_entries
ADD COLUMN IF NOT EXISTS recommended_needle_size text,
ADD COLUMN IF NOT EXISTS recommended_hook_size text;
