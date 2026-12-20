import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET() {
  if (supabaseService.isReady()) {
    const sbEvals = await supabaseService.getEvaluations();
    if (sbEvals && sbEvals.length > 0) {
      return NextResponse.json(sbEvals);
    }
  }
  const evaluations = dbService.getEvaluations();
  return NextResponse.json(evaluations);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.submission_id || !body.round_number || body.total_score === undefined) {
      return NextResponse.json({ error: 'Missing evaluation required fields' }, { status: 400 });
    }

    let sbSaved = null;
    if (supabaseService.isReady()) {
      sbSaved = await supabaseService.saveEvaluation({
        submission_id: body.submission_id,
        round_number: body.round_number,
        evaluator_id: body.evaluator_id,
        evaluator_name: body.evaluator_name || 'Dr. Sunita Deshmukh',
        criterion_scores: body.criterion_scores || {},
        total_score: Number(body.total_score),
        feedback: body.feedback || '',
      });
    }

    const localSaved = dbService.saveEvaluation({
      submission_id: body.submission_id,
      round_number: body.round_number,
      evaluator_id: body.evaluator_id || 'user-judge-1',
      evaluator_name: body.evaluator_name || 'Dr. Sunita Deshmukh',
      criterion_scores: body.criterion_scores || {},
      total_score: Number(body.total_score),
      feedback: body.feedback || '',
      evaluation_status: 'finalized',
    });

    return NextResponse.json(sbSaved || localSaved, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to record evaluation' }, { status: 500 });
  }
}
