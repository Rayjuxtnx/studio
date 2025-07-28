-- Create custom types
create type "user_role" as enum ('buyer', 'seller', 'affiliate', 'shylock', 'admin');
create type "user_status" as enum ('active', 'frozen');
create type "kyc_status" as enum ('unverified', 'pending', 'verified', 'rejected');
create type "order_status" as enum ('Pending', 'Shipped', 'Completed', 'Cancelled');
create type "payment_method" as enum ('card', 'mobile_money', 'loan', 'virtual');
create type "seller_category" as enum ('Product Vendor', 'Real Estate Agent', 'Auto Dealer/Rental', 'Service Provider', 'Financial Provider', 'Logistic Agent', 'Hospitality Provider', 'Construction/Repair');
create type "loan_status" as enum ('unpaid', 'paid');
create type "loan_request_status" as enum ('pending', 'approved', 'rejected');
create type "report_status" as enum ('Pending', 'Resolved');
create type "report_type" as enum ('User', 'Product', 'Order', 'Message');
create type "request_category" as enum ('Product', 'Service', 'Accommodation');
create type "notification_type" as enum ('like', 'comment', 'order', 'system');


-- Create users table (managed by Supabase Auth, but we define the public part)
create table "users" (
    "id" uuid not null references auth.users on delete cascade,
    "name" text not null,
    "email" text not null,
    "role" user_role not null default 'buyer',
    "status" user_status not null default 'active',
    "image" text,
    "profileBanner" text,
    "bio" text,
    "businessName" text,
    "location" text,
    "contactEmail" text,
    "website" text,
    "businessCatalog" jsonb,
    "mobileNumber" text,
    "walletBalance" numeric,
    "virtualAccountNumber" text,
    "language" text,
    "currency" text,
    "createdAt" timestamp with time zone not null default now(),
    "card" jsonb,
    "sellerPayout" jsonb,
    "kyc" jsonb,
    "subscriptionEndDate" timestamp with time zone,
    "adSubscriptionEndDate" timestamp with time zone,
    "loginAttempts" smallint,
    "accountLockedUntil" timestamp with time zone,
    "lastIpAddress" text,
    "followedCategories" text[],
    "following" text[],
    "followers" text[],
    "posts" jsonb,
    "lendingPackages" jsonb,
    "loans" jsonb,
    "notifications" jsonb,
    primary key (id)
);

-- Enable RLS for users table
alter table "users" enable row level security;

-- Policies for users table
create policy "Users are visible to everyone." on users for select using (true);
create policy "Users can update their own profile." on users for update with check (auth.uid() = id);


-- Create products table
create table "products" (
    "id" text not null primary key,
    "name" text not null,
    "description" text,
    "price" numeric not null,
    "image" text,
    "category" text,
    "data-ai-hint" text,
    "negotiable" boolean default false,
    "sellerId" uuid not null references users(id),
    "sellerName" text,
    "sellerImage" text,
    "stock" integer,
    "status" text,
    "rating" real,
    "reviewCount" integer,
    "isFeatured" boolean default false,
    "createdAt" timestamp with time zone default now(),
    "videoUrl" text,
    "isAd" boolean default false
);

-- Enable RLS for products table
alter table "products" enable row level security;

-- Policies for products table
create policy "Products are visible to everyone." on products for select using (true);
create policy "Sellers can manage their own products." on products for all using (auth.uid() = "sellerId");


-- Create orders table
create table "orders" (
    "id" text not null primary key,
    "date" timestamp with time zone not null default now(),
    "items" jsonb not null,
    "subtotal" numeric not null,
    "status" order_status not null default 'Pending',
    "paymentMethod" payment_method not null default 'virtual',
    "buyerId" uuid not null references users(id),
    "buyerName" text
);

-- Enable RLS for orders table
alter table "orders" enable row level security;

-- Policies for orders table
create policy "Users can see their own orders." on orders for select using (auth.uid() = "buyerId");
create policy "Users can create orders." on orders for insert with check (auth.uid() = "buyerId");
create policy "Sellers can view orders for their products." on orders for select using (
    exists (
        select 1
        from jsonb_array_elements(items) as item
        where (item->'product'->>'sellerId')::uuid = auth.uid()
    )
);


-- Create requests table
create table "requests" (
    "id" text not null primary key,
    "requester" jsonb not null,
    "title" text not null,
    "description" text,
    "category" request_category,
    "location" text,
    "budget" numeric,
    "timeline" text,
    "attachments" jsonb,
    "createdAt" timestamp with time zone not null default now()
);

-- Enable RLS for requests table
alter table "requests" enable row level security;

-- Policies for requests table
create policy "Requests are visible to everyone." on requests for select using (true);
create policy "Authenticated users can create requests." on requests for insert with check (auth.role() = 'authenticated');


-- Create reports table
create table "reports" (
    "id" text not null primary key,
    "type" report_type,
    "reason" text not null,
    "details" text,
    "reporterId" uuid not null references users(id),
    "reporterName" text,
    "targetId" text not null,
    "targetName" text,
    "targetImage" text,
    "date" timestamp with time zone not null default now(),
    "status" report_status not null default 'Pending'
);

-- Enable RLS for reports table
alter table "reports" enable row level security;

-- Policies for reports table
create policy "Authenticated users can create reports." on reports for insert with check (auth.role() = 'authenticated');
-- Note: Admin access to reports is typically handled by bypassing RLS using the service_role key on the server.


-- Create transactions table
create table "transactions" (
    "id" text not null primary key,
    "userId" uuid not null references users(id),
    "userName" text,
    "amount" numeric not null,
    "type" text,
    "status" text,
    "method" text,
    "date" timestamp with time zone not null default now(),
    "recipientId" uuid,
    "recipientName" text
);

-- Enable RLS for transactions table
alter table "transactions" enable row level security;

-- Policies for transactions table
create policy "Users can view their own transactions." on transactions for select using (auth.uid() = "userId" or auth.uid() = "recipientId");
create policy "Users can create their own transactions." on transactions for insert with check (auth.uid() = "userId");


-- Create loan_requests table
create table "loan_requests" (
    "id" text not null primary key,
    "borrowerId" uuid not null references users(id),
    "borrowerName" text,
    "borrowerImage" text,
    "lenderId" uuid not null references users(id),
    "packageId" text,
    "packageName" text,
    "requestedAmount" numeric not null,
    "repaymentPeriodDays" integer not null,
    "status" loan_request_status not null default 'pending',
    "createdAt" timestamp with time zone not null default now()
);

-- Enable RLS for loan_requests table
alter table "loan_requests" enable row level security;

-- Policies for loan_requests table
create policy "Users can view their own loan requests." on loan_requests for select using (auth.uid() = "borrowerId" or auth.uid() = "lenderId");
create policy "Authenticated users can create loan requests." on loan_requests for insert with check (auth.uid() = "borrowerId");
create policy "Lenders can update their loan requests." on loan_requests for update using (auth.uid() = "lenderId");
