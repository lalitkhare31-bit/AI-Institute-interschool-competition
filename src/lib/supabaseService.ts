import { supabaseAdmin, isSupabaseAdminConfigured } from './supabaseClient';
import { initialCompetitionRounds, initialQuizQuestions } from './initialData';
import {
  Announcement,
  AuditLog,
  Certificate,
  CompetitionResult,
  CompetitionRound,
  CompetitionSettings,
  ConceptSubmission,
  Evaluation,
  GalleryItem,
  ImageSubmission,
  QuizAttempt,
  QuizQuestion,
  School,
  StudentRegistration,
} from '@/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return err.code === 'PGRST204' || err.code === '42703' || Boolean(err.message?.includes('column'));
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return err.code === 'PGRST205' || err.code === '42P01' || Boolean(err.message?.includes('schema cache'));
}

/**
 * Strip keys that are known to be optional extensions when a column doesn't exist yet.
 */
async function insertWithColumnFallback(
  table: string,
  payload: Record<string, unknown>,
  optionalKeys: string[]
) {
  if (!supabaseAdmin) return { data: null, error: new Error('Supabase admin not configured') };

  const firstAttempt = await supabaseAdmin.from(table).insert([payload] as any).select().single();
  if (!firstAttempt.error || !isMissingColumnError(firstAttempt.error)) {
    return firstAttempt;
  }

  const trimmed = { ...payload };
  for (const key of optionalKeys) {
    delete trimmed[key];
  }
  return supabaseAdmin.from(table).insert([trimmed] as any).select().single();
}

async function updateWithColumnFallback(
  table: string,
  id: string,
  payload: Record<string, unknown>,
  optionalKeys: string[]
) {
  if (!supabaseAdmin) return { data: null, error: new Error('Supabase admin not configured') };

  const firstAttempt = await supabaseAdmin.from(table).update(payload as any).eq('id', id).select().single();
  if (!firstAttempt.error || !isMissingColumnError(firstAttempt.error)) {
    return firstAttempt;
  }

  const trimmed = { ...payload };
  for (const key of optionalKeys) {
    delete trimmed[key];
  }
  return supabaseAdmin.from(table).update(trimmed as any).eq('id', id).select().single();
}

async function logAudit(entry: {
  actor_user_id?: string | null;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: string;
}) {
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return;
  try {
    await supabaseAdmin.from('audit_logs').insert([
      {
        actor_user_id: isUuid(entry.actor_user_id) ? entry.actor_user_id : null,
        actor_name: entry.actor_name,
        actor_role: entry.actor_role,
        action: entry.action,
        entity_type: entry.entity_type,
        entity_id: entry.entity_id,
        details: entry.details || '',
        timestamp: new Date().toISOString(),
      },
    ]);
  } catch (err) {
    console.warn('Supabase audit log error:', err);
  }
}

export async function resolveRoundUuid(roundIdOrNum: string | number = 'round-1'): Promise<string | null> {
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return null;
  const str = String(roundIdOrNum).trim();
  if (isUuid(str)) return str;

  const numMatch = str.match(/(\d+)/);
  const roundNumber = numMatch ? parseInt(numMatch[1], 10) : 1;

  const { data } = await supabaseAdmin
    .from('competition_rounds')
    .select('id')
    .eq('round_number', roundNumber)
    .maybeSingle();

  return data?.id || null;
}

export async function resolveSchoolUuid(schoolId?: string, schoolName?: string): Promise<School | null> {
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return null;

  if (isUuid(schoolId)) {
    const { data } = await supabaseAdmin.from('schools').select('*').eq('id', schoolId).maybeSingle();
    if (data) return data as School;
  }

  if (schoolName && schoolName.trim()) {
    const { data: matched } = await supabaseAdmin
      .from('schools')
      .select('*')
      .ilike('school_name', schoolName.trim())
      .limit(1)
      .maybeSingle();
    if (matched) return matched as School;
  }

  if (schoolId === 'school-1') {
    const { data: firstSchool } = await supabaseAdmin
      .from('schools')
      .select('*')
      .eq('verification_status', 'verified')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (firstSchool) return firstSchool as School;
  }

  // Fallback: create a new school entry if custom school_name was entered
  if (schoolName && schoolName.trim()) {
    const { data: created } = await supabaseAdmin
      .from('schools')
      .insert([
        {
          school_name: schoolName.trim(),
          village_or_town: 'Satana',
          taluka: 'Baglan',
          district: 'Nashik',
          state: 'Maharashtra',
          verification_status: 'verified',
        },
      ])
      .select()
      .single();
    if (created) return created as School;
  }

  return null;
}

export async function resolveStudentUuid(studentIdOrReg?: string): Promise<string | null> {
  if (!isSupabaseAdminConfigured || !supabaseAdmin || !studentIdOrReg) return null;
  if (isUuid(studentIdOrReg)) return studentIdOrReg;

  if (studentIdOrReg === 'student-1') {
    const { data: demo } = await supabaseAdmin
      .from('student_registrations')
      .select('id')
      .eq('registration_number', 'AIS-2026-1001')
      .maybeSingle();
    if (demo) return demo.id;

    const { data: first } = await supabaseAdmin
      .from('student_registrations')
      .select('id')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();
    return first?.id || null;
  }

  const { data: byReg } = await supabaseAdmin
    .from('student_registrations')
    .select('id')
    .eq('registration_number', studentIdOrReg)
    .maybeSingle();

  return byReg?.id || null;
}

function mapStudentRow(row: Record<string, any>): StudentRegistration {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const school = Array.isArray(row.schools) ? row.schools[0] : row.schools;
  return {
    id: row.id,
    registration_number: row.registration_number,
    user_id: row.user_id,
    full_name: row.full_name || profile?.full_name || 'Student Participant',
    school_id: row.school_id,
    school_name: row.school_name || school?.school_name || '',
    standard: row.standard,
    village_or_town: row.village_or_town || '',
    parent_name: row.parent_name,
    parent_contact: row.parent_contact || '',
    email: row.email || '',
    preferred_language: row.preferred_language || 'mr',
    guardian_consent_status: Boolean(row.guardian_consent_status),
    guardian_consent_date: row.guardian_consent_date || undefined,
    rules_accepted_at: row.rules_accepted_at,
    registration_status: row.registration_status || 'active',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const supabaseService = {
  isReady(): boolean {
    return isSupabaseAdminConfigured && Boolean(supabaseAdmin);
  },

  // ---------------- SETTINGS ----------------
  async getSettings(): Promise<CompetitionSettings | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('competition_settings')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return data as CompetitionSettings;
  },

  async updateSettings(
    partial: Partial<CompetitionSettings>,
    actorName = 'Admin'
  ): Promise<CompetitionSettings | null> {
    if (!supabaseAdmin) return null;

    const existing = await this.getSettings();
    const { id: _ignoredId, ...cleanPartial } = partial;
    const payload = {
      ...cleanPartial,
      updated_at: new Date().toISOString(),
    };

    let res;
    if (existing?.id) {
      res = await supabaseAdmin
        .from('competition_settings')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
    } else {
      res = await supabaseAdmin.from('competition_settings').insert([payload]).select().single();
    }

    if (res.error || !res.data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'UPDATE_COMPETITION_SETTINGS',
      entity_type: 'competition_settings',
      entity_id: res.data.id,
      details: 'Updated competition settings and banners in Supabase.',
    });

    return res.data as CompetitionSettings;
  },

  // ---------------- ROUNDS ----------------
  async getRounds(): Promise<CompetitionRound[] | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('competition_rounds')
      .select('*')
      .order('round_number', { ascending: true });

    if (error || !data || data.length === 0) return null;

    return data.map((row: any) => {
      const seed = initialCompetitionRounds.find((r) => r.round_number === row.round_number);
      return {
        ...row,
        title_mr: row.title_mr || seed?.title_mr,
        title_hi: row.title_hi || seed?.title_hi,
        instructions: Array.isArray(row.instructions) ? row.instructions : seed?.instructions || [],
      } as CompetitionRound;
    });
  },

  async getRound(roundNumber: number): Promise<CompetitionRound | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('competition_rounds')
      .select('*')
      .eq('round_number', roundNumber)
      .maybeSingle();

    if (error || !data) return null;
    const seed = initialCompetitionRounds.find((r) => r.round_number === data.round_number);
    return {
      ...data,
      title_mr: data.title_mr || seed?.title_mr,
      title_hi: data.title_hi || seed?.title_hi,
      instructions: Array.isArray(data.instructions) ? data.instructions : seed?.instructions || [],
    } as CompetitionRound;
  },

  async updateRound(
    id: string,
    partial: Partial<CompetitionRound>,
    actorName = 'Admin'
  ): Promise<CompetitionRound | null> {
    if (!supabaseAdmin) return null;
    const targetId = (await resolveRoundUuid(id)) || id;
    const { id: _ignoreId, created_at: _ignoreCreated, ...rest } = partial as any;
    const payload = { ...rest, updated_at: new Date().toISOString() };

    const { data, error } = await updateWithColumnFallback(
      'competition_rounds',
      targetId,
      payload,
      ['title_mr', 'title_hi']
    );

    if (error || !data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'UPDATE_COMPETITION_ROUND',
      entity_type: 'round',
      entity_id: data.id,
      details: `Round ${data.round_number} (${data.title}) updated.`,
    });

    return data as CompetitionRound;
  },

  // ---------------- QUIZ QUESTIONS & ATTEMPTS ----------------
  async getQuestions(roundIdOrNum = 'round-1', includeAnswers = false): Promise<QuizQuestion[] | null> {
    if (!supabaseAdmin) return null;
    const roundUuid = await resolveRoundUuid(roundIdOrNum);
    if (!roundUuid) return null;

    let query = supabaseAdmin
      .from('quiz_questions')
      .select('*')
      .eq('round_id', roundUuid);

    if (!includeAnswers) {
      query = query.eq('is_published', true);
    }

    const { data, error } = await query.order('display_order', { ascending: true });

    if (error || !data || data.length === 0) return null;

    return data.map((q: any) => {
      const seed = initialQuizQuestions.find((sq) => sq.display_order === q.display_order);
      return {
        ...q,
        question_text_mr: q.question_text_mr || seed?.question_text_mr,
        question_text_hi: q.question_text_hi || seed?.question_text_hi,
        correct_answer: includeAnswers ? q.correct_answer || [] : [],
        explanation: includeAnswers ? q.explanation : undefined,
      } as QuizQuestion;
    });
  },

  async saveQuestion(
    questionData: Omit<QuizQuestion, 'id'> & { id?: string },
    actorName = 'Admin'
  ): Promise<QuizQuestion | null> {
    if (!supabaseAdmin) return null;
    const roundUuid = (await resolveRoundUuid(questionData.round_id || 'round-1')) || questionData.round_id;

    const payload: Record<string, unknown> = {
      round_id: roundUuid,
      question_text: questionData.question_text,
      question_text_mr: questionData.question_text_mr,
      question_text_hi: questionData.question_text_hi,
      question_type: questionData.question_type || 'single',
      options: questionData.options || [],
      correct_answer: questionData.correct_answer || [],
      marks: Number(questionData.marks || 3),
      display_order: Number(questionData.display_order || 1),
      explanation: questionData.explanation || '',
      is_published: questionData.is_published ?? true,
    };

    const res =
      questionData.id && isUuid(questionData.id)
        ? await updateWithColumnFallback('quiz_questions', questionData.id, payload, [
            'question_text_mr',
            'question_text_hi',
          ])
        : await insertWithColumnFallback('quiz_questions', payload, [
            'question_text_mr',
            'question_text_hi',
          ]);

    if (res.error || !res.data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: isUuid(questionData.id) ? 'UPDATE_QUESTION' : 'CREATE_QUESTION',
      entity_type: 'quiz_question',
      entity_id: res.data.id,
      details: `Question #${res.data.display_order} saved in Supabase.`,
    });

    return res.data as QuizQuestion;
  },

  async deleteQuestion(questionId: string, actorName = 'Admin'): Promise<boolean> {
    if (!supabaseAdmin || !isUuid(questionId)) return false;
    const { error } = await supabaseAdmin.from('quiz_questions').delete().eq('id', questionId);
    if (error) return false;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'DELETE_QUESTION',
      entity_type: 'quiz_question',
      entity_id: questionId,
      details: `Deleted quiz question ${questionId}`,
    });
    return true;
  },

  async submitQuizAttempt(
    studentIdOrReg: string,
    roundIdOrNum: string,
    answers: Record<string, string[]>
  ): Promise<QuizAttempt | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(studentIdOrReg);
    const roundUuid = await resolveRoundUuid(roundIdOrNum);
    if (!studentUuid || !roundUuid) return null;

    const questions = await this.getQuestions(roundUuid, true);
    if (!questions) return null;

    let score = 0;
    let totalMarks = 0;

    questions.forEach((q) => {
      totalMarks += Number(q.marks);
      const selected = answers[q.id] || [];
      const correct = q.correct_answer || [];
      if (selected.length === correct.length && selected.every((v) => correct.includes(v))) {
        score += Number(q.marks);
      }
    });

    const student = await this.getStudent(studentUuid);

    const { data, error } = await supabaseAdmin
      .from('quiz_attempts')
      .insert([
        {
          student_id: studentUuid,
          round_id: roundUuid,
          started_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          submitted_at: new Date().toISOString(),
          score,
          total_marks: totalMarks,
          attempt_status: 'submitted',
          answers,
        },
      ])
      .select()
      .single();

    if (error || !data) return null;

    await logAudit({
      actor_user_id: student?.user_id,
      actor_name: student?.full_name || 'Student',
      actor_role: 'student',
      action: 'SUBMIT_QUIZ_ATTEMPT',
      entity_type: 'quiz_attempt',
      entity_id: data.id,
      details: `Score: ${score}/${totalMarks}`,
    });

    return {
      ...data,
      student_name: student?.full_name || 'Student',
    } as QuizAttempt;
  },

  async getStudentQuizAttempt(studentIdOrReg: string, roundIdOrNum = 'round-1'): Promise<QuizAttempt | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(studentIdOrReg);
    const roundUuid = await resolveRoundUuid(roundIdOrNum);
    if (!studentUuid || !roundUuid) return null;

    const { data, error } = await supabaseAdmin
      .from('quiz_attempts')
      .select('*')
      .eq('student_id', studentUuid)
      .eq('round_id', roundUuid)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    const student = await this.getStudent(studentUuid);
    return {
      ...data,
      student_name: student?.full_name || 'Student',
    } as QuizAttempt;
  },

  // ---------------- STUDENTS ----------------
  async getStudents(schoolIdFilter?: string): Promise<StudentRegistration[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('student_registrations')
      .select('*, profiles(full_name), schools(school_name)')
      .order('created_at', { ascending: false });

    if (schoolIdFilter) {
      const resolvedSchool = await resolveSchoolUuid(schoolIdFilter);
      if (resolvedSchool) {
        query = query.eq('school_id', resolvedSchool.id);
      } else if (isUuid(schoolIdFilter)) {
        query = query.eq('school_id', schoolIdFilter);
      }
    }

    const { data, error } = await query;
    if (error || !data) return null;
    return data.map(mapStudentRow);
  },

  async getStudent(idOrReg: string): Promise<StudentRegistration | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(idOrReg);
    if (!studentUuid) return null;

    const { data, error } = await supabaseAdmin
      .from('student_registrations')
      .select('*, profiles(full_name), schools(school_name)')
      .eq('id', studentUuid)
      .maybeSingle();

    if (error || !data) return null;
    return mapStudentRow(data);
  },

  async updateStudent(
    studentIdOrReg: string,
    updates: Partial<StudentRegistration>,
    actorName = 'Admin'
  ): Promise<StudentRegistration | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(studentIdOrReg);
    if (!studentUuid) return null;

    const existing = await this.getStudent(studentUuid);
    if (!existing) return null;

    let resolvedSchoolId = existing.school_id;
    let resolvedSchoolName = updates.school_name ?? existing.school_name;
    if (updates.school_id || updates.school_name) {
      const sch = await resolveSchoolUuid(updates.school_id, updates.school_name);
      if (sch) {
        resolvedSchoolId = sch.id;
        resolvedSchoolName = sch.school_name;
      }
    }

    const now = new Date().toISOString();
    const payload: Record<string, unknown> = {
      school_id: resolvedSchoolId,
      school_name: resolvedSchoolName,
      full_name: updates.full_name?.trim() || existing.full_name,
      standard: updates.standard || existing.standard,
      village_or_town: updates.village_or_town ?? existing.village_or_town,
      parent_name: updates.parent_name?.trim() || existing.parent_name,
      parent_contact: updates.parent_contact ?? existing.parent_contact,
      email: updates.email ?? existing.email ?? '',
      preferred_language: updates.preferred_language || existing.preferred_language,
      guardian_consent_status:
        updates.guardian_consent_status !== undefined
          ? Boolean(updates.guardian_consent_status)
          : existing.guardian_consent_status,
      registration_status: updates.registration_status || existing.registration_status,
      updated_at: now,
    };

    const { data, error } = await updateWithColumnFallback(
      'student_registrations',
      studentUuid,
      payload,
      ['full_name', 'school_name', 'email']
    );

    if (error || !data) return null;

    // Keep linked profile in sync
    if (existing.user_id && isUuid(existing.user_id)) {
      await supabaseAdmin
        .from('profiles')
        .update({
          full_name: payload.full_name as string,
          preferred_language: payload.preferred_language as string,
          phone: payload.parent_contact as string,
          updated_at: now,
        })
        .eq('id', existing.user_id);
    }

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'UPDATE_STUDENT_RECORD',
      entity_type: 'student',
      entity_id: studentUuid,
      details: `Updated student ${payload.full_name} (${existing.registration_number})`,
    });

    return {
      ...data,
      full_name: payload.full_name as string,
      school_name: resolvedSchoolName || '',
      email: payload.email as string,
    } as StudentRegistration;
  },

  async deleteStudent(studentIdOrReg: string, actorName = 'Admin'): Promise<boolean> {
    if (!supabaseAdmin) return false;
    const studentUuid = await resolveStudentUuid(studentIdOrReg);
    if (!studentUuid) return false;

    const existing = await this.getStudent(studentUuid);
    const { error } = await supabaseAdmin.from('student_registrations').delete().eq('id', studentUuid);
    if (error) return false;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'DELETE_STUDENT_RECORD',
      entity_type: 'student',
      entity_id: studentUuid,
      details: `Removed student ${existing?.full_name || studentUuid}`,
    });
    return true;
  },

  async registerStudent(input: {
    full_name: string;
    school_id?: string;
    school_name?: string;
    standard: '8' | '9' | '10';
    village_or_town?: string;
    parent_name: string;
    parent_contact?: string;
    email?: string;
    preferred_language?: 'en' | 'mr' | 'hi';
    guardian_consent_status: boolean;
  }): Promise<StudentRegistration | null> {
    if (!supabaseAdmin) return null;

    const school = await resolveSchoolUuid(input.school_id, input.school_name);
    if (!school) return null;

    const cleanEmail =
      input.email?.trim() ||
      `student.${Date.now()}.${Math.floor(Math.random() * 1000)}@students.aiinstitutesatana.edu.in`;

    // 1. Create Supabase Auth user & profile so FK user_id -> profiles.id succeeds
    const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password: `AIS#${Math.random().toString(36).slice(2, 10)}2026`,
      email_confirm: true,
      user_metadata: {
        full_name: input.full_name.trim(),
        role: 'student',
      },
    });

    if (authErr || !authData.user) {
      console.warn('Supabase student auth create error:', authErr?.message);
      return null;
    }

    const userId = authData.user.id;
    const preferredLang = input.preferred_language || 'mr';

    const { error: profileErr } = await supabaseAdmin.from('profiles').upsert([
      {
        id: userId,
        full_name: input.full_name.trim(),
        role: 'student',
        preferred_language: preferredLang,
        phone: input.parent_contact || '',
      },
    ]);

    if (profileErr) {
      console.warn('Supabase student profile error:', profileErr.message);
      return null;
    }

    // 2. Generate registration number
    const { count } = await supabaseAdmin
      .from('student_registrations')
      .select('*', { count: 'exact', head: true });
    const nextNum = (count || 0) + 1;
    const regNum = `AIS-2026-${input.standard}${String(nextNum).padStart(3, '0')}`;

    const now = new Date().toISOString();
    const insertPayload: Record<string, unknown> = {
      registration_number: regNum,
      user_id: userId,
      school_id: school.id,
      full_name: input.full_name.trim(),
      school_name: school.school_name,
      email: input.email?.trim() || '',
      standard: input.standard,
      village_or_town: input.village_or_town || school.village_or_town || 'Satana',
      parent_name: input.parent_name.trim(),
      parent_contact: input.parent_contact || '',
      preferred_language: preferredLang,
      guardian_consent_status: true,
      guardian_consent_date: now,
      rules_accepted_at: now,
      registration_status: 'active',
    };

    const { data: inserted, error: insertErr } = await insertWithColumnFallback(
      'student_registrations',
      insertPayload,
      ['full_name', 'school_name', 'email']
    );

    if (insertErr || !inserted) {
      console.warn('Supabase student_registrations insert error:', insertErr?.message);
      return null;
    }

    // 3. Record guardian consent & audit log
    await supabaseAdmin.from('consent_records').insert([
      {
        student_id: inserted.id,
        consent_type: 'guardian_competition_participation',
        consent_status: true,
        recorded_at: now,
        policy_version: '2026.1',
      },
    ]);

    await logAudit({
      actor_user_id: userId,
      actor_name: input.full_name.trim(),
      actor_role: 'student',
      action: 'STUDENT_REGISTRATION',
      entity_type: 'student',
      entity_id: inserted.id,
      details: `Registered ${input.full_name.trim()} (${regNum}) for ${school.school_name}`,
    });

    return {
      ...inserted,
      full_name: input.full_name.trim(),
      school_name: school.school_name,
      email: input.email?.trim() || '',
    } as StudentRegistration;
  },

  async updateStudentConsent(studentIdOrReg: string, consent: boolean): Promise<StudentRegistration | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(studentIdOrReg);
    if (!studentUuid) return null;

    const now = new Date().toISOString();
    const { data, error } = await supabaseAdmin
      .from('student_registrations')
      .update({
        guardian_consent_status: consent,
        guardian_consent_date: now,
        updated_at: now,
      })
      .eq('id', studentUuid)
      .select('*, profiles(full_name), schools(school_name)')
      .single();

    if (error || !data) return null;

    await supabaseAdmin.from('consent_records').insert([
      {
        student_id: studentUuid,
        consent_type: 'guardian_consent_update',
        consent_status: consent,
        recorded_at: now,
        policy_version: '2026.1',
      },
    ]);

    return mapStudentRow(data);
  },

  // ---------------- SUBMISSIONS (ROUND 2 & 3) ----------------
  async getImageSubmissions(studentIdFilter?: string): Promise<ImageSubmission[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('image_submissions')
      .select('*, student_registrations(id, standard, profiles(full_name), schools(school_name))')
      .order('submitted_at', { ascending: false });

    if (studentIdFilter) {
      const studentUuid = await resolveStudentUuid(studentIdFilter);
      if (studentUuid) {
        query = query.eq('student_id', studentUuid);
      }
    }

    const { data, error } = await query;
    if (error || !data) return null;

    return data.map((row: any) => {
      const stu = Array.isArray(row.student_registrations)
        ? row.student_registrations[0]
        : row.student_registrations;
      const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
      const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;
      return {
        ...row,
        student_name: row.student_name || prof?.full_name || 'Student Participant',
        school_name: row.school_name || sch?.school_name || 'Satana High School',
        standard: row.standard || stu?.standard || '10',
      } as ImageSubmission;
    });
  },

  async addImageSubmission(input: {
    student_id: string;
    student_name?: string;
    school_name?: string;
    standard?: string;
    round_id?: string;
    title: string;
    description?: string;
    prompt_text: string;
    ai_tool?: string;
    creative_idea?: string;
    image_url: string;
  }): Promise<ImageSubmission | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(input.student_id);
    const roundUuid = await resolveRoundUuid(input.round_id || 'round-2');
    if (!studentUuid || !roundUuid) return null;

    const student = await this.getStudent(studentUuid);
    const payload: Record<string, unknown> = {
      student_id: studentUuid,
      round_id: roundUuid,
      student_name: student?.full_name || input.student_name || 'Student Participant',
      school_name: student?.school_name || input.school_name || 'Satana High School',
      standard: student?.standard || input.standard || '10',
      title: input.title.trim(),
      description: input.description || '',
      prompt_text: input.prompt_text.trim(),
      ai_tool: input.ai_tool || 'AI Image Tool',
      creative_idea: input.creative_idea || '',
      image_url: input.image_url,
      submission_status: 'under_review',
      declaration_accepted: true,
    };

    const { data, error } = await insertWithColumnFallback('image_submissions', payload, [
      'student_name',
      'school_name',
      'standard',
    ]);
    if (error || !data) return null;

    await logAudit({
      actor_user_id: student?.user_id,
      actor_name: student?.full_name || input.student_name || 'Student',
      actor_role: 'student',
      action: 'SUBMIT_IMAGE_CHALLENGE',
      entity_type: 'image_submission',
      entity_id: data.id,
      details: `Artwork submitted: ${data.title}`,
    });

    return {
      ...data,
      student_name: student?.full_name || input.student_name || 'Student Participant',
      school_name: student?.school_name || input.school_name || 'Satana High School',
      standard: student?.standard || input.standard || '10',
    } as ImageSubmission;
  },

  async getConceptSubmissions(studentIdFilter?: string): Promise<ConceptSubmission[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('concept_submissions')
      .select('*, student_registrations(id, standard, profiles(full_name), schools(school_name))')
      .order('submitted_at', { ascending: false });

    if (studentIdFilter) {
      const studentUuid = await resolveStudentUuid(studentIdFilter);
      if (studentUuid) {
        query = query.eq('student_id', studentUuid);
      }
    }

    const { data, error } = await query;
    if (error || !data) return null;

    return data.map((row: any) => {
      const stu = Array.isArray(row.student_registrations)
        ? row.student_registrations[0]
        : row.student_registrations;
      const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
      const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;
      return {
        ...row,
        student_name: row.student_name || prof?.full_name || 'Student Participant',
        school_name: row.school_name || sch?.school_name || 'Satana High School',
        standard: row.standard || stu?.standard || '10',
      } as ConceptSubmission;
    });
  },

  async addConceptSubmission(input: {
    student_id: string;
    student_name?: string;
    school_name?: string;
    standard?: string;
    round_id?: string;
    project_title: string;
    problem_statement: string;
    target_community?: string;
    proposed_solution: string;
    methodology?: string;
    required_data?: string;
    expected_impact?: string;
    responsible_ai_notes?: string;
    feasibility_notes?: string;
    attachment_url?: string;
  }): Promise<ConceptSubmission | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(input.student_id);
    const roundUuid = await resolveRoundUuid(input.round_id || 'round-3');
    if (!studentUuid || !roundUuid) return null;

    const student = await this.getStudent(studentUuid);
    const payload: Record<string, unknown> = {
      student_id: studentUuid,
      round_id: roundUuid,
      student_name: student?.full_name || input.student_name || 'Student Participant',
      school_name: student?.school_name || input.school_name || 'Satana High School',
      standard: student?.standard || input.standard || '10',
      project_title: input.project_title.trim(),
      problem_statement: input.problem_statement.trim(),
      target_community: input.target_community || 'Local Community / Farmers',
      proposed_solution: input.proposed_solution.trim(),
      methodology: input.methodology || '',
      required_data: input.required_data || '',
      expected_impact: input.expected_impact || '',
      responsible_ai_notes: input.responsible_ai_notes || '',
      feasibility_notes: input.feasibility_notes || '',
      attachment_url: input.attachment_url || '',
      submission_status: 'under_review',
      declaration_accepted: true,
    };

    const { data, error } = await insertWithColumnFallback('concept_submissions', payload, [
      'student_name',
      'school_name',
      'standard',
    ]);
    if (error || !data) return null;

    await logAudit({
      actor_user_id: student?.user_id,
      actor_name: student?.full_name || input.student_name || 'Student',
      actor_role: 'student',
      action: 'SUBMIT_CONCEPT_CHALLENGE',
      entity_type: 'concept_submission',
      entity_id: data.id,
      details: `Project submitted: ${data.project_title}`,
    });

    return {
      ...data,
      student_name: student?.full_name || input.student_name || 'Student Participant',
      school_name: student?.school_name || input.school_name || 'Satana High School',
      standard: student?.standard || input.standard || '10',
    } as ConceptSubmission;
  },

  // ---------------- EVALUATIONS ----------------
  async getEvaluations(): Promise<Evaluation[] | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('evaluations')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false });

    if (error || !data) return null;
    return data.map((row: any) => {
      const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      return {
        ...row,
        evaluator_name: row.evaluator_name || prof?.full_name || 'Competition Judge',
      } as Evaluation;
    });
  },

  async saveEvaluation(input: {
    submission_id: string;
    round_number: 2 | 3;
    evaluator_id?: string;
    evaluator_name?: string;
    criterion_scores: Record<string, number>;
    total_score: number;
    feedback?: string;
  }): Promise<Evaluation | null> {
    if (!supabaseAdmin) return null;
    if (!isUuid(input.submission_id)) return null;

    let evaluatorUuid = isUuid(input.evaluator_id) ? input.evaluator_id : null;
    if (!evaluatorUuid) {
      const { data: judgeProfile } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .in('role', ['judge', 'admin'])
        .limit(1)
        .maybeSingle();
      evaluatorUuid = judgeProfile?.id || null;
    }
    if (!evaluatorUuid) return null;

    const payload: Record<string, unknown> = {
      submission_id: input.submission_id,
      round_number: input.round_number,
      evaluator_id: evaluatorUuid,
      evaluator_name: input.evaluator_name || 'Dr. Sunita Deshmukh',
      criterion_scores: input.criterion_scores || {},
      total_score: Number(input.total_score),
      feedback: input.feedback || '',
      evaluation_status: 'finalized',
    };

    const { data, error } = await insertWithColumnFallback('evaluations', payload, ['evaluator_name']);
    if (error || !data) return null;

    // Update target submission score
    const subTable = input.round_number === 2 ? 'image_submissions' : 'concept_submissions';
    await supabaseAdmin
      .from(subTable)
      .update({
        score: Number(input.total_score),
        judge_feedback: input.feedback || '',
        submission_status: 'evaluated',
      })
      .eq('id', input.submission_id);

    await logAudit({
      actor_user_id: evaluatorUuid,
      actor_name: input.evaluator_name || 'Judge',
      actor_role: 'judge',
      action: 'EVALUATE_SUBMISSION',
      entity_type: input.round_number === 2 ? 'image_submission' : 'concept_submission',
      entity_id: input.submission_id,
      details: `Awarded score: ${input.total_score}`,
    });

    return {
      ...data,
      evaluator_name: input.evaluator_name || 'Dr. Sunita Deshmukh',
    } as Evaluation;
  },

  // ---------------- RESULTS ----------------
  async getResults(roundNumber?: number, includeDrafts = false): Promise<CompetitionResult[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('results')
      .select('*, student_registrations(standard, profiles(full_name), schools(school_name))')
      .order('rank', { ascending: true });

    if (!includeDrafts) {
      query = query.eq('result_status', 'published');
    }
    if (roundNumber) {
      query = query.eq('round_number', roundNumber);
    }

    const { data, error } = await query;
    if (error || !data) return null;

    return data.map((row: any) => {
      const stu = Array.isArray(row.student_registrations)
        ? row.student_registrations[0]
        : row.student_registrations;
      const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
      const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;
      return {
        ...row,
        student_name: row.student_name || prof?.full_name || 'Student Participant',
        school_name: row.school_name || sch?.school_name || 'Satana High School',
        standard: row.standard || stu?.standard || '10',
      } as CompetitionResult;
    });
  },

  async publishResult(resultId: string, actorName = 'Admin'): Promise<CompetitionResult | null> {
    if (!supabaseAdmin || !isUuid(resultId)) return null;

    const now = new Date().toISOString();
    const { data, error } = await supabaseAdmin
      .from('results')
      .update({ result_status: 'published', published_at: now })
      .eq('id', resultId)
      .select('*, student_registrations(standard, profiles(full_name), schools(school_name))')
      .single();

    if (error || !data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'PUBLISH_RESULT',
      entity_type: 'result',
      entity_id: resultId,
      details: `Published result ${resultId}`,
    });

    const stu = Array.isArray(data.student_registrations)
      ? data.student_registrations[0]
      : data.student_registrations;
    const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
    const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;

    return {
      ...data,
      student_name: data.student_name || prof?.full_name || 'Student',
      school_name: data.school_name || sch?.school_name || '',
      standard: data.standard || stu?.standard || '10',
    } as CompetitionResult;
  },

  async saveResult(
    input: Partial<CompetitionResult> & { id?: string },
    actorName = 'Admin'
  ): Promise<CompetitionResult | null> {
    if (!supabaseAdmin) return null;

    let studentUuid = input.student_id ? await resolveStudentUuid(input.student_id) : null;
    if (!studentUuid) {
      const { data: firstStudent } = await supabaseAdmin
        .from('student_registrations')
        .select('id')
        .limit(1)
        .maybeSingle();
      studentUuid = firstStudent?.id || null;
    }
    if (!studentUuid) return null;

    const now = new Date().toISOString();
    const status = input.result_status || 'published';
    const payload: Record<string, unknown> = {
      student_id: studentUuid,
      student_name: input.student_name?.trim() || 'Student Participant',
      school_name: input.school_name?.trim() || 'Satana High School',
      standard: input.standard || '10',
      round_number: Number(input.round_number || 1),
      score: Number(input.score ?? 0),
      max_score: Number(input.max_score ?? 30),
      rank: input.rank !== undefined && input.rank !== null ? Number(input.rank) : 1,
      award: input.award?.trim() || '',
      result_status: status,
      published_at: status === 'published' ? input.published_at || now : null,
    };

    const res =
      input.id && isUuid(input.id)
        ? await updateWithColumnFallback('results', input.id, payload, [
            'student_name',
            'school_name',
            'standard',
          ])
        : await insertWithColumnFallback('results', payload, [
            'student_name',
            'school_name',
            'standard',
          ]);

    if (res.error || !res.data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: input.id && isUuid(input.id) ? 'UPDATE_RESULT' : 'CREATE_RESULT',
      entity_type: 'result',
      entity_id: res.data.id,
      details: `Saved result for ${payload.student_name} (Rank #${payload.rank}, Score ${payload.score}/${payload.max_score})`,
    });

    return {
      ...res.data,
      student_name: payload.student_name as string,
      school_name: payload.school_name as string,
      standard: payload.standard as string,
    } as CompetitionResult;
  },

  async deleteResult(resultId: string, actorName = 'Admin'): Promise<boolean> {
    if (!supabaseAdmin || !isUuid(resultId)) return false;
    const { error } = await supabaseAdmin.from('results').delete().eq('id', resultId);
    if (error) return false;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'DELETE_RESULT',
      entity_type: 'result',
      entity_id: resultId,
      details: `Deleted result ${resultId}`,
    });
    return true;
  },

  // ---------------- ANNOUNCEMENTS ----------------
  async getAnnouncements(onlyPublished = true): Promise<Announcement[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('announcements')
      .select('*')
      .order('published_at', { ascending: false });

    if (onlyPublished) {
      query = query.eq('publication_status', 'published');
    }

    const { data, error } = await query;
    if (error || !data) return null;
    return data as Announcement[];
  },

  async createAnnouncement(
    input: Omit<Announcement, 'id' | 'created_at'>,
    actorName = 'Admin'
  ): Promise<Announcement | null> {
    if (!supabaseAdmin) return null;

    const relatedUuid = input.related_round_id ? await resolveRoundUuid(input.related_round_id) : null;
    const payload: Record<string, unknown> = {
      title: input.title,
      title_mr: input.title_mr || '',
      title_hi: input.title_hi || '',
      content: input.content,
      content_mr: input.content_mr || '',
      content_hi: input.content_hi || '',
      priority: input.priority || 'normal',
      related_round_id: relatedUuid,
      publication_status: input.publication_status || 'published',
      published_at: input.published_at || new Date().toISOString(),
    };

    const { data, error } = await insertWithColumnFallback('announcements', payload, [
      'title_mr',
      'title_hi',
      'content_mr',
      'content_hi',
    ]);
    if (error || !data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'CREATE_ANNOUNCEMENT',
      entity_type: 'announcement',
      entity_id: data.id,
      details: `Announcement created: ${data.title}`,
    });

    return data as Announcement;
  },

  // ---------------- CERTIFICATES ----------------
  async getCertificates(studentIdFilter?: string): Promise<Certificate[] | null> {
    if (!supabaseAdmin) return null;

    let query = supabaseAdmin
      .from('certificates')
      .select('*, student_registrations(standard, profiles(full_name), schools(school_name))')
      .order('issued_at', { ascending: false });

    if (studentIdFilter) {
      const studentUuid = await resolveStudentUuid(studentIdFilter);
      if (studentUuid) {
        query = query.eq('student_id', studentUuid);
      }
    }

    const { data, error } = await query;
    if (error || !data) return null;

    return data.map((row: any) => {
      const stu = Array.isArray(row.student_registrations)
        ? row.student_registrations[0]
        : row.student_registrations;
      const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
      const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;
      return {
        ...row,
        student_name: row.student_name || prof?.full_name || 'Participant',
        school_name: row.school_name || sch?.school_name || 'Satana High School',
        standard: row.standard || stu?.standard || '10',
      } as Certificate;
    });
  },

  async getCertificateByNumber(certNumber: string): Promise<Certificate | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('certificates')
      .select('*, student_registrations(standard, profiles(full_name), schools(school_name))')
      .ilike('certificate_number', certNumber.trim())
      .maybeSingle();

    if (error || !data) return null;
    const stu = Array.isArray(data.student_registrations)
      ? data.student_registrations[0]
      : data.student_registrations;
    const prof = Array.isArray(stu?.profiles) ? stu.profiles[0] : stu?.profiles;
    const sch = Array.isArray(stu?.schools) ? stu.schools[0] : stu?.schools;
    return {
      ...data,
      student_name: data.student_name || prof?.full_name || 'Participant',
      school_name: data.school_name || sch?.school_name || 'Satana High School',
      standard: data.standard || stu?.standard || '10',
    } as Certificate;
  },

  async issueCertificate(
    input: {
      student_id: string;
      student_name?: string;
      school_name?: string;
      standard?: string;
      certificate_type?: Certificate['certificate_type'];
      title: string;
      description?: string;
    },
    actorName = 'Admin'
  ): Promise<Certificate | null> {
    if (!supabaseAdmin) return null;
    const studentUuid = await resolveStudentUuid(input.student_id);
    if (!studentUuid) return null;

    const student = await this.getStudent(studentUuid);
    const { count } = await supabaseAdmin
      .from('certificates')
      .select('*', { count: 'exact', head: true });
    const certNum = `AIS-CERT-2026-${String((count || 0) + 1).padStart(4, '0')}`;

    const payload: Record<string, unknown> = {
      certificate_number: certNum,
      student_id: studentUuid,
      student_name: student?.full_name || input.student_name || 'Participant',
      school_name: student?.school_name || input.school_name || 'Satana High School',
      standard: student?.standard || input.standard || '10',
      certificate_type: input.certificate_type || 'participation',
      title: input.title,
      description:
        input.description || 'Awarded for active participation in the Interschool AI Competition.',
      issued_at: new Date().toISOString(),
      verification_status: 'valid',
    };

    const { data, error } = await insertWithColumnFallback('certificates', payload, [
      'student_name',
      'school_name',
      'standard',
    ]);
    if (error || !data) return null;

    await logAudit({
      actor_name: actorName,
      actor_role: 'admin',
      action: 'ISSUE_CERTIFICATE',
      entity_type: 'certificate',
      entity_id: data.id,
      details: `Issued ${certNum} to ${payload.student_name}`,
    });

    return {
      ...data,
      student_name: payload.student_name as string,
      school_name: payload.school_name as string,
      standard: payload.standard as string,
    } as Certificate;
  },

  // ---------------- AUDIT LOGS ----------------
  async getAuditLogs(limit = 20): Promise<AuditLog[] | null> {
    if (!supabaseAdmin) return null;
    const { data, error } = await supabaseAdmin
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error || !data) return null;
    return data as AuditLog[];
  },

  // ---------------- GALLERY (supports table once created) ----------------
  async getGallery(category?: string): Promise<{ items: GalleryItem[]; tableMissing?: boolean }> {
    if (!supabaseAdmin) return { items: [], tableMissing: true };

    let query = supabaseAdmin.from('gallery').select('*').order('date', { ascending: false });
    if (category && category !== 'all') {
      query = query.ilike('category', category);
    }

    const { data, error } = await query;
    if (error) {
      if (isMissingTableError(error)) {
        return { items: [], tableMissing: true };
      }
      return { items: [] };
    }
    return { items: (data || []) as GalleryItem[], tableMissing: false };
  },

  async createGalleryItem(item: Omit<GalleryItem, 'id' | 'created_at'>): Promise<{
    item: GalleryItem | null;
    tableMissing?: boolean;
  }> {
    if (!supabaseAdmin) return { item: null, tableMissing: true };

    const { data, error } = await supabaseAdmin
      .from('gallery')
      .insert([
        {
          title: item.title,
          title_mr: item.title_mr || item.title,
          title_hi: item.title_hi || item.title,
          category: item.category || 'events',
          image_url: item.image_url,
          description: item.description || '',
          description_mr: item.description_mr || '',
          description_hi: item.description_hi || '',
          date: item.date || new Date().toISOString().split('T')[0],
        },
      ])
      .select()
      .single();

    if (error) {
      return { item: null, tableMissing: isMissingTableError(error) };
    }
    return { item: data as GalleryItem };
  },

  async updateGalleryItem(id: string, updates: Partial<GalleryItem>): Promise<{
    item: GalleryItem | null;
    tableMissing?: boolean;
  }> {
    if (!supabaseAdmin) return { item: null, tableMissing: true };
    const { id: _ignoreId, ...cleanUpdates } = updates as any;

    const { data, error } = await supabaseAdmin
      .from('gallery')
      .update(cleanUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return { item: null, tableMissing: isMissingTableError(error) };
    }
    return { item: data as GalleryItem };
  },

  async deleteGalleryItem(id: string): Promise<{ success: boolean; tableMissing?: boolean }> {
    if (!supabaseAdmin) return { success: false, tableMissing: true };
    const { error } = await supabaseAdmin.from('gallery').delete().eq('id', id);
    if (error) {
      return { success: false, tableMissing: isMissingTableError(error) };
    }
    return { success: true };
  },

  // ---------------- MLA INITIATIVES (supports table once created) ----------------
  async getMlaInitiatives(): Promise<{
    data: { vikasKame: any[]; chaluKame: any[]; yojana: any[]; newProjects: any[] } | null;
    tableMissing?: boolean;
  }> {
    if (!supabaseAdmin) return { data: null, tableMissing: true };
    const { data, error } = await supabaseAdmin
      .from('mla_initiatives')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      return { data: null, tableMissing: isMissingTableError(error) };
    }
    if (!data || data.length === 0) {
      return { data: null, tableMissing: false };
    }

    return {
      data: {
        vikasKame: data.filter((r) => r.section === 'vikasKame'),
        chaluKame: data.filter((r) => r.section === 'chaluKame'),
        yojana: data.filter((r) => r.section === 'yojana'),
        newProjects: data.filter((r) => r.section === 'newProjects'),
      },
      tableMissing: false,
    };
  },

  async upsertMlaInitiative(section: string, item: Record<string, any>) {
    if (!supabaseAdmin) return { item: null, tableMissing: true };
    const payload = {
      ...item,
      section,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabaseAdmin
      .from('mla_initiatives')
      .upsert([payload])
      .select()
      .single();

    if (error) {
      return { item: null, tableMissing: isMissingTableError(error) };
    }
    return { item: data };
  },

  async deleteMlaInitiative(id: string) {
    if (!supabaseAdmin) return { success: false, tableMissing: true };
    const { error } = await supabaseAdmin.from('mla_initiatives').delete().eq('id', id);
    if (error) {
      return { success: false, tableMissing: isMissingTableError(error) };
    }
    return { success: true };
  },

  // ---------------- STORAGE UPLOAD ----------------
  async uploadToBucket(
    bucket: string,
    fileName: string,
    buffer: Buffer,
    contentType: string
  ): Promise<string | null> {
    if (!supabaseAdmin) return null;
    try {
      const { error } = await supabaseAdmin.storage.from(bucket).upload(fileName, buffer, {
        contentType,
        upsert: true,
      });
      if (error) {
        console.warn(`Supabase storage upload to ${bucket} failed:`, error.message);
        return null;
      }
      const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(fileName);
      return data?.publicUrl || null;
    } catch (err) {
      console.warn('Supabase storage exception:', err);
      return null;
    }
  },
};
