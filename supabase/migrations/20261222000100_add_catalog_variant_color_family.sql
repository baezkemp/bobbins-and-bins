ALTER TABLE public.product_variants
ADD COLUMN IF NOT EXISTS color_family text;

-- Existing catalog variants remain unclassified.
UPDATE public.product_variants
SET color_family = 'other_unclassified'
WHERE color_family IS NULL;

ALTER TABLE public.product_variants
ALTER COLUMN color_family SET DEFAULT 'other_unclassified';

ALTER TABLE public.product_variants
ALTER COLUMN color_family SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'product_variants_color_family_check'
      AND conrelid = 'public.product_variants'::regclass
  ) THEN
    ALTER TABLE public.product_variants
    ADD CONSTRAINT product_variants_color_family_check
    CHECK (
      color_family IN (
        'red',
        'orange',
        'yellow',
        'green',
        'blue',
        'purple',
        'pink',
        'brown',
        'black',
        'white_cream',
        'gray',
        'metallic',
        'multicolor',
        'natural_undyed',
        'other_unclassified'
      )
    );
  END IF;
END $$;
