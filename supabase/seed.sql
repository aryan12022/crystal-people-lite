-- Crystal People (Lite) — Seed Data (2 Managers + 20 Employees + 3 Months of Check-ins)

insert into public.employees (id, name, role, title, department, manager_id) values
  ('MGR01', 'Priya Sharma', 'manager', 'Engineering & Team Lead', 'Engineering', null),
  ('MGR02', 'Arjun Nair', 'manager', 'Product & Ops Lead', 'Product', null),
  ('EMP01', 'Aarav Mehta', 'employee', 'Frontend Engineer', 'Engineering', 'MGR01'),
  ('EMP02', 'Diya Kapoor', 'employee', 'Backend Engineer', 'Engineering', 'MGR01'),
  ('EMP03', 'Rohan Verma', 'employee', 'Full-Stack Engineer', 'Engineering', 'MGR01'),
  ('EMP04', 'Meera Iyer', 'employee', 'QA Engineer', 'Engineering', 'MGR01'),
  ('EMP05', 'Kabir Sethi', 'employee', 'DevOps Engineer', 'Engineering', 'MGR01'),
  ('EMP06', 'Anaya Joshi', 'employee', 'Product Designer', 'Product', 'MGR02'),
  ('EMP07', 'Vivaan Gupta', 'employee', 'Associate PM', 'Product', 'MGR02'),
  ('EMP08', 'Saanvi Reddy', 'employee', 'Data Analyst', 'Product', 'MGR02'),
  ('EMP09', 'Ishaan Rao', 'employee', 'Backend Engineer', 'Engineering', 'MGR01'),
  ('EMP10', 'Zoya Farooqui', 'employee', 'Frontend Engineer', 'Engineering', 'MGR01'),
  ('EMP11', 'Aditya Kulkarni', 'employee', 'Mobile Engineer', 'Engineering', 'MGR01'),
  ('EMP12', 'Naina Malhotra', 'employee', 'UX Researcher', 'Product', 'MGR02'),
  ('EMP13', 'Devansh Patel', 'employee', 'Support Engineer', 'Operations', 'MGR02'),
  ('EMP14', 'Tara Menon', 'employee', 'Operations Specialist', 'Operations', 'MGR02'),
  ('EMP15', 'Karan Oberoi', 'employee', 'Data Engineer', 'Engineering', 'MGR01'),
  ('EMP16', 'Riya Chatterjee', 'employee', 'Content Strategist', 'Product', 'MGR02'),
  ('EMP17', 'Siddharth Jain', 'employee', 'Platform Engineer', 'Engineering', 'MGR01'),
  ('EMP18', 'Pooja Deshmukh', 'employee', 'People Ops Coordinator', 'Operations', 'MGR02'),
  ('EMP19', 'Nikhil Bansal', 'employee', 'Security Analyst', 'Engineering', 'MGR01'),
  ('EMP20', 'Kavya Pillai', 'employee', 'Customer Success Lead', 'Operations', 'MGR02')
on conflict (id) do nothing;

insert into public.reviews (employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment, created_at) values
  ('EMP01', 'MGR01', '2026-09', 4, 5, 4, 'Delivered the checkout redesign on schedule with clean component tests. Continue pairing with backend peers on API contracts.', '2026-09-28T11:00:00Z'),
  ('EMP01', 'MGR01', '2026-10', 4, 4, 5, 'Stepped up to unblock two junior teammates during sprint crunch. Keep watch on bundle size regressions.', '2026-10-29T11:00:00Z'),
  ('EMP01', 'MGR01', '2026-11', 5, 5, 5, 'Led the accessibility audit and cut dashboard load time by 35%. Role-model collaboration this month.', '2026-11-28T11:00:00Z'),

  ('EMP02', 'MGR01', '2026-09', 4, 3, 4, 'Strong Postgres query optimization, though missed two morning standups without prior notice.', '2026-09-28T11:15:00Z'),
  ('EMP02', 'MGR01', '2026-10', 5, 4, 4, 'Attendance improved noticeably and API latency dropped 40%. Document runbooks for on-call handoffs.', '2026-10-29T11:15:00Z'),
  ('EMP02', 'MGR01', '2026-11', 5, 5, 5, 'Owned the webhook retry pipeline end-to-end with zero production incidents.', '2026-11-28T11:15:00Z'),

  ('EMP03', 'MGR01', '2026-09', 3, 4, 3, 'Solid feature output, but PRs are often large and hard to review. Break work into smaller milestones.', '2026-09-28T11:30:00Z'),
  ('EMP03', 'MGR01', '2026-10', 3, 4, 4, 'Smaller PRs helped review turnaround. Focus on writing edge-case unit tests before requesting review.', '2026-10-29T11:30:00Z'),
  ('EMP03', 'MGR01', '2026-11', 4, 5, 4, 'Great progress on test coverage and faster code review cycles.', '2026-11-28T11:30:00Z'),

  ('EMP06', 'MGR02', '2026-09', 5, 5, 4, 'Crafted intuitive onboarding flows validated with 6 user interviews.', '2026-09-28T12:00:00Z'),
  ('EMP06', 'MGR02', '2026-10', 5, 5, 5, 'Partnered tightly with frontend to ship design tokens on time.', '2026-10-29T12:00:00Z'),
  ('EMP06', 'MGR02', '2026-11', 4, 4, 5, 'Facilitated cross-team design critique effectively; keep specs updated when scope shifts mid-sprint.', '2026-11-28T12:00:00Z'),

  ('EMP07', 'MGR02', '2026-09', 3, 5, 4, 'Reliable presence and strong user empathy; PRDs need clearer acceptance criteria before kickoff.', '2026-09-28T12:15:00Z'),
  ('EMP07', 'MGR02', '2026-10', 4, 5, 4, 'Much crisper specs this sprint; engineering appreciated the edge-case matrix.', '2026-10-29T12:15:00Z'),
  ('EMP07', 'MGR02', '2026-11', 4, 4, 5, 'Great stakeholder alignment on Q4 roadmap.', '2026-11-28T12:15:00Z')
on conflict (employee_id, review_month) do nothing;
