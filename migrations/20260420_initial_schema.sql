-- Initial schema for Maison Studio API
-- Creates complete users and sessions tables with all required fields

-- Create users table with all fields
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password TEXT NOT NULL,
  phone_number TEXT,
  role TEXT NOT NULL DEFAULT 'designer',
  brand_name TEXT,
  profile_image TEXT,
  portfolios JSONB DEFAULT '[]'::jsonb,
  social_media_links JSONB DEFAULT '[]'::jsonb,
  professional_background TEXT,
  height TEXT,
  measurements TEXT,
  profession TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_portfolios ON users USING GIN (portfolios);
CREATE INDEX IF NOT EXISTS idx_users_social_media_links ON users USING GIN (social_media_links);
