-- Create Users Table
CREATE TABLE
  users (
    id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    role TEXT DEFAULT 'buyer',
    status TEXT DEFAULT 'active',
    image TEXT,
    profile_banner TEXT,
    bio TEXT,
    business_name TEXT,
    location TEXT,
    contact_email TEXT,
    website TEXT,
    business_catalog JSONB,
    mobile_number TEXT,
    wallet_balance NUMERIC (10, 2) DEFAULT 0.00,
    virtual_account_number TEXT UNIQUE,
    language TEXT DEFAULT 'English',
    currency TEXT DEFAULT 'KES',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    card JSONB,
    seller_payout JSONB,
    kyc JSONB,
    subscription_end_date TIMESTAMPTZ,
    ad_subscription_end_date TIMESTAMPTZ,
    login_attempts INT DEFAULT 0,
    account_locked_until TIMESTAMPTZ,
    last_ip_address TEXT,
    followed_categories TEXT[],
    following UUID[],
    followers UUID[],
    posts JSONB,
    lending_packages JSONB,
    loans JSONB,
    notifications JSONB,
    seller_category TEXT
  );

-- Create Products Table
CREATE TABLE
  products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL,
    image TEXT,
    category TEXT,
    "data-ai-hint" TEXT,
    negotiable BOOLEAN,
    seller_id UUID REFERENCES users (id),
    seller_name TEXT,
    seller_image TEXT,
    stock INT,
    status TEXT,
    rating NUMERIC(2, 1),
    review_count INT,
    is_featured BOOLEAN,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    video_url TEXT,
    is_ad BOOLEAN
  );

-- Create Orders Table
CREATE TABLE
  orders (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ DEFAULT NOW(),
    items JSONB,
    subtotal NUMERIC(10, 2),
    status TEXT,
    payment_method TEXT,
    buyer_id UUID REFERENCES users (id),
    buyer_name TEXT
  );

-- Create Requests Table
CREATE TABLE
  requests (
    id TEXT PRIMARY KEY,
    requester JSONB,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    location TEXT,
    budget NUMERIC(10, 2),
    timeline TEXT,
    attachments JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

-- Create Reports Table
CREATE TABLE
  reports (
    id TEXT PRIMARY KEY,
    type TEXT,
    reason TEXT,
    details TEXT,
    reporter_id UUID REFERENCES users (id),
    reporter_name TEXT,
    target_id TEXT,
    target_name TEXT,
    target_image TEXT,
    date TIMESTAMPTZ DEFAULT NOW(),
    status TEXT
  );

-- Create Transactions Table
CREATE TABLE
  transactions (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES users (id),
    user_name TEXT,
    amount NUMERIC(10, 2),
    type TEXT,
    status TEXT,
    method TEXT,
    date TIMESTAMPTZ DEFAULT NOW(),
    recipient_id UUID,
    recipient_name TEXT
  );

-- Create Loan Requests Table
CREATE TABLE
  loan_requests (
    id TEXT PRIMARY KEY,
    borrower_id UUID REFERENCES users (id),
    borrower_name TEXT,
    borrower_image TEXT,
    lender_id UUID REFERENCES users (id),
    package_id TEXT,
    package_name TEXT,
    requested_amount NUMERIC(10, 2),
    repayment_period_days INT,
    status TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

-- Create Jobs Table
CREATE TABLE
  jobs (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT,
    location TEXT,
    type TEXT,
    description TEXT,
    skills TEXT[],
    poster_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

-- Function to create a public user profile when a new user signs up in auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role, location)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'name',
    NEW.email,
    NEW.raw_user_meta_data->>'role',
    NEW.raw_user_meta_data->>'location'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function on new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to allow user deletion
CREATE OR REPLACE FUNCTION delete_user(user_id_to_delete UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This will cascade and delete the user from public.users as well
  DELETE FROM auth.users WHERE id = user_id_to_delete;
END;
$$;


-- RLS Policies
-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow users to update their own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to products" ON products FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to insert products" ON products FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow sellers to update their own products" ON products FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Allow sellers to delete their own products" ON products FOR DELETE USING (auth.uid() = seller_id);

-- Orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to view their own orders" ON orders FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Allow users to create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);

-- Requests
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to requests" ON requests FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to create requests" ON requests FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Reports
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to create reports" ON reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
-- Admin access to reports should be handled by using the service_role key on the server.

-- Transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to view their own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id OR auth.uid() = recipient_id);
CREATE POLICY "Allow users to create transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Loan Requests
ALTER TABLE loan_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to view requests they made or received" ON loan_requests FOR SELECT USING (auth.uid() = borrower_id OR auth.uid() = lender_id);
CREATE POLICY "Allow authenticated users to create loan requests" ON loan_requests FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Jobs
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to jobs" ON jobs FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to create jobs" ON jobs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
