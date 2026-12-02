begin;
create table if not exists public.shared_video_links (
 owner uuid not null default auth.uid(),
 embed text not null,
 url text not null,
 title text not null,
 kind text not null,
 thumb text,
 id uuid not null default gen_random_uuid(),
 primary key(owner,embed)
);
alter table public.shared_video_links enable row level security;
grant select,insert,update,delete on public.shared_video_links to authenticated;
drop policy if exists "Approved members read links" on public.shared_video_links;
create policy "Approved members read links" on public.shared_video_links for select to authenticated using (exists(select 1 from public.app_members where user_id=auth.uid()));
drop policy if exists "Owners manage links" on public.shared_video_links;
create policy "Owners manage links" on public.shared_video_links for all to authenticated using (owner=auth.uid() and exists(select 1 from public.app_members where user_id=auth.uid())) with check (owner=auth.uid() and exists(select 1 from public.app_members where user_id=auth.uid()));
commit;