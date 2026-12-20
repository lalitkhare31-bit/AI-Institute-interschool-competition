import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseService } from '@/lib/supabaseService';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const number = searchParams.get('number');
  const studentId = searchParams.get('student_id');

  if (supabaseService.isReady()) {
    if (number) {
      const sbCert = await supabaseService.getCertificateByNumber(number);
      if (sbCert) return NextResponse.json(sbCert);
    } else {
      const sbCerts = await supabaseService.getCertificates(studentId || undefined);
      if (sbCerts && sbCerts.length > 0) return NextResponse.json(sbCerts);
    }
  }

  if (number) {
    const cert = dbService.getCertificate(number);
    return NextResponse.json(cert || { error: 'Certificate not found' }, { status: cert ? 200 : 404 });
  }

  if (studentId) {
    const certs = dbService.getStudentCertificates(studentId);
    return NextResponse.json(certs);
  }

  const all = dbService.getCertificates();
  return NextResponse.json(all);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.student_id || !body.title) {
      return NextResponse.json({ error: 'Missing certificate generation parameters' }, { status: 400 });
    }

    let sbCert = null;
    if (supabaseService.isReady()) {
      sbCert = await supabaseService.issueCertificate(
        {
          student_id: body.student_id,
          student_name: body.student_name,
          school_name: body.school_name,
          standard: body.standard,
          certificate_type: body.certificate_type || 'participation',
          title: body.title,
          description: body.description,
        },
        body.actorName || 'Admin'
      );
    }

    const student = dbService.getStudent(body.student_id);
    const localCert = dbService.issueCertificate(
      {
        student_id: body.student_id,
        student_name: sbCert?.student_name || student?.full_name || body.student_name || 'Participant',
        school_name: sbCert?.school_name || student?.school_name || body.school_name || 'Satana High School',
        standard: sbCert?.standard || student?.standard || body.standard || '10',
        certificate_type: body.certificate_type || 'participation',
        title: body.title,
        description: body.description || 'Awarded for active participation in the Interschool AI Competition.',
      },
      body.actorName || 'Admin'
    );

    return NextResponse.json(sbCert || localCert, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to issue certificate' }, { status: 500 });
  }
}
