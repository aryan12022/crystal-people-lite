# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture & Data Model
- **Frontend & API:** Next.js 16 (App Router, TypeScript, Tailwind CSS) deployed as a single full-stack app. All AI calls execute inside Next.js Route Handlers (`/api/ai/refine-feedback`, `/api/ai/growth-summary`) so API keys are never exposed to the browser.
- **Database (Supabase Postgres):**
  - `employees`: 20 employees (`EMP01`–`EMP20`) mapped to 2 managers (`MGR01`, `MGR02`).
  - `reviews`: One row per monthly check-in (`id`, `employee_id`, `manager_id`, `review_month`, `output_quality`, `attendance`, `teamwork`, `comment`, `created_at`) with a unique constraint on `(employee_id, review_month)` so re-submitting updates cleanly rather than duplicating.
- **Auth Trade-off:** Per the brief, a lightweight `localStorage` role/user switcher replaces full OAuth/JWT so reviewers can test both roles immediately. Row-Level Security (RLS) policies are enabled on both tables; in production, these policies would be tightened to `auth.uid()` claims.

## 2. Why We Used AI This Way (Short Note)
Most performance review tools slap on a generic chatbot that adds no real value. Instead, we targeted the **two concrete failure modes** of monthly check-ins:
1. **Manager-side — Score-Alignment & Specificity Coach (`/api/ai/refine-feedback`):** Managers under time pressure write 5-word notes (*"good work, late sometimes"*) or give a `2/5` score without explaining why. Our AI coach inspects the 3 scores alongside the draft comment and previous month's context, flags any unaddressed low score (`<= 2`) or vague phrasing, and proposes a balanced, actionable rewrite with a next-month goal. The manager stays in control (*"Use Suggestion"*).
2. **Employee-side — Grounded Growth Trajectory (`/api/ai/growth-summary`):** Raw monthly scores don't tell an employee what to prioritize next. The AI synthesizes their chronological review history into **Strengths**, **Watch-out**, and **1 Action for Next Month**, strictly grounded in their saved Supabase rows.

## 3. What I Would Improve With More Time
- Replace the demo user switcher with **Supabase Auth** + strict `auth.uid()` RLS policies (`manager_id = auth.uid()` or `employee_id = auth.uid()`).
- Add **manager-to-employee acknowledgement** (employees can mark a check-in as read or add a reflection note) and **automated monthly Slack/email reminders** for pending reviews.
- Add **audit logging** and **automated Playwright + Vitest tests** around score validation, RLS rules, and AI prompt-injection safety.
