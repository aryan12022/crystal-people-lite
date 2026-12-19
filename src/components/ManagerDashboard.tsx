'use client';

import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
} from 'lucide-react';
import {Employee, RefinedFeedbackResponse, Review} from '@/lib/types';
import {RatingSelector, scoreColor} from './ScoreBadge';

export function ManagerDashboard({
  manager,
  employees,
  reviews,
  onSaveReview,
}: {
  manager: Employee;
  employees: Employee[];
  reviews: Review[];
  onSaveReview: (input: {
    employee_id: string;
    manager_id: string;
    review_month: string;
    output_quality: number;
    attendance: number;
    teamwork: number;
    comment: string;
  }) => Promise<void>;
}) {
  const directReports = useMemo(
    () =>
      employees.filter(
        e => e.role === 'employee' && e.manager_id === manager.id,
      ),
    [employees, manager.id],
  );

  const [reviewMonth, setReviewMonth] = useState('2026-12');
  const [selectedEmpId, setSelectedEmpId] = useState(
    directReports[0]?.id ?? '',
  );
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all');

  const selectedEmployee =
    directReports.find(e => e.id === selectedEmpId) ?? directReports[0];

  const existingForMonth = useMemo(
    () =>
      reviews.find(
        r =>
          r.employee_id === selectedEmployee?.id &&
          r.review_month === reviewMonth,
      ),
    [reviews, selectedEmployee, reviewMonth],
  );

  const [outputQuality, setOutputQuality] = useState(
    existingForMonth?.output_quality ?? 4,
  );
  const [attendance, setAttendance] = useState(
    existingForMonth?.attendance ?? 4,
  );
  const [teamwork, setTeamwork] = useState(existingForMonth?.teamwork ?? 4);
  const [comment, setComment] = useState(existingForMonth?.comment ?? '');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<RefinedFeedbackResponse | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const selectEmployee = (emp: Employee) => {
    setSelectedEmpId(emp.id);
    setAiResult(null);
    setSavedMsg(null);
    const rev = reviews.find(
      r => r.employee_id === emp.id && r.review_month === reviewMonth,
    );
    setOutputQuality(rev?.output_quality ?? 4);
    setAttendance(rev?.attendance ?? 4);
    setTeamwork(rev?.teamwork ?? 4);
    setComment(rev?.comment ?? '');
  };

  const monthReviews = useMemo(
    () =>
      reviews.filter(
        r =>
          r.review_month === reviewMonth &&
          directReports.some(d => d.id === r.employee_id),
      ),
    [reviews, reviewMonth, directReports],
  );

  const reviewedIds = new Set(monthReviews.map(r => r.employee_id));
  const filteredReports = directReports.filter(emp => {
    if (filter === 'reviewed') return reviewedIds.has(emp.id);
    if (filter === 'pending') return !reviewedIds.has(emp.id);
    return true;
  });

  const handleRefineWithAi = async () => {
    if (!selectedEmployee) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const prev = reviews
        .filter(
          r =>
            r.employee_id === selectedEmployee.id &&
            r.review_month < reviewMonth,
        )
        .sort((a, b) => b.review_month.localeCompare(a.review_month))[0];

      const res = await fetch('/api/ai/refine-feedback', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          employeeName: selectedEmployee.name,
          employeeTitle: selectedEmployee.title,
          reviewMonth,
          outputQuality,
          attendance,
          teamwork,
          draftComment: comment,
          previousSummary: prev
            ? `${prev.review_month}: Output ${prev.output_quality}, Attendance ${prev.attendance}, Teamwork ${prev.teamwork} — "${prev.comment}"`
            : undefined,
        }),
      });
      if (res.ok) {
        setAiResult((await res.json()) as RefinedFeedbackResponse);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !comment.trim()) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      await onSaveReview({
        employee_id: selectedEmployee.id,
        manager_id: manager.id,
        review_month: reviewMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment: comment.trim(),
      });
      setSavedMsg(`Saved ${reviewMonth} check-in for ${selectedEmployee.name}.`);
    } finally {
      setSaving(false);
    }
  };

  const teamAvg =
    monthReviews.length > 0
      ? (
          monthReviews.reduce(
            (sum, r) =>
              sum + (r.output_quality + r.attendance + r.teamwork) / 3,
            0,
          ) / monthReviews.length
        ).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Manager Check-ins
          </h2>
          <p className="text-sm text-slate-500">
            Managing {directReports.length} direct reports · {manager.department}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600">Month</label>
          <input
            type="month"
            value={reviewMonth}
            onChange={e => {
              setReviewMonth(e.target.value);
              setAiResult(null);
              setSavedMsg(null);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Direct Reports</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {directReports.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Reviewed ({reviewMonth})</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {reviewedIds.size}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Pending</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">
            {directReports.length - reviewedIds.size}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Team Avg Score</div>
          <div className="mt-1 text-2xl font-bold text-indigo-600">
            {teamAvg}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Team Roster */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">Team Roster</h3>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5 text-xs">
              {(['all', 'pending', 'reviewed'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`rounded-md px-2 py-1 capitalize transition ${
                    filter === tab
                      ? 'bg-white font-semibold text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
            {filteredReports.map(emp => {
              const rev = monthReviews.find(r => r.employee_id === emp.id);
              const isSelected = selectedEmployee?.id === emp.id;
              const avg = rev
                ? (
                    (rev.output_quality + rev.attendance + rev.teamwork) /
                    3
                  ).toFixed(1)
                : null;

              return (
                <button
                  key={emp.id}
                  onClick={() => selectEmployee(emp)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/60'
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {emp.name}
                    </div>
                    <div className="text-xs text-slate-500">{emp.title}</div>
                  </div>
                  {rev && avg ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${scoreColor(Number(avg))}`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {avg}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                      <Clock className="h-3 w-3" />
                      Pending
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Review Form + AI Coach */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          {selectedEmployee ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedEmployee.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedEmployee.title} · {selectedEmployee.department} ·
                    Check-in for <span className="font-semibold">{reviewMonth}</span>
                  </p>
                </div>
                {existingForMonth && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Editing existing review
                  </span>
                )}
              </div>

              <RatingSelector
                label="Output Quality"
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <RatingSelector
                label="Attendance"
                value={attendance}
                onChange={setAttendance}
              />
              <RatingSelector
                label="Teamwork"
                value={teamwork}
                onChange={setTeamwork}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Manager Feedback
                  </label>
                  <button
                    type="button"
                    onClick={handleRefineWithAi}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {aiLoading ? 'Checking...' : 'Refine with AI'}
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Write specific observations from this month (or jot quick bullets and click 'Refine with AI')..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              {aiResult && (
                <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Feedback Coach ({aiResult.source === 'ai' ? 'Live AI' : 'Local Heuristic'})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setComment(
                          `${aiResult.improved_comment} ${aiResult.next_month_focus}`,
                        )
                      }
                      className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Use Suggestion
                    </button>
                  </div>

                  {aiResult.alignment_warning && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{aiResult.alignment_warning}</span>
                    </div>
                  )}

                  <p className="text-slate-700">{aiResult.improved_comment}</p>
                  <p className="text-xs font-medium text-indigo-900">
                    Next month focus: {aiResult.next_month_focus}
                  </p>
                </div>
              )}

              {savedMsg && (
                <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {savedMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={saving || !comment.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {saving
                  ? 'Saving to Supabase...'
                  : existingForMonth
                    ? 'Update Monthly Review'
                    : 'Submit Monthly Review'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-slate-500">No direct reports found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
