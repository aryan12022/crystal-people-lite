'use client';

export function scoreColor(score: number): string {
  if (score >= 4.5) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (score >= 3.5) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (score >= 2.5) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

export function ScorePill({label, score}: {label: string; score: number}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${scoreColor(score)}`}
    >
      <span>{label}</span>
      <span className="font-semibold">{score}/5</span>
    </div>
  );
}

const RUBRIC = [
  '1 · Needs Immediate Support',
  '2 · Below Expectations',
  '3 · Meets Expectations',
  '4 · Exceeds Expectations',
  '5 · Role Model',
];

export function RatingSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-xs text-slate-500">{RUBRIC[value - 1]}</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map(num => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`rounded-lg border py-2 text-sm font-semibold transition ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
