import {NextRequest, NextResponse} from 'next/server';
import {callFreeAiJson} from '@/lib/ai';
import {RefinedFeedbackResponse} from '@/lib/types';

interface RefineBody {
  employeeName: string;
  employeeTitle: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  draftComment: string;
  previousSummary?: string;
}

function buildFallback(body: RefineBody): RefinedFeedbackResponse {
  const lowDims: string[] = [];
  if (body.outputQuality <= 2) lowDims.push(`Output Quality (${body.outputQuality}/5)`);
  if (body.attendance <= 2) lowDims.push(`Attendance (${body.attendance}/5)`);
  if (body.teamwork <= 2) lowDims.push(`Teamwork (${body.teamwork}/5)`);

  const draft = body.draftComment.trim();
  const draftLower = draft.toLowerCase();

  let alignment_warning: string | null = null;
  if (lowDims.length > 0) {
    const mentionsLow =
      (body.outputQuality <= 2 && /output|quality|code|deliver|work/.test(draftLower)) ||
      (body.attendance <= 2 && /attend|punctual|standup|presen|leave/.test(draftLower)) ||
      (body.teamwork <= 2 && /team|collab|communicat|review|help/.test(draftLower));
    if (!mentionsLow) {
      alignment_warning = `Low score in ${lowDims.join(', ')} is not clearly explained in your comment.`;
    }
  } else if (draft.length < 25) {
    alignment_warning =
      'Draft is very brief—adding one specific example makes the check-in much more actionable.';
  }

  const avg = (
    (body.outputQuality + body.attendance + body.teamwork) /
    3
  ).toFixed(1);

  const improved_comment = draft
    ? `${draft.replace(/\.$/, '')}. Overall check-in average is ${avg}/5 (Output ${body.outputQuality}, Attendance ${body.attendance}, Teamwork ${body.teamwork}).`
    : `Solid monthly check-in (${avg}/5). Output Quality ${body.outputQuality}/5, Attendance ${body.attendance}/5, Teamwork ${body.teamwork}/5.`;

  const lowestScore = Math.min(body.outputQuality, body.attendance, body.teamwork);
  const focusDim =
    lowestScore === body.attendance
      ? 'consistent standup and core-hours attendance'
      : lowestScore === body.teamwork
        ? 'proactive cross-team communication and code reviews'
        : 'delivering scoped milestones with thorough self-testing';

  return {
    alignment_warning,
    improved_comment,
    next_month_focus: `For next month, prioritize ${focusDim} and review progress at mid-month.`,
    source: 'fallback',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RefineBody;
    if (
      !body.employeeName ||
      typeof body.outputQuality !== 'number' ||
      typeof body.attendance !== 'number' ||
      typeof body.teamwork !== 'number'
    ) {
      return NextResponse.json(
        {error: 'Missing required review fields.'},
        {status: 400},
      );
    }

    const systemPrompt =
      'You are an experienced engineering/people manager coach at Crystal Group. ' +
      'Help a manager turn rough monthly check-in notes into clear, fair, actionable feedback. ' +
      'Return ONLY valid JSON with keys: ' +
      '"alignment_warning" (string or null — flag if any score <=2 is unaddressed or if text contradicts scores or is too vague), ' +
      '"improved_comment" (string — 2-3 concise, constructive sentences keeping the manager\'s intent), ' +
      '"next_month_focus" (string — 1 concrete goal for next month).';

    const userPrompt = JSON.stringify({
      employee: `${body.employeeName} (${body.employeeTitle})`,
      month: body.reviewMonth,
      scores: {
        output_quality: body.outputQuality,
        attendance: body.attendance,
        teamwork: body.teamwork,
      },
      draft_comment: body.draftComment,
      previous_context: body.previousSummary ?? 'None',
    });

    const aiResult = await callFreeAiJson<Omit<RefinedFeedbackResponse, 'source'>>(
      systemPrompt,
      userPrompt,
    );

    if (aiResult) {
      return NextResponse.json({
        alignment_warning: aiResult.data.alignment_warning ?? null,
        improved_comment: aiResult.data.improved_comment,
        next_month_focus: aiResult.data.next_month_focus,
        source: 'ai',
      } satisfies RefinedFeedbackResponse);
    }

    return NextResponse.json(buildFallback(body));
  } catch {
    return NextResponse.json(
      {error: 'Failed to refine feedback.'},
      {status: 500},
    );
  }
}
