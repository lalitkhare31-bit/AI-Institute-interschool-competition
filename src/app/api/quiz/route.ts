import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roundId = searchParams.get('round_id') || 'round-1';
  const role = searchParams.get('role');
  const studentId = searchParams.get('student_id');
  const includeAnswers = role === 'admin';

  if (supabaseService.isReady()) {
    if (studentId) {
      const attempt = await supabaseService.getStudentQuizAttempt(studentId, roundId);
      if (attempt) return NextResponse.json({ attempt });
    } else {
      const questions = await supabaseService.getQuestions(roundId, includeAnswers);
      if (questions && questions.length > 0) return NextResponse.json(questions);
    }
  }

  if (studentId) {
    const attempt = dbService.getStudentQuizAttempt(studentId, roundId);
    return NextResponse.json({ attempt: attempt || null });
  }

  const questions = dbService.getQuestions(roundId, includeAnswers);
  return NextResponse.json(questions);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.action === 'save_question') {
      if (supabaseService.isReady()) {
        const sbSaved = await supabaseService.saveQuestion(body.question, body.actorName || 'Admin');
        if (sbSaved) {
          return NextResponse.json(sbSaved);
        }
      }
      const localSaved = dbService.saveQuestion(body.question, body.actorName || 'Admin');
      return NextResponse.json(localSaved);
    }

    const { student_id, round_id, answers } = body;
    if (!student_id || !answers) {
      return NextResponse.json({ error: 'Missing required quiz submission parameters' }, { status: 400 });
    }

    if (supabaseService.isReady()) {
      const sbAttempt = await supabaseService.submitQuizAttempt(student_id, round_id || 'round-1', answers);
      if (sbAttempt) {
        return NextResponse.json(sbAttempt, { status: 201 });
      }
    }

    const attempt = dbService.submitQuizAttempt(student_id, round_id || 'round-1', answers);
    return NextResponse.json(attempt, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to process quiz submission' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const id = searchParams.get('id') || body.id;
    if (!id) {
      return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
    }

    let sbDeleted = false;
    if (supabaseService.isReady()) {
      sbDeleted = await supabaseService.deleteQuestion(id, body.actorName || 'Admin');
    }
    const localDeleted = dbService.deleteQuestion(id, body.actorName || 'Admin');

    if (!sbDeleted && !localDeleted) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, deletedId: id });
  } catch {
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 });
  }
}
