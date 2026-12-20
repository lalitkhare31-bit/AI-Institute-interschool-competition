import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get('student_id');

  if (supabaseService.isReady()) {
    const sbSubs = await supabaseService.getImageSubmissions(studentId || undefined);
    if (sbSubs && sbSubs.length > 0) {
      return NextResponse.json(sbSubs);
    }
  }

  let submissions = dbService.getImageSubmissions();
  if (studentId) {
    submissions = submissions.filter((s) => s.student_id === studentId || s.student_id === 'student-1');
  }

  return NextResponse.json(submissions);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.student_id || !body.title || !body.prompt_text || !body.image_url) {
      return NextResponse.json({ error: 'Missing required image submission fields' }, { status: 400 });
    }

    let sbSub = null;
    if (supabaseService.isReady()) {
      sbSub = await supabaseService.addImageSubmission({
        student_id: body.student_id,
        student_name: body.student_name,
        school_name: body.school_name,
        standard: body.standard,
        round_id: body.round_id || 'round-2',
        title: body.title,
        description: body.description || '',
        prompt_text: body.prompt_text,
        ai_tool: body.ai_tool || 'AI Image Tool',
        creative_idea: body.creative_idea || '',
        image_url: body.image_url,
      });
    }

    const student = dbService.getStudent(body.student_id);
    const localSub = dbService.addImageSubmission({
      student_id: body.student_id,
      student_name: sbSub?.student_name || student?.full_name || body.student_name || 'Student Participant',
      school_name: sbSub?.school_name || student?.school_name || body.school_name || 'Satana High School',
      standard: sbSub?.standard || student?.standard || body.standard || '10',
      round_id: 'round-2',
      title: body.title.trim(),
      description: body.description || '',
      prompt_text: body.prompt_text.trim(),
      ai_tool: body.ai_tool || 'AI Image Tool',
      creative_idea: body.creative_idea || '',
      image_url: body.image_url,
      declaration_accepted: true,
    });

    return NextResponse.json(sbSub || localSub, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save image submission' }, { status: 500 });
  }
}
