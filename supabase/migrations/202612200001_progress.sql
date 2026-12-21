begin;
create table public.progress(
 student uuid references public.students on delete cascade,
 day date not null,
 skill text not null check(length(trim(skill)) between 1 and 70),
 observation text not null check(length(trim(observation)) between 1 and 400),
 goal text not null check(length(goal)<=200),
 primary key(student,day)
);
create table public.weekly_updates(
 student uuid references public.students on delete cascade,
 day date not null check(extract(isodow from day)=1),
 primary key(student,day)
);
alter table public.progress enable row level security;
alter table public.weekly_updates enable row level security;
revoke all on public.progress,public.weekly_updates from public,anon,authenticated;
grant select,insert,update on public.progress to authenticated;
grant select,insert,update,delete on public.weekly_updates to authenticated;
create policy coach on public.progress for all to authenticated using ((select auth.uid())='6e012fda-9b82-46b5-91ba-7d4086e6bc98');
create policy coach on public.weekly_updates for all to authenticated using ((select auth.uid())='6e012fda-9b82-46b5-91ba-7d4086e6bc98');
commit;
