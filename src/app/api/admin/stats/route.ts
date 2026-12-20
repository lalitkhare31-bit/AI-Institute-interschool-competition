import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabaseClient';
import { supabaseService } from '@/lib/supabaseService';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      const [
        studentsRes,
        schoolsRes,
        roundsRes,
        imageSubsRes,
        conceptSubsRes,
        evalsRes,
        certsRes,
        resultsRes,
        logsRes,
      ] = await Promise.all([
        supabaseAdmin.from('student_registrations').select('standard'),
        supabaseAdmin.from('schools').select('verification_status'),
        supabaseAdmin.from('competition_rounds').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('image_submissions').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('concept_submissions').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('evaluations').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('certificates').select('id', { count: 'exact', head: true }),
        supabaseAdmin.from('results').select('result_status'),
        supabaseService.getAuditLogs(15),
      ]);

      const sbStudents = studentsRes.data || [];
      const sbSchools = schoolsRes.data || [];
      const sbResults = resultsRes.data || [];

      if (sbSchools.length > 0 || sbStudents.length > 0) {
        return NextResponse.json({
          source: 'supabase',
          totalStudents: sbStudents.length,
          studentsByStandard: {
            standard8: sbStudents.filter((s) => s.standard === '8').length,
            standard9: sbStudents.filter((s) => s.standard === '9').length,
            standard10: sbStudents.filter((s) => s.standard === '10').length,
          },
          totalSchools: sbSchools.length,
          verifiedSchools: sbSchools.filter((s) => s.verification_status === 'verified').length,
          pendingSchools: sbSchools.filter((s) => s.verification_status === 'pending').length,
          totalRounds: roundsRes.count || 3,
          imageSubmissionsCount: imageSubsRes.count || 0,
          conceptSubmissionsCount: conceptSubsRes.count || 0,
          evaluationsCount: evalsRes.count || 0,
          certificatesCount: certsRes.count || 0,
          publishedResultsCount: sbResults.filter((r) => r.result_status === 'published').length,
          auditLogs: logsRes || [],
        });
      }
    } catch (err) {
      console.warn('Supabase stats error, falling back to local DB:', err);
    }
  }

  const students = dbService.getStudents();
  const schools = dbService.getSchools();
  const rounds = dbService.getRounds();
  const imageSubs = dbService.getImageSubmissions();
  const conceptSubs = dbService.getConceptSubmissions();
  const evals = dbService.getEvaluations();
  const certs = dbService.getCertificates();
  const results = dbService.getAllResultsForAdmin();
  const logs = dbService.getAuditLogs();

  return NextResponse.json({
    source: 'local',
    totalStudents: students.length,
    studentsByStandard: {
      standard8: students.filter((s) => s.standard === '8').length,
      standard9: students.filter((s) => s.standard === '9').length,
      standard10: students.filter((s) => s.standard === '10').length,
    },
    totalSchools: schools.length,
    verifiedSchools: schools.filter((s) => s.verification_status === 'verified').length,
    pendingSchools: schools.filter((s) => s.verification_status === 'pending').length,
    totalRounds: rounds.length,
    imageSubmissionsCount: imageSubs.length,
    conceptSubmissionsCount: conceptSubs.length,
    evaluationsCount: evals.length,
    certificatesCount: certs.length,
    publishedResultsCount: results.filter((r) => r.result_status === 'published').length,
    auditLogs: logs.slice(0, 15),
  });
}
