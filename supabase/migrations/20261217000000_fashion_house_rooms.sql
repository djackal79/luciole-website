-- The Fashion House: server-authoritative online rooms.
-- Browsers never read or write these tables directly. The `fashion-house`
-- edge function (service role) is the only writer, so a player cannot edit
-- the game state or anyone else's seat from their own device.

create table if not exists public.fh_rooms (
  code        text primary key check (code ~ '^[A-Z]{5}$'),
  state       jsonb not null,
  version     integer not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.fh_seats (
  room        text not null references public.fh_rooms(code) on delete cascade,
  seat        text not null,               -- engine player id, e.g. p0
  token_hash  text not null,               -- sha-256 of the seat's secret token
  created_at  timestamptz not null default now(),
  primary key (room, seat)
);
create unique index if not exists fh_seats_token_hash on public.fh_seats(token_hash);

alter table public.fh_rooms enable row level security;
alter table public.fh_seats enable row level security;
-- No policies on purpose: anon and authenticated roles get nothing.
revoke all on public.fh_rooms from anon, authenticated;
revoke all on public.fh_seats from anon, authenticated;

-- Close the old v1 table, which let anyone read or rewrite any room.
do $$
begin
  if to_regclass('public.fashion_house_sessions') is not null then
    execute 'drop policy if exists read_sessions on public.fashion_house_sessions';
    execute 'drop policy if exists create_sessions on public.fashion_house_sessions';
    execute 'drop policy if exists update_sessions on public.fashion_house_sessions';
    execute 'alter table public.fashion_house_sessions enable row level security';
    execute 'revoke all on public.fashion_house_sessions from anon, authenticated';
  end if;
end $$;

-- Housekeeping: rooms idle for 14 days are removed.
create or replace function public.fh_cleanup() returns void
language sql security definer set search_path = public as $$
  delete from public.fh_rooms where updated_at < now() - interval '14 days';
$$;
revoke all on function public.fh_cleanup() from public, anon, authenticated;
