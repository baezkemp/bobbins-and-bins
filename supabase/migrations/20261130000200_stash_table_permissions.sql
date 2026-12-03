GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
  public.stash_entries,
  public.stash_entry_fibers
TO authenticated;