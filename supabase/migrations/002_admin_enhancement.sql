-- ========================================================
-- STUDY BUDDY: Admin RLS Enhancement & Relationship Link
-- ========================================================

-- 1. Helper function to check if current user is admin without recursion
create or replace function public.is_admin()
returns boolean as $$
begin
  return (
    coalesce(current_setting('request.jwt.claims', true)::jsonb->'user_metadata'->>'role', '') = 'admin'
    or exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );
end;
$$ language plpgsql security definer;

-- 2. Enhanced Profiles Policies
drop policy if exists "profile owner read" on public.profiles;
create policy "profile owner read"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid() or public.is_admin()
  );

drop policy if exists "admin full profile access" on public.profiles;
create policy "admin full profile access"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Enhanced Tasks Policies
drop policy if exists "task owner full access" on public.tasks;
create policy "task owner full access"
  on public.tasks for all
  to authenticated
  using (
    user_id = auth.uid() or public.is_admin()
  )
  with check (
    user_id = auth.uid() or public.is_admin()
  );

-- 4. Enhanced Notifications Policies
drop policy if exists "notification owner read" on public.notifications;
create policy "notification owner read"
  on public.notifications for select
  to authenticated
  using (
    user_id = auth.uid() or public.is_admin()
  );
