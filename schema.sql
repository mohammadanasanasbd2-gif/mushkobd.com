-- Reference schema for a future move from data/db.json to PostgreSQL (or MySQL with small changes).
-- The running app uses data/db.json today (see server/store.js). This file is NOT executed automatically.
CREATE TABLE categories (id TEXT PRIMARY KEY, name_en TEXT NOT NULL, name_bn TEXT);
CREATE TABLE products (
  id TEXT PRIMARY KEY, category_id TEXT REFERENCES categories(id), name_en TEXT NOT NULL, name_bn TEXT,
  price NUMERIC(10,2) NOT NULL, price_is_sample BOOLEAN DEFAULT TRUE, weight TEXT, images JSONB DEFAULT '[]',
  description_en TEXT, description_bn TEXT, stock INTEGER DEFAULT 0, active BOOLEAN DEFAULT TRUE, featured BOOLEAN DEFAULT FALSE,
  brand TEXT DEFAULT 'Mushko BD', sku TEXT UNIQUE);
CREATE TABLE customers (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, phone TEXT, password_hash TEXT NOT NULL, addresses JSONB DEFAULT '[]', created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE orders (
  id TEXT PRIMARY KEY, customer_id TEXT REFERENCES customers(id), created_at TIMESTAMPTZ DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_status TEXT DEFAULT 'unpaid', customer_name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, address TEXT NOT NULL, district TEXT, area TEXT, notes TEXT,
  subtotal NUMERIC(10,2) NOT NULL, delivery NUMERIC(10,2), total NUMERIC(10,2) NOT NULL);
CREATE TABLE order_items (order_id TEXT REFERENCES orders(id), product_id TEXT, name_en TEXT, name_bn TEXT, unit_price NUMERIC(10,2), qty INTEGER, total NUMERIC(10,2));
CREATE TABLE reviews (id TEXT PRIMARY KEY, customer_name TEXT, rating SMALLINT CHECK (rating BETWEEN 1 AND 5), text TEXT, product_id TEXT, review_date DATE, verified BOOLEAN DEFAULT FALSE, status TEXT DEFAULT 'pending');
CREATE TABLE learning_plans (id TEXT PRIMARY KEY, level SMALLINT, name_en TEXT, name_bn TEXT, price NUMERIC(10,2), price_label_en TEXT, price_label_bn TEXT, features JSONB);
CREATE TABLE courses (id TEXT PRIMARY KEY, name_en TEXT, name_bn TEXT, description JSONB, thumbnail TEXT, category TEXT, level TEXT, plan_access TEXT REFERENCES learning_plans(id), lessons JSONB DEFAULT '[]', status TEXT DEFAULT 'draft');
