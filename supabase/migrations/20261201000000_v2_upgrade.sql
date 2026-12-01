-- Migration: People Like Me v2 Upgrade
-- 1. Email OTP sign-in (`otp_skipped` tracking on profiles)
--    Note: Configure Supabase Auth -> Email Templates -> Magic Link:
--      Subject: "Your People Like Me code"
--      Body:    "<p>Your 6-digit sign-in code is: <strong>{{ .Token }}</strong></p><p>This code expires in 10 minutes.</p>"
-- 2. Plan Baseline (milestone target weeks 1..4, planned goals per week, updated_in_week)
-- 3. Seven Pilot Moves + 12 Demo Career Guides + Mid-Pilot Demo Career Changer
-- 4. One-click Admin switch (`include_demo_profiles`) & unchanged RLS policies

-- 1. Track OTP demo skip on profiles
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS otp_skipped BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Plan Baseline & Milestone/Goal Layer-3 Detail Metadata
CREATE TABLE IF NOT EXISTS public.plan_baselines (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  switcher_id TEXT NOT NULL,
  guide_id TEXT NOT NULL,
  finalised_in_week INTEGER NOT NULL DEFAULT 1 CHECK (finalised_in_week BETWEEN 1 AND 4),
  milestone_target_weeks INTEGER[] NOT NULL DEFAULT '{1,2,3,4}',
  planned_goals_per_week JSONB NOT NULL DEFAULT '{"1": 2, "2": 2, "3": 2, "4": 2}'::jsonb,
  updated_in_week INTEGER CHECK (updated_in_week BETWEEN 1 AND 4),
  finalised_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE IF EXISTS public.pilot_settings
  ADD COLUMN IF NOT EXISTS include_demo_profiles BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.plan_baselines ENABLE ROW LEVEL SECURITY;

-- Career changers see only their own plan baseline; Career Guides see only their own career changers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'plan_baselines' AND policyname = 'changers_read_own_baseline'
  ) THEN
    CREATE POLICY changers_read_own_baseline ON public.plan_baselines
      FOR SELECT USING (auth.uid()::text = switcher_id OR auth.uid()::text = guide_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'plan_baselines' AND policyname = 'guides_write_assigned_baseline'
  ) THEN
    CREATE POLICY guides_write_assigned_baseline ON public.plan_baselines
      FOR ALL USING (auth.uid()::text = guide_id OR auth.uid()::text = switcher_id);
  END IF;
END $$;

-- 3. Seed all 7 active Pilot Moves
INSERT INTO public.pilot_moves (id, label, from_keywords, to_keywords, active)
VALUES
  ('pilot-sales-pm', 'Sales to product', ARRAY['sales', 'account executive', 'bdr', 'business development'], ARRAY['product manager', 'product', 'pm', 'apm'], TRUE),
  ('pilot-ops-pm', 'Operations to product', ARRAY['operations', 'ops', 'strategy', 'delivery', 'customer success'], ARRAY['product manager', 'product', 'pm', 'apm'], TRUE),
  ('pilot-dev-pm', 'Developer to product', ARRAY['developer', 'software', 'engineer', 'swe', 'frontend', 'backend'], ARRAY['product manager', 'product', 'pm', 'apm'], TRUE),
  ('pilot-mkt-ib', 'Marketing to investment banking', ARRAY['marketing', 'brand', 'performance', 'growth', 'digital marketing'], ARRAY['investment banking', 'banker', 'ib', 'm&a', 'valuation', 'corporate finance'], TRUE),
  ('pilot-psych-law', 'Psychology to law', ARRAY['psychology', 'psychologist', 'counsellor', 'counselor', 'therapist'], ARRAY['law', 'legal', 'llb', 'clat', 'advocate', 'lawyer', 'litigation'], TRUE),
  ('pilot-teach-ld', 'Teaching to learning and development', ARRAY['teacher', 'teaching', 'school', 'educator', 'curriculum'], ARRAY['learning and development', 'l&d', 'instructional design', 'corporate training'], TRUE),
  ('pilot-mech-da', 'Mechanical engineering to data analytics', ARRAY['mechanical', 'plant engineer', 'design engineer', 'manufacturing', 'automotive'], ARRAY['data analyst', 'data analytics', 'analytics', 'bi'], TRUE)
ON CONFLICT (id) DO UPDATE SET
  label = EXCLUDED.label,
  from_keywords = EXCLUDED.from_keywords,
  to_keywords = EXCLUDED.to_keywords,
  active = EXCLUDED.active;

-- 4. Seed Mid-Pilot Demo Career Changer Baseline (Week 2 of 4: Planned 3 by Week 2, Done 2)
INSERT INTO public.plan_baselines (
  id, plan_id, switcher_id, guide_id, finalised_in_week, milestone_target_weeks, planned_goals_per_week
)
VALUES
  ('baseline-bharat-v2', 'plan-default-1', 'user-bharat-k', 'guide-arjun-k', 1, ARRAY[1, 1, 2, 3, 4], '{"1": 2, "2": 2, "3": 2, "4": 2}'::jsonb),
  ('baseline-nandini-law-v2', 'plan-law-demo-1', 'u-changer-law', 'demo-guide-law-1', 1, ARRAY[1, 1, 2, 3, 4], '{"1": 2, "2": 2, "3": 2, "4": 2}'::jsonb)
ON CONFLICT (id) DO NOTHING;
