import { NextResponse } from 'next/server';
import {
  supabaseAdmin,
  isSupabaseConfigured,
  isSupabaseAdminConfigured,
} from '@/lib/supabaseClient';

export const dynamic = 'force-dynamic';

const CORE_TABLES = [
  'profiles',
  'schools',
  'student_registrations',
  'competition_settings',
  'competition_rounds',
  'quiz_questions',
  'quiz_attempts',
  'image_submissions',
  'concept_submissions',
  'evaluations',
  'results',
  'announcements',
  'certificates',
  'consent_records',
  'audit_logs',
  'gallery',
  'mla_initiatives',
];

export async function GET() {
  if (!isSupabaseConfigured || !isSupabaseAdminConfigured || !supabaseAdmin) {
    return NextResponse.json(
      {
        connected: false,
        error: 'Supabase environment variables are not configured.',
      },
      { status: 500 }
    );
  }

  const start = Date.now();
  const tableStatus: Record<string, { exists: boolean; count: number | null; error?: string }> = {};

  await Promise.all(
    CORE_TABLES.map(async (table) => {
      const idCol = table === 'audit_logs' ? 'id' : table === 'competition_settings' ? 'id' : 'id';
      const { error: probeErr } = await supabaseAdmin!
        .from(table)
        .select(idCol)
        .limit(1);

      if (probeErr) {
        tableStatus[table] = { exists: false, count: null, error: probeErr.message };
        return;
      }

      const { count } = await supabaseAdmin!
        .from(table)
        .select('*', { count: 'exact', head: true });

      tableStatus[table] = { exists: true, count: count ?? 0 };
    })
  );

  const { data: buckets, error: bucketErr } = await supabaseAdmin.storage.listBuckets();

  const missingTables = Object.entries(tableStatus)
    .filter(([, v]) => !v.exists)
    .map(([k]) => k);

  return NextResponse.json({
    connected: true,
    latencyMs: Date.now() - start,
    projectUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    missingTables,
    tables: tableStatus,
    buckets: bucketErr
      ? []
      : (buckets || []).map((b) => ({ name: b.name, public: b.public })),
  });
}
