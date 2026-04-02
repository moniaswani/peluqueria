-- Run this in your Supabase SQL editor

-- Services table
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null,
  price_cents integer not null,
  category text not null check (category in ('haircut', 'color', 'treatment', 'styling', 'other')),
  active boolean not null default true,
  created_at timestamptz default now()
);

-- Bookings table
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  gcal_event_id text,
  created_at timestamptz default now(),
  -- Prevent double-booking the same start time
  unique (start_time, status)
);

-- Index for availability queries
create index if not exists bookings_start_time_idx on bookings(start_time);
create index if not exists bookings_status_idx on bookings(status);

-- =============================================
-- SEED DATA — replace with your real services
-- =============================================

insert into services (name, description, duration_minutes, price_cents, category) values
  ('Women''s Haircut', 'Cut, wash and blow-dry', 60, 4500, 'haircut'),
  ('Men''s Haircut', 'Cut and style', 30, 2500, 'haircut'),
  ('Children''s Haircut', 'Under 12 years', 30, 1800, 'haircut'),
  ('Full Colour', 'Single colour, roots to tips', 90, 7000, 'color'),
  ('Highlights (Full Head)', 'Foil highlights, full head', 120, 9500, 'color'),
  ('Highlights (Half Head)', 'Foil highlights, half head', 90, 7500, 'color'),
  ('Balayage', 'Hand-painted, natural finish', 150, 12000, 'color'),
  ('Toning / Gloss', 'Colour refresh and shine', 45, 4000, 'color'),
  ('Deep Conditioning Treatment', 'Intensive moisture mask', 30, 3500, 'treatment'),
  ('Keratin Smoothing Treatment', 'Frizz control, lasts 3 months', 120, 15000, 'treatment'),
  ('Blow-dry', 'Wash and blow-dry', 45, 3500, 'styling'),
  ('Blow-dry + Styling', 'Wash, blow-dry and finish', 60, 4500, 'styling'),
  ('Bridal / Occasion Updo', 'Formal upstyle', 90, 8000, 'styling');
