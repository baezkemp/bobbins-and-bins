ALTER TABLE public.stash_entries
ADD COLUMN IF NOT EXISTS color_family text;

-- Leave existing entries unclassified rather than guessing their color family.
UPDATE public.stash_entries
SET color_family = 'other_unclassified'
WHERE color_family IS NULL;

ALTER TABLE public.stash_entries
ALTER COLUMN color_family SET DEFAULT 'other_unclassified';

ALTER TABLE public.stash_entries
ALTER COLUMN color_family SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'stash_entries_color_family_check'
  ) THEN
    ALTER TABLE public.stash_entries
    ADD CONSTRAINT stash_entries_color_family_check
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