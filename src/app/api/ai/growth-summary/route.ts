import {NextRequest, NextResponse} from 'next/server';
import {callFreeAiJson} from '@/lib/ai';
import {GrowthSummaryResponse, Review} from '@/lib/types';

interface GrowthBody {
  employeeName: string;
  employeeTitle: string;
  reviews: Review[];
}

function buildFallback(body: GrowthBody): GrowthSummaryResponse {
  const reviews = [...body.reviews].sort((a, b) =>
    a.review_month.localeCompare(b.review_month),
  );
  if (reviews.length === 0) {
    return {
      strengths: ['No monthly check-ins recorded yet.'],
      watch_out: 'Waiting for your first manager check-in.',
      next_month_action: 'Align with your manager on 1–2 clear goals for this month.',
      source: 'fallback',
    };
  }

  const avgOut =
    reviews.reduce((s, r) => s + r.output_quality, 0) / reviews.length;
  const avgAtt =
    reviews.reduce((s, r) => s + r.attendance, 0) / reviews.length;
  const avgTeam =
    reviews.reduce((s, r) => s + r.teamwork, 0) / reviews.length;

  const dims = [
    {label: 'Output Quality', val: avgOut},
    {label: 'Attendance', val: avgAtt},
    {label: 'Teamwork', val: avgTeam},
  ].sort((a, b) => b.val - a.val);

  const latest = reviews[reviews.length - 1];
  const latestAvg = (
    (latest.output_quality + latest.attendance + latest.teamwork) /
    3
  ).toFixed(1);

  return {
    strengths: [
      `Strongest dimension: ${dims[0].label} (avg ${dims[0].val.toFixed(1)}/5 across ${reviews.length} check-in${reviews.length > 1 ? 's' : ''}).`,
      `Latest overall check-in (${latest.review_month}) averaged ${latestAvg}/5.`,
    ],
    watch_out: `Lowest average dimension is ${dims[2].label} (${dims[2].val.toFixed(1)}/5).`,
    next_month_action: `Focus on raising ${dims[2].label} by 1 point in your next check-in and review manager notes from ${latest.review_month}.`,
    source: 'fallback',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GrowthBody;
    if (!body.employeeName || !Array.isArray(body.reviews)) {
      return NextResponse.json(
        {error: 'Missing employeeName or reviews.'},
        {status: 400},
      );
    }

    if (body.reviews.length === 0) {
      return NextResponse.json(buildFallback(body));
    }

    const systemPrompt =
      'You are a career coach inside Crystal People (Lite). ' +
      'Summarize the employee\'s monthly check-in history strictly from the provided scores and manager comments. ' +
      'Do not invent facts. Return ONLY valid JSON with keys: ' +
      '"strengths" (array of 2 concise strings), ' +
      '"watch_out" (1 concise string highlighting the main pattern or lowest dimension), ' +
      '"next_month_action" (1 concrete, actionable step for next month).';

    const userPrompt = JSON.stringify({
      employee: `${body.employeeName} (${body.employeeTitle})`,
      reviews: body.reviews.map(r => ({
        month: r.review_month,
        output_quality: r.output_quality,
        attendance: r.attendance,
        teamwork: r.teamwork,
        comment: r.comment,
      })),
    });

    const aiResult = await callFreeAiJson<Omit<GrowthSummaryResponse, 'source'>>(
      systemPrompt,
      userPrompt,
    );

    if (aiResult) {
      return NextResponse.json({
        strengths: Array.isArray(aiResult.data.strengths)
          ? aiResult.data.strengths.slice(0, 3)
          : [],
        watch_out: aiResult.data.watch_out,
        next_month_action: aiResult.data.next_month_action,
        source: 'ai',
      } satisfies GrowthSummaryResponse);
    }

    return NextResponse.json(buildFallback(body));
  } catch {
    return NextResponse.json(
      {error: 'Failed to generate growth summary.'},
      {status: 500},
    );
  }
}
