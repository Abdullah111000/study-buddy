-- ========================================================
-- STUDY BUDDY: Initial Database Schema, Indexes & RLS
-- Based on Study Buddy Project Blueprint & Architecture
-- ========================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  timezone text not null default 'Asia/Karachi',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. TASKS TABLE
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('assignment', 'quiz', 'project', 'proposal', 'other')),
  subject text,
  due_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. NOTIFICATIONS TABLE
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  title text not null,
  message text not null,
  scheduled_for timestamptz not null default now(),
  sent_at timestamptz default now(),
  read_at timestamptz,
  channel text not null default 'in_app' check (channel in ('in_app', 'email', 'push')),
  created_at timestamptz not null default now()
);

-- 4. INDEXES
create index if not exists tasks_user_due_idx
  on public.tasks(user_id, due_at);

create index if not exists tasks_status_idx
  on public.tasks(status);

create index if not exists notifications_due_idx
  on public.notifications(scheduled_for)
  where sent_at is null;

create index if not exists notifications_user_idx
  on public.notifications(user_id, read_at);

-- Prevent duplicate notification rows for the same task and channel
create unique index if not exists one_reminder_per_task_channel
  on public.notifications(task_id, channel)
  where task_id is not null;

-- 5. ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.notifications enable row level security;

-- Profiles Policies
drop policy if exists "profile owner read" on public.profiles;
create policy "profile owner read"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid() or 
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

drop policy if exists "profile owner insert" on public.profiles;
create policy "profile owner insert"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "profile owner update" on public.profiles;
create policy "profile owner update"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Tasks Policies
drop policy if exists "task owner full access" on public.tasks;
create policy "task owner full access"
  on public.tasks for all
  to authenticated
  using (
    user_id = auth.uid() or 
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  )
  with check (user_id = auth.uid());

-- Notifications Policies
drop policy if exists "notification owner read" on public.notifications;
create policy "notification owner read"
  on public.notifications for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "notification owner insert" on public.notifications;
create policy "notification owner insert"
  on public.notifications for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "notification owner update" on public.notifications;
create policy "notification owner update"
  on public.notifications for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "notification owner delete" on public.notifications;
create policy "notification owner delete"
  on public.notifications for delete
  to authenticated
  using (user_id = auth.uid());

-- 6. AUTOMATIC USER PROFILE TRIGGER
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role, timezone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    'Asia/Karachi'
  )
  on conflict (id) do update
  set 
    full_name = coalesce(excluded.full_name, profiles.full_name),
    role = coalesce(excluded.role, profiles.role);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 7. AUTOMATIC 24-HOUR REMINDER GENERATOR FUNCTION
create or replace function public.generate_task_reminders(target_user_id uuid default null)
returns integer as $$
declare
  inserted_count integer := 0;
begin
  with due_tasks as (
    select 
      t.id as task_id,
      t.user_id,
      t.title,
      t.category,
      t.due_at,
      case 
        when t.due_at < now() then 'Overdue Reminder: "' || t.title || '" (' || t.category || ') is past due!'
        when t.due_at <= now() + interval '24 hours' then '24-Hour Reminder: "' || t.title || '" (' || t.category || ') is due soon!'
        else null
      end as reminder_title,
      case
        when t.due_at < now() then 'Your ' || t.category || ' "' || t.title || '" was due on ' || to_char(t.due_at, 'YYYY-MM-DD HH24:MI') || '. Please complete and submit it as soon as possible.'
        when t.due_at <= now() + interval '24 hours' then 'Your ' || t.category || ' "' || t.title || '" is due on ' || to_char(t.due_at, 'YYYY-MM-DD HH24:MI') || ' (within 24 hours). Don''t forget to finish and submit!'
        else null
      end as reminder_message
    from public.tasks t
    where t.status = 'pending'
      and (target_user_id is null or t.user_id = target_user_id)
      and (t.due_at <= now() + interval '24 hours')
      and not exists (
        select 1 from public.notifications n
        where n.task_id = t.id and n.channel = 'in_app'
      )
  )
  insert into public.notifications (user_id, task_id, title, message, scheduled_for, sent_at, channel)
  select 
    dt.user_id,
    dt.task_id,
    dt.reminder_title,
    dt.reminder_message,
    now(),
    now(),
    'in_app'
  from due_tasks dt
  where dt.reminder_title is not null;

  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$$ language plpgsql security definer;
