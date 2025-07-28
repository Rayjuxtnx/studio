
-- Enable UUID generation
create extension if not exists "uuid-ossp" with schema "extensions";

-- Custom Types
create type public.user_role as enum ('buyer', 'seller', 'affiliate', 'shylock', 'admin');
create type public.user_status as enum ('active', 'frozen');
create type public.kyc_status as enum ('unverified', 'pending', 'verified', 'rejected');
create type public.id_type as enum ('national_id', 'passport', 'drivers_license');
create type public.order_status as enum ('Pending', 'Shipped', 'Completed', 'Cancelled');
create type public.payment_method as enum ('card', 'mobile_money', 'loan', 'virtual');
create type public.loan_status as enum ('unpaid', 'paid');
create type public.product_status as enum ('Active', 'Inactive', 'Out of Stock', 'Pending', 'Rejected');
create type public.request_category as enum ('Product', 'Service', 'Accommodation');
create type public.transaction_type as enum ('Top-up', 'Withdrawal', 'Purchase', 'Transfer');
create type public.transaction_status as enum ('Pending', 'Completed', 'Failed');

-- Users Table
create table public.users (
  id uuid not null primary key,
  name text not null,
  email text not null unique,
  role public.user_role not null default 'buyer',
  status public.user_status not null default 'active',
  image text,
  profile_banner text,
  bio text,
  business_name text,
  location text,
  contact_email text,
  website text,
  business_catalog text[],
  mobile_number text,
  wallet_balance numeric(10, 2) default 0.00,
  virtual_account_number text unique,
  language text,
  currency text,
  created_at timestamp with time zone default now(),
  card jsonb,
  seller_payout jsonb,
  kyc jsonb,
  subscription_end_date timestamp with time zone,
  ad_subscription_end_date timestamp with time zone,
  login_attempts integer default 0,
  account_locked_until timestamp with time zone,
  last_ip_address text,
  followed_categories text[],
  following uuid[],
  followers uuid[],
  posts jsonb[],
  lending_packages jsonb[],
  loans jsonb[],
  notifications jsonb[]
);

-- Products Table
create table public.products (
  id text not null primary key,
  name text not null,
  description text,
  price numeric(10, 2) not null,
  image text,
  category text,
  "data-ai-hint" text,
  negotiable boolean default false,
  seller_id uuid references public.users(id) on delete cascade,
  seller_name text,
  seller_image text,
  stock integer,
  status public.product_status default 'Pending',
  rating numeric(2, 1),
  review_count integer,
  is_featured boolean default false,
  created_at timestamp with time zone default now(),
  video_url text,
  is_ad boolean default false
);

-- Orders Table
create table public.orders (
  id text not null primary key,
  date timestamp with time zone default now(),
  items jsonb,
  subtotal numeric(10, 2) not null,
  status public.order_status default 'Pending',
  payment_method public.payment_method not null,
  buyer_id uuid references public.users(id),
  buyer_name text
);

-- Requests Table
create table public.requests (
    id text not null default 'req_' || extensions.uuid_generate_v4() primary key,
    requester jsonb not null,
    title text not null,
    description text not null,
    category public.request_category not null,
    location text not null,
    budget numeric(10, 2),
    timeline text,
    attachments jsonb,
    created_at timestamp with time zone default now()
);

-- Function to create a public user profile from the auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, name, role, virtual_account_number)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    (new.raw_user_meta_data->>'role')::public.user_role,
    floor(100000000000 + random() * 900000000000)::text
  );
  return new;
end;
$$;


-- Trigger to call the function on new user creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
  
-- Function to delete a user from auth and public schema
create or replace function public.delete_user(user_id_to_delete uuid)
returns void
language plpgsql
security definer
as $$
begin
  -- First, delete from the public.users table
  delete from public.users where id = user_id_to_delete;
  
  -- Then, delete from the auth.users table
  delete from auth.users where id = user_id_to_delete;
end;
$$;


-- RLS Policies
alter table public.users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.requests enable row level security;

-- Policies for 'users' table
drop policy if exists "Public profiles are viewable by everyone." on public.users;
create policy "Public profiles are viewable by everyone." on public.users for select using (true);
drop policy if exists "Users can insert their own profile." on public.users;
create policy "Users can insert their own profile." on public.users for insert with check (auth.uid() = id);
drop policy if exists "Users can update own profile." on public.users;
create policy "Users can update own profile." on public.users for update using (auth.uid() = id);

-- Policies for 'products' table
drop policy if exists "Products are viewable by everyone." on public.products;
create policy "Products are viewable by everyone." on public.products for select using (true);
drop policy if exists "Users can insert their own products." on public.products;
create policy "Users can insert their own products." on public.products for insert with check (auth.uid() = seller_id);
drop policy if exists "Users can update their own products." on public.products;
create policy "Users can update their own products." on public.products for update using (auth.uid() = seller_id);

-- Policies for 'orders' table
drop policy if exists "Users can view their own orders." on public.orders;
create policy "Users can view their own orders." on public.orders for select using (auth.uid() = buyer_id);
drop policy if exists "Users can create orders." on public.orders;
create policy "Users can create orders." on public.orders for insert with check (auth.uid() = buyer_id);

-- Policies for 'requests' table
drop policy if exists "Public requests are viewable by everyone." on public.requests;
create policy "Public requests are viewable by everyone." on public.requests for select using (true);
drop policy if exists "Authenticated users can create requests." on public.requests;
create policy "Authenticated users can create requests." on public.requests for insert with check (auth.role() = 'authenticated');
