'use client';

import {useEffect, useState} from 'react';
import {Database, LogOut, Users} from 'lucide-react';
import {EmployeeDashboard} from '@/components/EmployeeDashboard';
import {LoginView} from '@/components/LoginView';
import {ManagerDashboard} from '@/components/ManagerDashboard';
import {
  fetchEmployees,
  fetchReviews,
  isSupabaseConfigured,
  upsertReview,
  UpsertReviewInput,
} from '@/lib/supabase';
import {Employee, Review} from '@/lib/types';

const SESSION_KEY = 'crystal_people_current_user_id';

export default function HomePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [emps, revs] = await Promise.all([
          fetchEmployees(),
          fetchReviews(),
        ]);
        setEmployees(emps);
        setReviews(revs);
        const savedId = window.localStorage.getItem(SESSION_KEY);
        if (savedId) {
          const found = emps.find(e => e.id === savedId);
          if (found) setCurrentUser(found);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load Crystal People.',
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSelectUser = (user: Employee) => {
    setCurrentUser(user);
    window.localStorage.setItem(SESSION_KEY, user.id);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    window.localStorage.removeItem(SESSION_KEY);
  };

  const handleSaveReview = async (input: UpsertReviewInput) => {
    const saved = await upsertReview(input);
    setReviews(prev => {
      const idx = prev.findIndex(
        r =>
          r.employee_id === saved.employee_id &&
          r.review_month === saved.review_month,
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Users className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight text-slate-900">
              Crystal People <span className="text-indigo-600">Lite</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                isSupabaseConfigured
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {isSupabaseConfigured ? 'Supabase Connected' : 'Local Demo Mode'}
            </span>

            {currentUser && (
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Switch User ({currentUser.name})
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-500">
            Loading Crystal People...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : !currentUser ? (
          <LoginView employees={employees} onSelectUser={handleSelectUser} />
        ) : currentUser.role === 'manager' ? (
          <ManagerDashboard
            manager={currentUser}
            employees={employees}
            reviews={reviews}
            onSaveReview={handleSaveReview}
          />
        ) : (
          <EmployeeDashboard employee={currentUser} reviews={reviews} />
        )}
      </main>
    </div>
  );
}
