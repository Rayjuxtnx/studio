-- Create users table
create table if not exists
  public.users (
    id uuid not null,
    created_at timestamptz not null default now(),
    name text null,
    email text null,
    image text null,
    role text null,
    status text null,
    "profileBanner" text null,
    bio text null,
    "businessName" text null,
    location text null,
    "contactEmail" text null,
    website text null,
    "businessCatalog" text[] null,
    "mobileNumber" text null,
    "walletBalance" numeric null,
    "virtualAccountNumber" text null,
    language text null,
    currency text null,
    card jsonb null,
    "sellerPayout" jsonb null,
    kyc jsonb null,
    "subscriptionEndDate" timestamptz null,
    "adSubscriptionEndDate" timestamptz null,
    "loginAttempts" smallint null,
    "accountLockedUntil" timestamptz null,
    "lastIpAddress" text null,
    "followedCategories" text[] null,
    following text[] null,
    followers text[] null,
    posts jsonb null,
    "lendingPackages" jsonb null,
    loans jsonb null,
    notifications jsonb null,
    constraint users_pkey primary key (id),
    constraint users_id_fkey foreign key (id) references auth.users (id) on delete cascade
  ) tablespace pg_default;

-- Create products table
create table if not exists
  public.products (
    id text not null,
    created_at timestamptz not null default now(),
    name text null,
    description text null,
    price numeric null,
    image text null,
    category text null,
    "data-ai-hint" text null,
    negotiable boolean null,
    "sellerId" text null,
    "sellerName" text null,
    "sellerImage" text null,
    stock integer null,
    status text null,
    rating numeric null,
    "reviewCount" integer null,
    "isFeatured" boolean null,
    "videoUrl" text null,
    "isAd" boolean null,
    constraint products_pkey primary key (id)
  ) tablespace pg_default;

-- Create orders table
create table if not exists
  public.orders (
    id text not null,
    created_at timestamptz not null default now(),
    date timestamptz null,
    items jsonb null,
    subtotal numeric null,
    status text null,
    "paymentMethod" text null,
    "buyerId" text null,
    "buyerName" text null,
    constraint orders_pkey primary key (id)
  ) tablespace pg_default;

-- Create requests table
create table if not exists
  public.requests (
    id text not null,
    created_at timestamptz not null default now(),
    requester jsonb null,
    title text null,
    description text null,
    category text null,
    location text null,
    budget numeric null,
    timeline text null,
    attachments jsonb null,
    constraint requests_pkey primary key (id)
  ) tablespace pg_default;

-- Create reports table
create table if not exists
  public.reports (
    id text not null,
    created_at timestamptz not null default now(),
    type text null,
    reason text null,
    details text null,
    "reporterId" text null,
    "reporterName" text null,
    "targetId" text null,
    "targetName" text null,
    "targetImage" text null,
    date timestamptz null,
    status text null,
    reporter jsonb null,
    "reportedUser" jsonb null,
    "order" jsonb null,
    constraint reports_pkey primary key (id)
  ) tablespace pg_default;

-- Create transactions table
create table if not exists
  public.transactions (
    id text not null,
    created_at timestamptz not null default now(),
    "userId" text null,
    "userName" text null,
    amount numeric null,
    type text null,
    status text null,
    method text null,
    date timestamptz null,
    "recipientId" text null,
    "recipientName" text null,
    constraint transactions_pkey primary key (id)
  ) tablespace pg_default;

-- Create loan_requests table
create table if not exists
  public.loan_requests (
    id text not null,
    created_at timestamptz not null default now(),
    "borrowerId" text null,
    "borrowerName" text null,
    "borrowerImage" text null,
    "lenderId" text null,
    "packageId" text null,
    "packageName" text null,
    "requestedAmount" numeric null,
    "repaymentPeriodDays" integer null,
    status text null,
    constraint loan_requests_pkey primary key (id)
  ) tablespace pg_default;

-- Create jobs table
create table if not exists
  public.jobs (
    id uuid not null default gen_random_uuid (),
    created_at timestamptz not null default now(),
    title text null,
    company text null,
    location text null,
    type text null,
    description text null,
    skills text[] null,
    "posterId" text null,
    constraint jobs_pkey primary key (id)
  ) tablespace pg_default;

--
-- RLS (Row Level Security) POLICIES
--

-- USERS table
-- 1. Enable RLS
alter table public.users enable row level security;
-- 2. Allow public read access
create policy "Public users are viewable by everyone." on public.users for select using (true);
-- 3. Allow users to update their own profile
create policy "Users can update their own profile." on public.users for update using (auth.uid () = id) with check (auth.uid () = id);

-- PRODUCTS table
-- 1. Enable RLS
alter table public.products enable row level security;
-- 2. Allow public read access
create policy "Products are viewable by everyone." on public.products for select using (true);
-- 3. Allow authenticated users to insert
create policy "Authenticated users can create products." on public.products for insert with check (auth.role () = 'authenticated');
-- 4. Allow users to update their own products
create policy "Users can update their own products." on public.products for update using (auth.uid()::text = "sellerId") with check (auth.uid()::text = "sellerId");

-- ORDERS table
-- 1. Enable RLS
alter table public.orders enable row level security;
-- 2. Allow users to see their own orders
create policy "Users can view their own orders." on public.orders for select using (auth.uid()::text = "buyerId");
-- 3. Allow authenticated users to create orders
create policy "Authenticated users can create orders." on public.orders for insert with check (auth.role () = 'authenticated');

-- REQUESTS table
-- 1. Enable RLS
alter table public.requests enable row level security;
-- 2. Allow public read access
create policy "Requests are viewable by everyone." on public.requests for select using (true);
-- 3. Allow authenticated users to insert
create policy "Authenticated users can create requests." on public.requests for insert with check (auth.role () = 'authenticated');

-- All other tables will be managed by service_role key, so no RLS needed for them yet.

--
-- TRIGGER to sync auth.users with public.users
--

-- 1. Create the function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'role');
  return new;
end;
$$;

-- 2. Create the trigger
-- Drop the trigger if it already exists to avoid errors on re-run
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

