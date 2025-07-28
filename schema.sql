-- Create users table to store public profile information
-- This table will be referenced by other tables.
create table users (
  id uuid references auth.users not null primary key,
  name text not null,
  email text not null,
  role text not null default 'buyer',
  status text not null default 'active',
  image text,
  profile_banner text,
  bio text,
  business_name text,
  location text,
  contact_email text,
  website text,
  business_catalog jsonb,
  mobile_number text,
  wallet_balance numeric(10, 2) default 0.00,
  virtual_account_number text,
  language text default 'English',
  currency text default 'KES',
  created_at timestamptz default now(),
  card jsonb,
  seller_payout jsonb,
  kyc jsonb,
  subscription_end_date timestamptz,
  ad_subscription_end_date timestamptz,
  login_attempts integer default 0,
  account_locked_until timestamptz,
  last_ip_address text,
  followed_categories text[],
  following text[],
  followers text[],
  posts jsonb,
  lending_packages jsonb,
  loans jsonb,
  notifications jsonb,
  seller_category text
);

-- RLS policy for users table
alter table users enable row level security;
create policy "Public profiles are viewable by everyone." on users for select using (true);
create policy "Users can insert their own profile." on users for insert with check (auth.uid() = id);
create policy "Users can update own profile." on users for update using (auth.uid() = id);


-- Create products table
create table products (
  id text primary key,
  name text not null,
  description text,
  price numeric(10, 2) not null,
  image text,
  category text,
  "data-ai-hint" text,
  negotiable boolean default false,
  seller_id uuid references users(id) on delete cascade,
  seller_name text,
  seller_image text,
  stock integer,
  status text,
  rating real,
  review_count integer,
  is_featured boolean,
  created_at timestamptz default now(),
  video_url text,
  is_ad boolean default false
);

-- RLS policy for products table
alter table products enable row level security;
create policy "Products are viewable by everyone." on products for select using (true);
create policy "Authenticated users can insert products." on products for insert with check (auth.role() = 'authenticated');
create policy "Users can update their own products." on products for update using (auth.uid() = seller_id);
create policy "Users can delete their own products." on products for delete using (auth.uid() = seller_id);


-- Create orders table
create table orders (
  id text primary key,
  date timestamptz default now(),
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  status text not null,
  payment_method text not null,
  buyer_id uuid references users(id) on delete set null,
  buyer_name text not null
);

-- RLS policy for orders table
alter table orders enable row level security;
create policy "Users can view their own orders." on orders for select using (auth.uid() = buyer_id);
create policy "Users can create orders." on orders for insert with check (auth.uid() = buyer_id);


-- Create requests table
create table requests (
  id text primary key,
  requester jsonb,
  title text not null,
  description text not null,
  category text not null,
  location text,
  budget real,
  timeline text,
  attachments jsonb,
  created_at timestamptz not null default now()
);

-- RLS policy for requests table
alter table requests enable row level security;
create policy "Requests are viewable by everyone." on requests for select using (true);
create policy "Authenticated users can insert requests." on requests for insert with check (auth.role() = 'authenticated');


-- Create a function to handle new user inserts
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, name, email, role, business_name, seller_category)
  values (new.id, new.raw_user_meta_data->>'name', new.email, new.raw_user_meta_data->>'role', new.raw_user_meta_data->>'businessName', new.raw_user_meta_data->>'sellerCategory');
  return new;
end;
$$;

-- Create a trigger to call the function when a new user signs up
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create a function to delete a user from auth and public schema
create or replace function delete_user(user_id_to_delete uuid)
returns void
language plpgsql
security definer
as $$
begin
  -- Check if the calling user is an admin by checking their role in the public.users table
  if (select role from public.users where id = auth.uid()) != 'admin' then
    raise exception 'Only admins can delete users.';
  end if;

  -- Delete from auth.users, which will cascade to public.users
  delete from auth.users where id = user_id_to_delete;
end;
$$;
