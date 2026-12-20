import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { createRequire } from 'module';
import { createClient } from '@supabase/supabase-js';

const require = createRequire(import.meta.url);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const sb = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function loadInitialData() {
  const tsPath = path.join(process.cwd(), 'src', 'lib', 'initialData.ts');
  const source = fs.readFileSync(tsPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', transpiled.outputText);
  fn(mod.exports, require, mod);
  return mod.exports;
}

async function ensureAuthUser({ email, password, full_name, role, preferred_language = 'en', phone = '' }) {
  const { data: listRes } = await sb.auth.admin.listUsers({ page: 1, perPage: 200 });
  const existing = (listRes?.users || []).find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );

  let userId = existing?.id;
  if (!userId) {
    const { data: created, error } = await sb.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, role },
    });
    if (error || !created.user) {
      throw new Error(`Auth create failed for ${email}: ${error?.message}`);
    }
    userId = created.user.id;
  }

  const { error: profErr } = await sb.from('profiles').upsert([
    {
      id: userId,
      full_name,
      role,
      preferred_language,
      phone,
    },
  ]);
  if (profErr) {
    throw new Error(`Profile upsert failed for ${email}: ${profErr.message}`);
  }
  return userId;
}

async function main() {
  const init = loadInitialData();

  console.log('1. Ensuring Auth users & profiles...');
  const adminUserId = await ensureAuthUser({
    email: 'techrevolutee@gmail.com',
    password: 'tech@123',
    full_name: 'AI Institute Satana Administrator',
    role: 'admin',
    preferred_language: 'en',
  });
  const judgeUserId = await ensureAuthUser({
    email: 'judge@aiinstitutesatana.edu.in',
    password: 'Judge@Satana2026',
    full_name: 'Dr. Sunita Deshmukh',
    role: 'judge',
    preferred_language: 'en',
    phone: '+91 98225 66778',
  });
  await ensureAuthUser({
    email: 'coordinator@aiinstitutesatana.edu.in',
    password: 'Coord@Satana2026',
    full_name: 'Prof. Ramesh Patil',
    role: 'coordinator',
    preferred_language: 'mr',
    phone: '+91 98230 11223',
  });
  console.log('   OK (admin, judge, coordinator)');

  console.log('2. Checking schools...');
  const { data: schoolsList } = await sb.from('schools').select('*');
  console.log(`   Found ${schoolsList?.length || 0} schools in Supabase.`);

  const findSchoolId = (schoolName) => {
    if (!schoolsList || schoolsList.length === 0) return null;
    const exact = schoolsList.find(
      (s) => s.school_name.toLowerCase() === (schoolName || '').toLowerCase()
    );
    if (exact) return exact.id;
    const partial = schoolsList.find((s) =>
      (schoolName || '').toLowerCase().includes(s.school_name.toLowerCase().split(',')[0])
    );
    return partial?.id || schoolsList[0].id;
  };

  console.log('3. Seeding competition_settings...');
  const { count: settingsCount } = await sb
    .from('competition_settings')
    .select('*', { count: 'exact', head: true });
  if (!settingsCount) {
    const { id: _ignored, ...settingsPayload } = init.initialCompetitionSettings;
    const { error } = await sb.from('competition_settings').insert([settingsPayload]);
    console.log('   competition_settings:', error ? 'ERR: ' + error.message : 'seeded 1 row');
  } else {
    console.log('   competition_settings already has', settingsCount, 'row(s)');
  }

  console.log('4. Seeding competition_rounds...');
  const { data: existingRounds } = await sb
    .from('competition_rounds')
    .select('*')
    .order('round_number', { ascending: true });

  let roundsMap = {};
  if (!existingRounds || existingRounds.length === 0) {
    for (const r of init.initialCompetitionRounds) {
      const { id: _oldId, title_mr: _mr, title_hi: _hi, ...roundRow } = r;
      const { data: inserted, error } = await sb
        .from('competition_rounds')
        .insert([roundRow])
        .select()
        .single();
      if (error) {
        console.error(`   Round ${r.round_number} ERR:`, error.message);
      } else {
        roundsMap[r.round_number] = inserted.id;
      }
    }
    console.log('   Seeded 3 competition rounds.');
  } else {
    existingRounds.forEach((r) => {
      roundsMap[r.round_number] = r.id;
    });
    console.log('   competition_rounds already has', existingRounds.length, 'rows');
  }

  console.log('5. Seeding quiz_questions...');
  const { count: qCount } = await sb
    .from('quiz_questions')
    .select('*', { count: 'exact', head: true });
  if (!qCount && roundsMap[1]) {
    const rows = init.initialQuizQuestions.map((q) => ({
      round_id: roundsMap[1],
      question_text: q.question_text,
      question_type: q.question_type,
      options: q.options,
      correct_answer: q.correct_answer,
      marks: q.marks,
      display_order: q.display_order,
      explanation: q.explanation,
      is_published: q.is_published,
    }));
    const { error } = await sb.from('quiz_questions').insert(rows);
    console.log('   quiz_questions:', error ? 'ERR: ' + error.message : `seeded ${rows.length} rows`);
  } else {
    console.log('   quiz_questions already has', qCount, 'rows');
  }

  console.log('6. Seeding student_registrations...');
  let allStudentsToSeed = [...init.initialStudents];
  try {
    const localDb = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'db.json'), 'utf8'));
    for (const st of localDb.students || []) {
      if (!allStudentsToSeed.some((x) => x.registration_number === st.registration_number)) {
        allStudentsToSeed.push(st);
      }
    }
  } catch {
    // ignore if db.json absent
  }

  const studentUuidMap = {};
  const { data: existingStudents } = await sb.from('student_registrations').select('*');
  (existingStudents || []).forEach((s) => {
    studentUuidMap[s.registration_number] = s.id;
  });

  for (const st of allStudentsToSeed) {
    if (studentUuidMap[st.registration_number]) continue;
    const email = `${st.registration_number.toLowerCase()}@students.aiinstitutesatana.edu.in`;
    const userId = await ensureAuthUser({
      email,
      password: `Student#${st.registration_number}`,
      full_name: st.full_name,
      role: 'student',
      preferred_language: st.preferred_language || 'mr',
      phone: st.parent_contact || '',
    });
    const schoolId = findSchoolId(st.school_name);
    const { data: ins, error } = await sb
      .from('student_registrations')
      .insert([
        {
          registration_number: st.registration_number,
          user_id: userId,
          school_id: schoolId,
          standard: st.standard,
          village_or_town: st.village_or_town || 'Satana',
          parent_name: st.parent_name,
          parent_contact: st.parent_contact || '',
          preferred_language: st.preferred_language || 'mr',
          guardian_consent_status: st.guardian_consent_status ?? true,
          guardian_consent_date: st.guardian_consent_date || new Date().toISOString(),
          rules_accepted_at: st.rules_accepted_at || new Date().toISOString(),
          registration_status: st.registration_status || 'active',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error(`   Student ${st.registration_number} ERR:`, error.message);
    } else {
      studentUuidMap[st.registration_number] = ins.id;
      studentUuidMap[st.id] = ins.id;
      await sb.from('consent_records').insert([
        {
          student_id: ins.id,
          consent_type: 'guardian_competition_participation',
          consent_status: true,
          recorded_at: st.guardian_consent_date || new Date().toISOString(),
          policy_version: '2026.1',
        },
      ]);
    }
  }
  // Map demo IDs -> real UUIDs
  allStudentsToSeed.forEach((st) => {
    if (studentUuidMap[st.registration_number]) {
      studentUuidMap[st.id] = studentUuidMap[st.registration_number];
    }
  });
  console.log('   student_registrations synced:', Object.keys(studentUuidMap).length / 2, 'students');

  console.log('7. Seeding announcements...');
  const { count: annCount } = await sb
    .from('announcements')
    .select('*', { count: 'exact', head: true });
  if (!annCount) {
    const rows = init.initialAnnouncements.map((a) => ({
      title: a.title,
      content: a.content,
      priority: a.priority || 'normal',
      related_round_id: a.related_round_id === 'round-1' ? roundsMap[1] : null,
      publication_status: a.publication_status || 'published',
      published_at: a.published_at || new Date().toISOString(),
    }));
    const { error } = await sb.from('announcements').insert(rows);
    console.log('   announcements:', error ? 'ERR: ' + error.message : `seeded ${rows.length} rows`);
  } else {
    console.log('   announcements already has', annCount, 'rows');
  }

  console.log('8. Seeding image_submissions & concept_submissions...');
  const { count: imgCount } = await sb
    .from('image_submissions')
    .select('*', { count: 'exact', head: true });
  if (!imgCount && roundsMap[2]) {
    for (const sub of init.initialImageSubmissions) {
      const stuId = studentUuidMap[sub.student_id] || studentUuidMap['AIS-2026-1001'];
      if (!stuId) continue;
      const { error } = await sb.from('image_submissions').insert([
        {
          student_id: stuId,
          round_id: roundsMap[2],
          title: sub.title,
          description: sub.description,
          prompt_text: sub.prompt_text,
          ai_tool: sub.ai_tool,
          creative_idea: sub.creative_idea,
          image_url: sub.image_url,
          submission_status: sub.submission_status,
          declaration_accepted: sub.declaration_accepted,
          score: sub.score,
          judge_feedback: sub.judge_feedback,
          submitted_at: sub.submitted_at,
        },
      ]);
      if (error) console.error('   image_submissions ERR:', error.message);
    }
    console.log('   image_submissions seeded.');
  }

  const { count: conceptCount } = await sb
    .from('concept_submissions')
    .select('*', { count: 'exact', head: true });
  if (!conceptCount && roundsMap[3]) {
    for (const sub of init.initialConceptSubmissions) {
      const stuId = studentUuidMap[sub.student_id] || studentUuidMap['AIS-2026-1001'];
      if (!stuId) continue;
      const { error } = await sb.from('concept_submissions').insert([
        {
          student_id: stuId,
          round_id: roundsMap[3],
          project_title: sub.project_title,
          problem_statement: sub.problem_statement,
          target_community: sub.target_community,
          proposed_solution: sub.proposed_solution,
          methodology: sub.methodology,
          required_data: sub.required_data,
          expected_impact: sub.expected_impact,
          responsible_ai_notes: sub.responsible_ai_notes,
          feasibility_notes: sub.feasibility_notes,
          attachment_url: sub.attachment_url,
          submission_status: sub.submission_status,
          declaration_accepted: sub.declaration_accepted,
          score: sub.score,
          judge_feedback: sub.judge_feedback,
          submitted_at: sub.submitted_at,
        },
      ]);
      if (error) console.error('   concept_submissions ERR:', error.message);
    }
    console.log('   concept_submissions seeded.');
  }

  console.log('9. Seeding results...');
  const { count: resCount } = await sb
    .from('results')
    .select('*', { count: 'exact', head: true });
  if (!resCount) {
    const rows = init.initialResults
      .map((r) => ({
        student_id: studentUuidMap[r.student_id],
        round_number: r.round_number,
        score: r.score,
        max_score: r.max_score,
        rank: r.rank,
        award: r.award,
        result_status: r.result_status,
        published_at: r.published_at,
      }))
      .filter((r) => Boolean(r.student_id));
    const { error } = await sb.from('results').insert(rows);
    console.log('   results:', error ? 'ERR: ' + error.message : `seeded ${rows.length} rows`);
  }

  console.log('10. Seeding certificates...');
  const { count: certCount } = await sb
    .from('certificates')
    .select('*', { count: 'exact', head: true });
  if (!certCount) {
    const rows = init.initialCertificates
      .map((c) => ({
        certificate_number: c.certificate_number,
        student_id: studentUuidMap[c.student_id] || studentUuidMap['AIS-2026-1001'],
        certificate_type: c.certificate_type,
        title: c.title,
        description: c.description,
        issued_at: c.issued_at,
        verification_status: c.verification_status,
      }))
      .filter((c) => Boolean(c.student_id));
    const { error } = await sb.from('certificates').insert(rows);
    console.log('   certificates:', error ? 'ERR: ' + error.message : `seeded ${rows.length} rows`);
  }

  console.log('11. Seeding audit_logs...');
  const { count: auditCount } = await sb
    .from('audit_logs')
    .select('*', { count: 'exact', head: true });
  if (!auditCount) {
    const rows = init.initialAuditLogs.map((l) => ({
      actor_user_id: adminUserId,
      actor_name: l.actor_name,
      actor_role: l.actor_role,
      action: l.action,
      entity_type: l.entity_type,
      entity_id: l.entity_id,
      details: l.details,
      timestamp: l.timestamp,
    }));
    const { error } = await sb.from('audit_logs').insert(rows);
    console.log('   audit_logs:', error ? 'ERR: ' + error.message : `seeded ${rows.length} rows`);
  }

  console.log('12. Backfilling multilingual & display columns...');
  for (const r of init.initialCompetitionRounds) {
    if (roundsMap[r.round_number]) {
      await sb
        .from('competition_rounds')
        .update({ title_mr: r.title_mr, title_hi: r.title_hi })
        .eq('id', roundsMap[r.round_number]);
    }
  }
  for (const q of init.initialQuizQuestions) {
    if (roundsMap[1]) {
      await sb
        .from('quiz_questions')
        .update({ question_text_mr: q.question_text_mr, question_text_hi: q.question_text_hi })
        .eq('round_id', roundsMap[1])
        .eq('display_order', q.display_order);
    }
  }
  for (const a of init.initialAnnouncements) {
    await sb
      .from('announcements')
      .update({
        title_mr: a.title_mr,
        title_hi: a.title_hi,
        content_mr: a.content_mr,
        content_hi: a.content_hi,
      })
      .eq('title', a.title);
  }
  for (const st of allStudentsToSeed) {
    await sb
      .from('student_registrations')
      .update({
        full_name: st.full_name,
        school_name: st.school_name,
        email: st.email || `${st.registration_number.toLowerCase()}@students.aiinstitutesatana.edu.in`,
      })
      .eq('registration_number', st.registration_number);
  }
  for (const r of init.initialResults) {
    const stuId = studentUuidMap[r.student_id];
    if (stuId) {
      await sb
        .from('results')
        .update({ student_name: r.student_name, school_name: r.school_name, standard: r.standard })
        .eq('student_id', stuId)
        .eq('round_number', r.round_number);
    }
  }
  for (const c of init.initialCertificates) {
    await sb
      .from('certificates')
      .update({ student_name: c.student_name, school_name: c.school_name, standard: c.standard })
      .eq('certificate_number', c.certificate_number);
  }
  console.log('   Multilingual & display columns backfilled.');

  console.log('13. Checking optional tables (gallery, mla_initiatives)...');
  const { error: galErr } = await sb.from('gallery').select('id').limit(1);
  if (!galErr) {
    const galleryJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'gallery.json'), 'utf8'));
    for (const g of galleryJson) {
      let imageUrl = g.image_url;
      if (imageUrl && imageUrl.startsWith('/uploads/gallery/')) {
        const localFile = path.join(process.cwd(), 'public', imageUrl);
        if (fs.existsSync(localFile)) {
          const storageName = path.basename(localFile);
          const ext = path.extname(localFile).toLowerCase();
          const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
          const { error: upErr } = await sb.storage
            .from('gallery')
            .upload(storageName, fs.readFileSync(localFile), { contentType: mime, upsert: true });
          if (!upErr) {
            const { data: pub } = sb.storage.from('gallery').getPublicUrl(storageName);
            if (pub?.publicUrl) imageUrl = pub.publicUrl;
          }
        }
      }
      const { error: galUpErr } = await sb.from('gallery').upsert([
        {
          slug: g.id,
          title: g.title,
          title_mr: g.title_mr,
          title_hi: g.title_hi,
          category: g.category,
          image_url: imageUrl,
          description: g.description,
          description_mr: g.description_mr,
          description_hi: g.description_hi,
          date: g.date,
        },
      ], { onConflict: 'slug' });
      if (galUpErr) console.error('   gallery upsert ERR:', galUpErr.message);
    }
    console.log('   gallery table exists & seeded with Supabase Storage URLs!');
  } else {
    console.log('   gallery table missing:', galErr.message);
  }

  const { error: mlaErr } = await sb.from('mla_initiatives').select('id').limit(1);
  if (!mlaErr) {
    const mlaJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'mla-initiatives.json'), 'utf8'));
    for (const section of ['vikasKame', 'chaluKame', 'yojana', 'newProjects']) {
      const list = mlaJson[section] || [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        let imgUrl = item.image_url || '';
        if (imgUrl && imgUrl.startsWith('/images/yojana/')) {
          const localFile = path.join(process.cwd(), 'public', imgUrl);
          if (fs.existsSync(localFile)) {
            const storagePath = `yojana/${path.basename(localFile)}`;
            const ext = path.extname(localFile).toLowerCase();
            const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
            const { error: upErr } = await sb.storage
              .from('gallery')
              .upload(storagePath, fs.readFileSync(localFile), { contentType: mime, upsert: true });
            if (!upErr) {
              const { data: pub } = sb.storage.from('gallery').getPublicUrl(storagePath);
              if (pub?.publicUrl) imgUrl = pub.publicUrl;
            }
          }
        }
        const { error: mlaUpErr } = await sb.from('mla_initiatives').upsert([
          { ...item, image_url: imgUrl, section, sort_order: i },
        ]);
        if (mlaUpErr) console.error('   mla_initiatives upsert ERR:', mlaUpErr.message);
      }
    }
    console.log('   mla_initiatives table exists & seeded!');
  } else {
    console.log('   mla_initiatives table missing:', mlaErr.message);
  }

  console.log('Supabase seed complete! Judge ID:', judgeUserId);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
