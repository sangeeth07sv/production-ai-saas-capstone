create table if not exists public.review_desk_reviews (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 predicted text not null check (predicted in ('Billing','Access','Technical','Needs review')),
 decision text not null check (decision in ('Billing','Access','Technical')),
 reviewed_at timestamptz not null default now()
);
alter table public.review_desk_reviews enable row level security;
revoke all on public.review_desk_reviews from anon, authenticated;
grant select, insert on public.review_desk_reviews to authenticated;
create policy review_desk_read_own on public.review_desk_reviews for select to authenticated using ((select auth.uid())=owner);
create policy review_desk_insert_own on public.review_desk_reviews for insert to authenticated with check ((select auth.uid())=owner);
create index review_desk_owner_time on public.review_desk_reviews(owner, reviewed_at desc);