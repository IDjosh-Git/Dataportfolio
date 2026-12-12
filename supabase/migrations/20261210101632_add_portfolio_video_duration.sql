alter table public.portfolio_videos
  add column duration text,
  add constraint portfolio_videos_duration_format
    check (duration ~ '^([0-9]{1,2}:)?[0-9]{1,2}:[0-5][0-9]$');
