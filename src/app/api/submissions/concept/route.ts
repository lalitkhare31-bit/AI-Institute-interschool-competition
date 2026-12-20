import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const studentId = searchParams.get('student_id');

  if (supabaseService.isReady()) {
    const sbSubs = await supabaseService.getConceptSubmissions(studentId || undefined);
    if (sbSubs && sbSubs.length > 0) {
      return NextResponse.json(sbSubs);
    }
  }

  let submissions = dbService.getConceptSubmissions();
  if (studentId) {
    submissions = submissions.filter((s) => s.student_id === studentId || s.student_id === 'student-1');
  }

  return NextResponse.json(submissions);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.student_id || !body.project_title || !body.problem_statement || !body.proposed_solution) {
      return NextResponse.json({ error: 'Missing required concept submission fields' }, { status: 400 });
    }

    let sbSub = null;
    if (supabaseService.isReady()) {
      sbSub = await supabaseService.addConceptSubmission({
        student_id: body.student_id,
        student_name: body.student_name,
        school_name: body.school_name,
        standard: body.standard,
        round_id: body.round_id || 'round-3',
        project_title: body.project_title,
        problem_statement: body.problem_statement,
        target_community: body.target_community || 'Local Community / Farmers',
        proposed_solution: body.proposed_solution,
        methodology: body.methodology || '',
        required_data: body.required_data || '',
        expected_impact: body.expected_impact || '',
        responsible_ai_notes: body.responsible_ai_notes || '',
        feasibility_notes: body.feasibility_notes || '',
        attachment_url: body.attachment_url || '',
      });
    }

    const student = dbService.getStudent(body.student_id);
    const localSub = dbService.addConceptSubmission({
      student_id: body.student_id,
      student_name: sbSub?.student_name || student?.full_name || body.student_name || 'Student Participant',
      school_name: sbSub?.school_name || student?.school_name || body.school_name || 'Satana High School',
      standard: sbSub?.standard || student?.standard || body.standard || '10',
      round_id: 'round-3',
      project_title: body.project_title.trim(),
      problem_statement: body.problem_statement.trim(),
      target_community: body.target_community || 'Local Community / Farmers',
      proposed_solution: body.proposed_solution.trim(),
      methodology: body.methodology || '',
      required_data: body.required_data || '',
      expected_impact: body.expected_impact || '',
      responsible_ai_notes: body.responsible_ai_notes || '',
      feasibility_notes: body.feasibility_notes || '',
      attachment_url: body.attachment_url || '',
      declaration_accepted: true,
    });

    return NextResponse.json(sbSub || localSub, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save concept submission' }, { status: 500 });
  }
}
