-- Preserve existing row-level security policies.
alter table public.shared_video_links add column if not exists smart_download boolean not null default false;
notify pgrst, 'reload schema';
