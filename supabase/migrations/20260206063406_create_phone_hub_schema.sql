/*
  # Smart Phone Hub Database Schema

  ## Overview
  Complete database schema for mobile shop management system with sales, purchases, stock, and service tracking.

  ## New Tables Created

  ### 1. `profiles`
  - `id` (uuid, references auth.users)
  - `email` (text)
  - `shop_name` (text)
  - `created_at` (timestamptz)
  
  ### 2. `stock`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `phone_model` (text)
  - `quantity` (integer, default 0)
  - `reorder_level` (integer, default 5)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `sales`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `customer_name` (text)
  - `phone_model` (text)
  - `imei` (text)
  - `price` (numeric)
  - `payment_mode` (text)
  - `sale_date` (date)
  - `created_at` (timestamptz)

  ### 4. `purchases`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `supplier_name` (text)
  - `phone_model` (text)
  - `quantity` (integer)
  - `cost_price` (numeric)
  - `purchase_date` (date)
  - `created_at` (timestamptz)

  ### 5. `services`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `customer_name` (text)
  - `phone_model` (text)
  - `problem` (text)
  - `charge` (numeric)
  - `status` (text, 'Pending' or 'Completed')
  - `service_date` (date)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Policies for SELECT, INSERT, UPDATE, DELETE operations
  
  ## Important Notes
  1. All tables are user-isolated using RLS
  2. Stock auto-updates are handled by application logic
  3. Date-based filtering allows daily/monthly/yearly reports
  4. Low stock alerts based on reorder_level threshold
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  shop_name text DEFAULT 'My Phone Shop',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create stock table
CREATE TABLE IF NOT EXISTS stock (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  phone_model text NOT NULL,
  quantity integer DEFAULT 0,
  reorder_level integer DEFAULT 5,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, phone_model)
);

ALTER TABLE stock ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own stock"
  ON stock FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own stock"
  ON stock FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own stock"
  ON stock FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own stock"
  ON stock FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  phone_model text NOT NULL,
  imei text NOT NULL,
  price numeric NOT NULL,
  payment_mode text NOT NULL,
  sale_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sales"
  ON sales FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sales"
  ON sales FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sales"
  ON sales FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sales"
  ON sales FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create purchases table
CREATE TABLE IF NOT EXISTS purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  supplier_name text NOT NULL,
  phone_model text NOT NULL,
  quantity integer NOT NULL,
  cost_price numeric NOT NULL,
  purchase_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own purchases"
  ON purchases FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own purchases"
  ON purchases FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own purchases"
  ON purchases FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own purchases"
  ON purchases FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  phone_model text NOT NULL,
  problem text NOT NULL,
  charge numeric NOT NULL,
  status text DEFAULT 'Pending',
  service_date date NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own services"
  ON services FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own services"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own services"
  ON services FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own services"
  ON services FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sales_user_date ON sales(user_id, sale_date DESC);
CREATE INDEX IF NOT EXISTS idx_purchases_user_date ON purchases(user_id, purchase_date DESC);
CREATE INDEX IF NOT EXISTS idx_services_user_date ON services(user_id, service_date DESC);
CREATE INDEX IF NOT EXISTS idx_services_status ON services(user_id, status);
CREATE INDEX IF NOT EXISTS idx_stock_user ON stock(user_id);