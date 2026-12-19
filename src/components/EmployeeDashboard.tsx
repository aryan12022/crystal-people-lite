'use client';

import {useEffect, useMemo, useState} from 'react';
import {Calendar, Sparkles, TrendingUp} from 'lucide-react';
import {Employee, GrowthSummaryResponse, Review} from '@/lib/types';
import {ScorePill, scoreColor} from './ScoreBadge';

export function EmployeeDashboard({
  employee,
  reviews,
}: {
  employee: Employee;
  reviews: Review[];
}) {
  const myReviews = useMemo(
    () =>
      reviews
        .filter(r => r.employee_id === employee.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, employee.id],
  );

  const [growth, setGrowth] = useState<GrowthSummaryResponse | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const overallAvg = useMemo(() => {
    if (myReviews.length === 0) return '—';
    const sum = myReviews.reduce(
      (acc, r) => acc + (r.output_quality + r.attendance + r.teamwork) / 3,
      0,
    );
    return (sum / myReviews.length).toFixed(1);
  }, [myReviews]);

  const loadGrowthSummary = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/growth-summary', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          employeeName: employee.name,
          employeeTitle: employee.title,
          reviews: myReviews,
        }),
      });
      if (res.ok) {
        setGrowth((await res.json()) as GrowthSummaryResponse);
      }
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    loadGrowthSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee.id, myReviews.length]);

  const chronological = [...myReviews].reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            My Performance Timeline
          </h2>
          <p className="text-sm text-slate-500">
            {employee.name} · {employee.title} · {employee.department}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">
              Check-ins
            </div>
            <div className="text-lg font-bold text-slate-900">
              {myReviews.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">
              Overall Avg
            </div>
            <div className="text-lg font-bold text-indigo-600">
              {overallAvg}
            </div>
          </div>
        </div>
      </div>

      {/* AI Growth Trajectory */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 to-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-800">
            <Sparkles className="h-4 w-4" />
            <h3 className="text-sm font-semibold">
              AI Growth Trajectory
              {growth && (
                <span className="ml-2 text-xs font-normal text-indigo-600">
                  ({growth.source === 'ai' ? 'Live AI' : 'Trend Summary'})
                </span>
              )}
            </h3>
          </div>
          <button
            onClick={loadGrowthSummary}
            disabled={loadingAi}
            className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
          >
            {loadingAi ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {growth ? (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="mb-1 text-xs font-semibold text-emerald-700">
                Strengths
              </div>
              <ul className="space-y-1 text-xs text-slate-700">
                {growth.strengths.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="mb-1 text-xs font-semibold text-amber-700">
                Watch-out
              </div>
              <p className="text-xs text-slate-700">{growth.watch_out}</p>
            </div>
            <div className="rounded-xl bg-white p-3.5 shadow-xs">
              <div className="mb-1 text-xs font-semibold text-indigo-700">
                Next Month Action
              </div>
              <p className="text-xs text-slate-700">
                {growth.next_month_action}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Analyzing check-in history...</p>
        )}
      </div>

      {/* Monthly Score Trend Bars */}
      {chronological.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <TrendingUp className="h-4 w-4 text-indigo-600" />
            Monthly Dimension Trend
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {chronological.map(rev => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"
              >
                <div className="mb-2 text-xs font-semibold text-slate-700">
                  {rev.review_month}
                </div>
                {[
                  {label: 'Output', val: rev.output_quality, color: 'bg-indigo-500'},
                  {label: 'Attend.', val: rev.attendance, color: 'bg-emerald-500'},
                  {label: 'Teamwork', val: rev.teamwork, color: 'bg-sky-500'},
                ].map(bar => (
                  <div key={bar.label} className="mb-1.5 last:mb-0">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>{bar.label}</span>
                      <span className="font-semibold">{bar.val}/5</span>
                    </div>
                    <div className="mt-0.5 h-1.5 w-full rounded-full bg-slate-200">
                      <div
                        className={`h-1.5 rounded-full ${bar.color}`}
                        style={{width: `${(bar.val / 5) * 100}%`}}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-4">
        {myReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No monthly check-ins recorded yet. Once your manager submits a
            review, it will appear on this timeline.
          </div>
        ) : (
          myReviews.map(rev => {
            const avg = (
              (rev.output_quality + rev.attendance + rev.teamwork) /
              3
            ).toFixed(1);
            return (
              <div
                key={rev.id}
                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    <span className="text-base font-bold text-slate-900">
                      {rev.review_month}
                    </span>
                    <span className="text-xs text-slate-400">
                      · Logged {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-bold ${scoreColor(Number(avg))}`}
                  >
                    Avg {avg}/5
                  </span>
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                  <ScorePill label="Output Quality" score={rev.output_quality} />
                  <ScorePill label="Attendance" score={rev.attendance} />
                  <ScorePill label="Teamwork" score={rev.teamwork} />
                </div>

                <p className="text-sm leading-relaxed text-slate-700">
                  {rev.comment}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
