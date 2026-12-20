import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabaseClient';
import { School } from '@/types';

function isRegisteredDirectorySchool(s: School): boolean {
  return Boolean(
    (s.coordinator_name && s.coordinator_name.trim() !== '') ||
      (s.coordinator_email && s.coordinator_email.trim() !== '') ||
      (s.coordinator_phone && s.coordinator_phone.trim() !== '') ||
      s.logo_url === 'registered'
  );
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const taluka = searchParams.get('taluka');
  const query = searchParams.get('q');
  const all = searchParams.get('all') === 'true';
  const directoryOnly = searchParams.get('directory') === 'true';

  // 1. Try fetching from Supabase if configured
  if (isSupabaseAdminConfigured && supabaseAdmin) {
    try {
      let supabaseQuery = supabaseAdmin.from('schools').select('*').order('created_at', { ascending: false });

      if (!all) {
        supabaseQuery = supabaseQuery.eq('verification_status', 'verified');
      }

      if (taluka && taluka !== 'all') {
        supabaseQuery = supabaseQuery.ilike('taluka', taluka);
      }

      const { data, error } = await supabaseQuery;
      if (!error && data) {
        let results = data as School[];
        if (directoryOnly) {
          results = results.filter(isRegisteredDirectorySchool);
        }
        if (query) {
          const q = query.toLowerCase();
          results = results.filter(
            (s) =>
              s.school_name.toLowerCase().includes(q) ||
              s.village_or_town.toLowerCase().includes(q) ||
              s.taluka.toLowerCase().includes(q)
          );
        }
        return NextResponse.json(results);
      }
    } catch (err) {
      console.warn('Supabase schools GET error, falling back to local DB:', err);
    }
  }

  // 2. Fallback to local DB
  let schools = dbService.getSchools();

  if (!all) {
    // By default public sees verified schools
    schools = schools.filter((s) => s.verification_status === 'verified');
  }

  if (directoryOnly) {
    schools = schools.filter(isRegisteredDirectorySchool);
  }

  if (taluka && taluka !== 'all') {
    schools = schools.filter((s) => s.taluka.toLowerCase() === taluka.toLowerCase());
  }

  if (query) {
    const q = query.toLowerCase();
    schools = schools.filter(
      (s) =>
        s.school_name.toLowerCase().includes(q) ||
        s.village_or_town.toLowerCase().includes(q) ||
        s.taluka.toLowerCase().includes(q)
    );
  }

  return NextResponse.json(schools);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Verify / reject action
    if (body.action === 'verify' && body.id) {
      if (isSupabaseAdminConfigured && supabaseAdmin) {
        try {
          await supabaseAdmin
            .from('schools')
            .update({
              verification_status: body.status || 'verified',
              updated_at: new Date().toISOString(),
            })
            .eq('id', body.id);
        } catch (err) {
          console.warn('Supabase school verify error:', err);
        }
      }
      const updated = dbService.updateSchoolStatus(body.id, body.status, body.actorName || 'Admin');
      return NextResponse.json(updated);
    }

    if (!body.school_name || !body.village_or_town || !body.taluka) {
      return NextResponse.json({ error: 'Missing required school information' }, { status: 400 });
    }

    const schoolPayload = {
      school_name: body.school_name.trim(),
      village_or_town: body.village_or_town.trim(),
      taluka: body.taluka.trim(),
      district: body.district || 'Nashik',
      state: 'Maharashtra',
      verification_status: (body.verification_status || 'verified') as 'verified' | 'pending' | 'rejected',
      coordinator_name: body.coordinator_name?.trim() || 'School Coordinator',
      coordinator_email: body.coordinator_email?.trim() || '',
      coordinator_phone: body.coordinator_phone?.trim() || '',
      logo_url: body.logo_url || 'registered',
    };

    // Save to Supabase first if configured (update existing catalog school if same name exists)
    let createdSchool: School | null = null;
    if (isSupabaseAdminConfigured && supabaseAdmin) {
      try {
        const { data: existing } = await supabaseAdmin
          .from('schools')
          .select('*')
          .ilike('school_name', schoolPayload.school_name)
          .limit(1)
          .maybeSingle();

        if (existing) {
          const { data: updated, error: updErr } = await supabaseAdmin
            .from('schools')
            .update({
              ...schoolPayload,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existing.id)
            .select()
            .single();
          if (!updErr && updated) createdSchool = updated as School;
        } else {
          const { data, error } = await supabaseAdmin
            .from('schools')
            .insert([schoolPayload])
            .select()
            .single();

          if (!error && data) {
            createdSchool = data as School;
          } else if (error) {
            console.warn('Supabase school insert error:', error.message);
          }
        }
      } catch (err) {
        console.warn('Supabase school insert exception:', err);
      }
    }

    // Always also mirror to local DB so offline/fallback works
    const localSchool = dbService.addSchool(schoolPayload);

    return NextResponse.json(createdSchool || localSchool, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create school' }, { status: 500 });
  }
}
