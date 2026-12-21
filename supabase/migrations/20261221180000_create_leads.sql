-- Every message from the contact form and every booked call.
create table public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  source text not null check (source in ('form', 'booking')),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 254),
  business text not null default '' check (char_length(business) <= 200),
  problem text not null default '' check (char_length(problem) <= 2000),
  -- Only for bookings. Unique, so a repeated webhook adds nothing.
  booking_id text unique,
  meeting_at timestamptz,
  -- First and last touch: utm values, referrer, landing page, time.
  attribution jsonb
);

create index leads_created_at_idx on public.leads (created_at desc);

-- Only the website's server may write, with the secret key. No policies: the
-- public keys can neither read nor write leads.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated, service_role;
grant select, insert on public.leads to service_role;
