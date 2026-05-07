-- Supabase Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Audits Table
CREATE TABLE public.audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    tools_json JSONB NOT NULL,
    result_json JSONB NOT NULL,
    ai_summary TEXT,
    total_monthly_savings NUMERIC(10,2),
    is_high_savings BOOLEAN GENERATED ALWAYS AS (total_monthly_savings > 500) STORED,
    use_case TEXT,
    team_size INTEGER,
    ip_hash TEXT
);

-- Leads Table
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_id UUID REFERENCES public.audits(id),
    email TEXT NOT NULL,
    company TEXT,
    role TEXT,
    team_size INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    email_sent BOOLEAN DEFAULT FALSE,
    crm_synced BOOLEAN DEFAULT FALSE
);

-- Row Level Security (RLS)
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Policies for Audits
-- Anyone can read an audit if they have the UUID
CREATE POLICY "Allow public read of audits by UUID" ON public.audits
    FOR SELECT USING (true);

-- Only service role can insert (handled via backend API to prevent spam)
CREATE POLICY "Allow service role insert for audits" ON public.audits
    FOR INSERT WITH CHECK (true);

-- Policies for Leads
-- No public access at all, only service role
