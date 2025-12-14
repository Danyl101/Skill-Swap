-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.wants enable row level security;
alter table public.swap_requests enable row level security;
alter table public.messages enable row level security;
alter table public.sessions enable row level security;

-- Profiles policies: users can view all profiles, but only edit their own
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- Skills policies: users can view all active skills, only manage their own
create policy "skills_select_all_active"
  on public.skills for select
  using (is_active = true);

create policy "skills_insert_own"
  on public.skills for insert
  with check (auth.uid() = user_id);

create policy "skills_update_own"
  on public.skills for update
  using (auth.uid() = user_id);

create policy "skills_delete_own"
  on public.skills for delete
  using (auth.uid() = user_id);

-- Wants policies: users can only view and manage their own wants
create policy "wants_select_own"
  on public.wants for select
  using (auth.uid() = user_id);

create policy "wants_insert_own"
  on public.wants for insert
  with check (auth.uid() = user_id);

create policy "wants_update_own"
  on public.wants for update
  using (auth.uid() = user_id);

create policy "wants_delete_own"
  on public.wants for delete
  using (auth.uid() = user_id);

-- Swap requests policies: users can view requests where they're involved
create policy "swap_requests_select_involved"
  on public.swap_requests for select
  using (auth.uid() = requester_id or auth.uid() = recipient_id);

create policy "swap_requests_insert_requester"
  on public.swap_requests for insert
  with check (auth.uid() = requester_id);

create policy "swap_requests_update_involved"
  on public.swap_requests for update
  using (auth.uid() = requester_id or auth.uid() = recipient_id);

create policy "swap_requests_delete_requester"
  on public.swap_requests for delete
  using (auth.uid() = requester_id);

-- Messages policies: users can only view messages from their accepted swaps
create policy "messages_select_swap_participants"
  on public.messages for select
  using (
    exists (
      select 1 from public.swap_requests
      where swap_requests.id = messages.swap_request_id
      and swap_requests.status = 'accepted'
      and (swap_requests.requester_id = auth.uid() or swap_requests.recipient_id = auth.uid())
    )
  );

create policy "messages_insert_swap_participants"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.swap_requests
      where swap_requests.id = swap_request_id
      and swap_requests.status = 'accepted'
      and (swap_requests.requester_id = auth.uid() or swap_requests.recipient_id = auth.uid())
    )
  );

-- Sessions policies: users can only view sessions for their swap requests
create policy "sessions_select_swap_participants"
  on public.sessions for select
  using (
    exists (
      select 1 from public.swap_requests
      where swap_requests.id = sessions.swap_request_id
      and (swap_requests.requester_id = auth.uid() or swap_requests.recipient_id = auth.uid())
    )
  );

create policy "sessions_insert_swap_participants"
  on public.sessions for insert
  with check (
    exists (
      select 1 from public.swap_requests
      where swap_requests.id = swap_request_id
      and swap_requests.status = 'accepted'
      and (swap_requests.requester_id = auth.uid() or swap_requests.recipient_id = auth.uid())
    )
  );

create policy "sessions_update_swap_participants"
  on public.sessions for update
  using (
    exists (
      select 1 from public.swap_requests
      where swap_requests.id = sessions.swap_request_id
      and (swap_requests.requester_id = auth.uid() or swap_requests.recipient_id = auth.uid())
    )
  );
