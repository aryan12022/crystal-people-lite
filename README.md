# Crystal People (Lite)

Monthly performance check-in tool for a 20-employee team, built with **Next.js (App Router, TypeScript, Tailwind)**, **Supabase (Postgres)**, and a **free AI API** (Gemini / Groq).

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Set up Supabase:**
   - Create a free project at [supabase.com](https://supabase.com).
   - Run `supabase/schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor (seeds 2 managers, 20 employees, and 3 months of sample check-ins).
3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   GEMINI_API_KEY=your-free-gemini-key   # or GROQ_API_KEY
   ```
4. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). *(If Supabase keys are omitted, the app runs in Local Demo Mode with `localStorage` so you can still preview every flow.)*

## Features

- **Simple Login:** 1-click switcher between 2 Managers and all 20 Employees.
- **Manager Dashboard:** Team roster with pending/reviewed status for any month, 1–5 scoring across **Output Quality**, **Attendance**, and **Teamwork**, written feedback, and Supabase persistence (`upsert` per `(employee_id, review_month)`).
- **Employee Dashboard:** Chronological check-in timeline, multi-month dimension trend bars, and AI Growth Trajectory.
- **Server-Side AI Coach (`/api/ai/refine-feedback` & `/api/ai/growth-summary`):** Keeps API keys off the client, checks score-to-comment alignment, rewrites rough manager notes into actionable feedback, and summarizes multi-month employee growth.

See [TECH_DOC.md](./TECH_DOC.md) for the one-page technical document and AI design rationale.
