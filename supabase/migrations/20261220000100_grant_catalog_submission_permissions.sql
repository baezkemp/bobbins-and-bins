
-- Grant authenticated users the permissions needed to submit
-- products for shared catalog review.
-- RLS policies continue to restrict access to users' own submissions.

grant select, insert
on table public.catalog_submissions
to authenticated;
