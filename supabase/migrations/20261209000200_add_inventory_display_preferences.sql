
ALTER TABLE public.user_preferences
ADD COLUMN IF NOT EXISTS default_stash_view text
NOT NULL DEFAULT 'simple_list';

ALTER TABLE public.user_preferences
ADD COLUMN IF NOT EXISTS default_stash_sort text
NOT NULL DEFAULT 'recently_added';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_preferences_default_stash_view_check'
      AND conrelid = 'public.user_preferences'::regclass
  ) THEN
    ALTER TABLE public.user_preferences
    ADD CONSTRAINT user_preferences_default_stash_view_check
    CHECK (default_stash_view IN (
      'simple_list',
      'detailed_list',
      'card_view'
    ));
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_preferences_default_stash_sort_check'
      AND conrelid = 'public.user_preferences'::regclass
  ) THEN
    ALTER TABLE public.user_preferences
    ADD CONSTRAINT user_preferences_default_stash_sort_check
    CHECK (default_stash_sort IN (
      'recently_added',
      'oldest_added',
      'product_name',
      'brand',
      'category',
      'color'
    ));
  END IF;
END $$;
