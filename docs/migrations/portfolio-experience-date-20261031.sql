-- Additive migration; does not assign or guess an experience start date.
ALTER TABLE public.portfolio_profile
ADD COLUMN IF NOT EXISTS experience_start_date date;
COMMENT ON COLUMN public.portfolio_profile.experience_start_date IS
'Owner-confirmed first day of relevant professional experience. NULL means unverified; do not infer from year-only text.';
-- Existing portfolio_profile RLS policies continue to authorize only the owner for updates.
