'use client';

import {useState} from 'react';
import {ShieldCheck, UserCheck, Users} from 'lucide-react';
import {Employee} from '@/lib/types';

export function LoginView({
  employees,
  onSelectUser,
}: {
  employees: Employee[];
  onSelectUser: (user: Employee) => void;
}) {
  const [search, setSearch] = useState('');
  const managers = employees.filter(e => e.role === 'manager');
  const teamMembers = employees.filter(
    e =>
      e.role === 'employee' &&
      (e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.department.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
          <Users className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Crystal People <span className="text-indigo-600">Lite</span>
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Monthly performance check-ins for Crystal Group. Pick a role to sign
          in.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-indigo-700">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-base font-semibold">Sign in as Manager</h2>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Score direct reports (1–5) across Output Quality, Attendance, and
            Teamwork, and refine feedback with AI.
          </p>
          <div className="space-y-3">
            {managers.map(mgr => (
              <button
                key={mgr.id}
                onClick={() => onSelectUser(mgr)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40"
              >
                <div>
                  <div className="font-semibold text-slate-900">{mgr.name}</div>
                  <div className="text-xs text-slate-500">
                    {mgr.title} · {mgr.department}
                  </div>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  Manager
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-emerald-700">
            <UserCheck className="h-5 w-5" />
            <h2 className="text-base font-semibold">Sign in as Employee</h2>
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search 20 employees by name or department..."
            className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {teamMembers.map(emp => (
              <button
                key={emp.id}
                onClick={() => onSelectUser(emp)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {emp.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {emp.title} · {emp.department}
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {emp.id}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
