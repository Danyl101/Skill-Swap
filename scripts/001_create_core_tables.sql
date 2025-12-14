-- Core user profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  bio text,
  location text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Skills table for user skills (what they can teach)
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_name text not null,
  category text not null,
  description text not null,
  time_commitment text not null, -- e.g., "1 hour", "2 hours", etc.
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Wants table for skills users want to learn
create table if not exists public.wants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_name text not null,
  category text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- Swap requests table
create table if not exists public.swap_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  requester_skill_id uuid not null references public.skills(id) on delete cascade,
  recipient_skill_id uuid not null references public.skills(id) on delete cascade,
  status text not null default 'pending', -- pending, accepted, declined, cancelled
  message text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Chat messages table (only visible after swap request accepted)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  swap_request_id uuid not null references public.swap_requests(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now()
);

-- Sessions table to track completed skill exchanges
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  swap_request_id uuid not null references public.swap_requests(id) on delete cascade,
  requester_confirmed boolean default false,
  recipient_confirmed boolean default false,
  requester_rating integer check (requester_rating >= 1 and requester_rating <= 5),
  recipient_rating integer check (recipient_rating >= 1 and recipient_rating <= 5),
  requester_feedback text,
  recipient_feedback text,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- Create indexes for performance
create index idx_skills_user_id on public.skills(user_id);
create index idx_skills_category on public.skills(category);
create index idx_wants_user_id on public.wants(user_id);
create index idx_swap_requests_requester on public.swap_requests(requester_id);
create index idx_swap_requests_recipient on public.swap_requests(recipient_id);
create index idx_messages_swap_request on public.messages(swap_request_id);
create index idx_sessions_swap_request on public.sessions(swap_request_id);
