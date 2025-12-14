-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Triggers for updated_at
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.update_updated_at_column();

create trigger update_skills_updated_at
  before update on public.skills
  for each row
  execute function public.update_updated_at_column();

create trigger update_swap_requests_updated_at
  before update on public.swap_requests
  for each row
  execute function public.update_updated_at_column();

-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, bio, location)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'New User'),
    coalesce(new.raw_user_meta_data ->> 'bio', null),
    coalesce(new.raw_user_meta_data ->> 'location', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
