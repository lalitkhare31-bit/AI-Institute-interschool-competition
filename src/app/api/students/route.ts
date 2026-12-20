import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const schoolId = searchParams.get('school_id');

  if (supabaseService.isReady()) {
    if (id) {
      const student = await supabaseService.getStudent(id);
      if (student) return NextResponse.json(student);
    } else {
      const sbStudents = await supabaseService.getStudents(schoolId || undefined);
      if (sbStudents) return NextResponse.json(sbStudents);
    }
  }

  if (id) {
    const student = dbService.getStudent(id);
    return NextResponse.json(student || { error: 'Student not found' }, { status: student ? 200 : 404 });
  }

  let students = dbService.getStudents();
  if (schoolId) {
    students = students.filter((s) => s.school_id === schoolId);
  }

  return NextResponse.json(students);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.action === 'consent' && body.student_id) {
      let sbUpdated = null;
      if (supabaseService.isReady()) {
        sbUpdated = await supabaseService.updateStudentConsent(body.student_id, Boolean(body.consent));
      }
      const localUpdated = dbService.updateStudentConsent(body.student_id, Boolean(body.consent));
      return NextResponse.json(sbUpdated || localUpdated);
    }

    if (!body.full_name || (!body.school_id && !body.school_name) || !body.standard || !body.parent_name) {
      return NextResponse.json(
        { error: 'Missing required registration fields (Full Name, School, Standard, Parent/Guardian Name)' },
        { status: 400 }
      );
    }

    if (!body.guardian_consent_status) {
      return NextResponse.json(
        { error: 'Guardian consent is mandatory for minors under competition safety policy.' },
        { status: 400 }
      );
    }

    let sbStudent = null;
    if (supabaseService.isReady()) {
      sbStudent = await supabaseService.registerStudent({
        full_name: body.full_name,
        school_id: body.school_id,
        school_name: body.school_name,
        standard: body.standard,
        village_or_town: body.village_or_town,
        parent_name: body.parent_name,
        parent_contact: body.parent_contact,
        email: body.email,
        preferred_language: body.preferred_language || 'mr',
        guardian_consent_status: true,
      });
    }

    const school = body.school_id ? dbService.getSchool(body.school_id) : undefined;
    const finalSchoolName = sbStudent?.school_name || school?.school_name || body.school_name || 'School Participant';
    const finalSchoolId = sbStudent?.school_id || school?.id || body.school_id || 'school-general';

    const localStudent = dbService.registerStudent({
      user_id: sbStudent?.user_id || body.user_id || `user-${Date.now()}`,
      full_name: body.full_name.trim(),
      school_id: finalSchoolId,
      school_name: finalSchoolName,
      standard: body.standard,
      village_or_town: body.village_or_town || school?.village_or_town || 'Satana',
      parent_name: body.parent_name.trim(),
      parent_contact: body.parent_contact || '',
      email: body.email || '',
      preferred_language: body.preferred_language || 'mr',
      guardian_consent_status: true,
      guardian_consent_date: new Date().toISOString(),
      rules_accepted_at: new Date().toISOString(),
      registration_status: 'active',
    });

    return NextResponse.json(sbStudent || localStudent, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to process student registration' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const id = body.id || body.registration_number;
    if (!id) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    let sbUpdated = null;
    if (supabaseService.isReady()) {
      sbUpdated = await supabaseService.updateStudent(id, body, body.actorName || 'Admin');
    }
    const localUpdated = dbService.updateStudent(id, body);

    const result = sbUpdated || localUpdated;
    if (!result) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to update student record' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const id = searchParams.get('id') || body.id;
    if (!id) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    let sbDeleted = false;
    if (supabaseService.isReady()) {
      sbDeleted = await supabaseService.deleteStudent(id, body.actorName || 'Admin');
    }
    const localDeleted = dbService.deleteStudent(id);

    if (!sbDeleted && !localDeleted) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, deletedId: id });
  } catch {
    return NextResponse.json({ error: 'Failed to delete student record' }, { status: 500 });
  }
}
