import fs from 'fs';
import path from 'path';
import {
  School,
  CompetitionSettings,
  CompetitionRound,
  QuizQuestion,
  QuizAttempt,
  StudentRegistration,
  ImageSubmission,
  ConceptSubmission,
  Evaluation,
  CompetitionResult,
  Announcement,
  Certificate,
  AuditLog,
} from '@/types';
import {
  initialCompetitionSettings,
  initialSchools,
  initialCompetitionRounds,
  initialQuizQuestions,
  initialStudents,
  initialImageSubmissions,
  initialConceptSubmissions,
  initialAnnouncements,
  initialResults,
  initialCertificates,
  initialAuditLogs,
} from './initialData';

export interface DatabaseState {
  settings: CompetitionSettings;
  schools: School[];
  rounds: CompetitionRound[];
  questions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  students: StudentRegistration[];
  imageSubmissions: ImageSubmission[];
  conceptSubmissions: ConceptSubmission[];
  evaluations: Evaluation[];
  results: CompetitionResult[];
  announcements: Announcement[];
  certificates: Certificate[];
  auditLogs: AuditLog[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDbFile(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch {
      // ignore in read-only environments
    }
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialState: DatabaseState = {
      settings: initialCompetitionSettings,
      schools: initialSchools,
      rounds: initialCompetitionRounds,
      questions: initialQuizQuestions,
      quizAttempts: [],
      students: initialStudents,
      imageSubmissions: initialImageSubmissions,
      conceptSubmissions: initialConceptSubmissions,
      evaluations: [],
      results: initialResults,
      announcements: initialAnnouncements,
      certificates: initialCertificates,
      auditLogs: initialAuditLogs,
    };

    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2), 'utf-8');
      return initialState;
    } catch {
      return initialState;
    }
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error('Error reading db.json, falling back to initial data', err);
    return {
      settings: initialCompetitionSettings,
      schools: initialSchools,
      rounds: initialCompetitionRounds,
      questions: initialQuizQuestions,
      quizAttempts: [],
      students: initialStudents,
      imageSubmissions: initialImageSubmissions,
      conceptSubmissions: initialConceptSubmissions,
      evaluations: [],
      results: initialResults,
      announcements: initialAnnouncements,
      certificates: initialCertificates,
      auditLogs: initialAuditLogs,
    };
  }
}

function saveDbState(state: DatabaseState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write db.json:', err);
  }
}

// In-memory fallback if file system is immutable
let memoryState: DatabaseState | null = null;

function getState(): DatabaseState {
  if (typeof window !== 'undefined') {
    throw new Error('Database service should only be invoked on the server side');
  }
  try {
    return ensureDbFile();
  } catch {
    if (!memoryState) {
      memoryState = {
        settings: initialCompetitionSettings,
        schools: initialSchools,
        rounds: initialCompetitionRounds,
        questions: initialQuizQuestions,
        quizAttempts: [],
        students: initialStudents,
        imageSubmissions: initialImageSubmissions,
        conceptSubmissions: initialConceptSubmissions,
        evaluations: [],
        results: initialResults,
        announcements: initialAnnouncements,
        certificates: initialCertificates,
        auditLogs: initialAuditLogs,
      };
    }
    return memoryState;
  }
}

function updateState(updater: (state: DatabaseState) => void): DatabaseState {
  const current = getState();
  updater(current);
  saveDbState(current);
  return current;
}

export const dbService = {
  // SETTINGS
  getSettings(): CompetitionSettings {
    return getState().settings;
  },
  updateSettings(partial: Partial<CompetitionSettings>, actorName = 'Admin'): CompetitionSettings {
    let updated: CompetitionSettings = {} as CompetitionSettings;
    updateState((state) => {
      state.settings = { ...state.settings, ...partial, updated_at: new Date().toISOString() };
      updated = state.settings;
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-admin',
        actor_name: actorName,
        actor_role: 'admin',
        action: 'UPDATE_COMPETITION_SETTINGS',
        entity_type: 'competition_settings',
        entity_id: state.settings.id,
        details: 'Updated competition settings and banners.',
        timestamp: new Date().toISOString(),
      });
    });
    return updated;
  },

  // SCHOOLS
  getSchools(): School[] {
    return getState().schools;
  },
  getSchool(id: string): School | undefined {
    return getState().schools.find((s) => s.id === id);
  },
  addSchool(schoolData: Omit<School, 'id' | 'created_at' | 'updated_at'>): School {
    const newSchool: School = {
      ...schoolData,
      id: `school-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    updateState((state) => {
      state.schools.push(newSchool);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-system',
        actor_name: newSchool.coordinator_name || 'Coordinator',
        actor_role: 'coordinator',
        action: 'REGISTER_SCHOOL',
        entity_type: 'school',
        entity_id: newSchool.id,
        details: `School registered: ${newSchool.school_name}`,
        timestamp: new Date().toISOString(),
      });
    });
    return newSchool;
  },
  updateSchoolStatus(id: string, status: 'verified' | 'rejected' | 'pending', actorName = 'Admin'): School | undefined {
    let updated: School | undefined;
    updateState((state) => {
      const school = state.schools.find((s) => s.id === id);
      if (school) {
        school.verification_status = status;
        school.updated_at = new Date().toISOString();
        updated = school;
        state.auditLogs.unshift({
          id: `log-${Date.now()}`,
          actor_user_id: 'user-admin',
          actor_name: actorName,
          actor_role: 'admin',
          action: 'UPDATE_SCHOOL_STATUS',
          entity_type: 'school',
          entity_id: id,
          details: `School ${school.school_name} set to ${status}.`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    return updated;
  },

  // STUDENTS
  getStudents(): StudentRegistration[] {
    return getState().students;
  },
  getStudent(id: string): StudentRegistration | undefined {
    return getState().students.find((s) => s.id === id || s.user_id === id);
  },
  registerStudent(data: Omit<StudentRegistration, 'id' | 'registration_number' | 'created_at' | 'updated_at'>): StudentRegistration {
    const state = getState();
    const count = state.students.length + 1;
    const regNum = `AIS-2026-${data.standard}${String(count).padStart(3, '0')}`;

    const newStudent: StudentRegistration = {
      ...data,
      id: `student-${Date.now()}`,
      registration_number: regNum,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    updateState((s) => {
      s.students.unshift(newStudent);
      s.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: newStudent.user_id,
        actor_name: newStudent.full_name,
        actor_role: 'student',
        action: 'STUDENT_REGISTRATION',
        entity_type: 'student',
        entity_id: newStudent.id,
        details: `Student registered: ${newStudent.full_name} (${regNum})`,
        timestamp: new Date().toISOString(),
      });
    });
    return newStudent;
  },
  updateStudentConsent(studentId: string, consent: boolean): StudentRegistration | undefined {
    let updated: StudentRegistration | undefined;
    updateState((state) => {
      const student = state.students.find((s) => s.id === studentId);
      if (student) {
        student.guardian_consent_status = consent;
        student.guardian_consent_date = new Date().toISOString();
        student.updated_at = new Date().toISOString();
        updated = student;
      }
    });
    return updated;
  },
  updateStudent(id: string, partial: Partial<StudentRegistration>): StudentRegistration | undefined {
    let updated: StudentRegistration | undefined;
    updateState((state) => {
      const idx = state.students.findIndex((s) => s.id === id || s.registration_number === id);
      if (idx !== -1) {
        state.students[idx] = {
          ...state.students[idx],
          ...partial,
          updated_at: new Date().toISOString(),
        };
        updated = state.students[idx];
      }
    });
    return updated;
  },
  deleteStudent(id: string): boolean {
    let removed = false;
    updateState((state) => {
      const before = state.students.length;
      state.students = state.students.filter((s) => s.id !== id && s.registration_number !== id);
      removed = state.students.length < before;
    });
    return removed;
  },

  // COMPETITION ROUNDS
  getRounds(): CompetitionRound[] {
    return getState().rounds;
  },
  getRound(num: number): CompetitionRound | undefined {
    return getState().rounds.find((r) => r.round_number === num);
  },
  updateRound(id: string, partial: Partial<CompetitionRound>, actorName = 'Admin'): CompetitionRound | undefined {
    let updated: CompetitionRound | undefined;
    updateState((state) => {
      const r = state.rounds.find((x) => x.id === id);
      if (r) {
        Object.assign(r, partial);
        updated = r;
        state.auditLogs.unshift({
          id: `log-${Date.now()}`,
          actor_user_id: 'user-admin',
          actor_name: actorName,
          actor_role: 'admin',
          action: 'UPDATE_COMPETITION_ROUND',
          entity_type: 'round',
          entity_id: id,
          details: `Round ${r.round_number} (${r.title}) updated.`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    return updated;
  },

  // QUIZ QUESTIONS
  getQuestions(roundId = 'round-1', includeAnswers = false): QuizQuestion[] {
    const questions = getState().questions.filter((q) => q.round_id === roundId && q.is_published);
    if (!includeAnswers) {
      // Strip correct_answer to prevent client-side inspection leakage
      return questions.map((q) => ({
        ...q,
        correct_answer: [],
        explanation: undefined,
      }));
    }
    return questions;
  },
  saveQuestion(questionData: Omit<QuizQuestion, 'id'> & { id?: string }, actorName = 'Admin'): QuizQuestion {
    let saved: QuizQuestion = {} as QuizQuestion;
    updateState((state) => {
      if (questionData.id) {
        const idx = state.questions.findIndex((q) => q.id === questionData.id);
        if (idx !== -1) {
          state.questions[idx] = { ...state.questions[idx], ...questionData } as QuizQuestion;
          saved = state.questions[idx];
        } else {
          saved = { ...questionData } as QuizQuestion;
          state.questions.push(saved);
        }
      } else {
        saved = {
          ...questionData,
          id: `q-${Date.now()}`,
        } as QuizQuestion;
        state.questions.push(saved);
      }
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-admin',
        actor_name: actorName,
        actor_role: 'admin',
        action: questionData.id ? 'UPDATE_QUESTION' : 'CREATE_QUESTION',
        entity_type: 'quiz_question',
        entity_id: saved.id,
        details: `Question: ${(saved.question_text || '').slice(0, 40)}...`,
        timestamp: new Date().toISOString(),
      });
    });
    return saved;
  },
  deleteQuestion(id: string, actorName = 'Admin'): boolean {
    let removed = false;
    updateState((state) => {
      const before = state.questions.length;
      state.questions = state.questions.filter((q) => q.id !== id);
      removed = state.questions.length < before;
      if (removed) {
        state.auditLogs.unshift({
          id: `log-${Date.now()}`,
          actor_user_id: 'user-admin',
          actor_name: actorName,
          actor_role: 'admin',
          action: 'DELETE_QUESTION',
          entity_type: 'quiz_question',
          entity_id: id,
          details: `Deleted question ${id}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    return removed;
  },

  // QUIZ ATTEMPTS & EVALUATION
  submitQuizAttempt(studentId: string, roundId: string, answers: Record<string, string[]>): QuizAttempt {
    const state = getState();
    const student = state.students.find((s) => s.id === studentId || s.user_id === studentId);
    const questions = state.questions.filter((q) => q.round_id === roundId);

    let score = 0;
    let totalMarks = 0;

    questions.forEach((q) => {
      totalMarks += q.marks;
      const userSelected = answers[q.id] || [];
      const correct = q.correct_answer || [];

      // Check exact match for single or multiple choice
      if (
        userSelected.length === correct.length &&
        userSelected.every((val) => correct.includes(val))
      ) {
        score += q.marks;
      }
    });

    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      student_id: student?.id || studentId,
      student_name: student?.full_name || 'Student',
      round_id: roundId,
      started_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      submitted_at: new Date().toISOString(),
      score,
      total_marks: totalMarks,
      attempt_status: 'submitted',
      answers,
    };

    updateState((s) => {
      s.quizAttempts.push(attempt);
      s.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: student?.user_id || 'user-student',
        actor_name: attempt.student_name,
        actor_role: 'student',
        action: 'SUBMIT_QUIZ_ATTEMPT',
        entity_type: 'quiz_attempt',
        entity_id: attempt.id,
        details: `Score: ${score}/${totalMarks}`,
        timestamp: new Date().toISOString(),
      });
    });

    return attempt;
  },
  getStudentQuizAttempt(studentId: string, roundId = 'round-1'): QuizAttempt | undefined {
    return getState().quizAttempts.find(
      (a) => (a.student_id === studentId || a.student_id === `student-1`) && a.round_id === roundId
    );
  },

  // IMAGE SUBMISSIONS (ROUND 2)
  getImageSubmissions(): ImageSubmission[] {
    return getState().imageSubmissions;
  },
  addImageSubmission(submissionData: Omit<ImageSubmission, 'id' | 'submitted_at' | 'submission_status'>): ImageSubmission {
    const newSub: ImageSubmission = {
      ...submissionData,
      id: `img-sub-${Date.now()}`,
      submission_status: 'under_review',
      submitted_at: new Date().toISOString(),
    };
    updateState((state) => {
      state.imageSubmissions.unshift(newSub);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: newSub.student_id,
        actor_name: newSub.student_name,
        actor_role: 'student',
        action: 'SUBMIT_IMAGE_CHALLENGE',
        entity_type: 'image_submission',
        entity_id: newSub.id,
        details: `Artwork: ${newSub.title}`,
        timestamp: new Date().toISOString(),
      });
    });
    return newSub;
  },

  // CONCEPT SUBMISSIONS (ROUND 3)
  getConceptSubmissions(): ConceptSubmission[] {
    return getState().conceptSubmissions;
  },
  addConceptSubmission(conceptData: Omit<ConceptSubmission, 'id' | 'submitted_at' | 'submission_status'>): ConceptSubmission {
    const newConcept: ConceptSubmission = {
      ...conceptData,
      id: `concept-sub-${Date.now()}`,
      submission_status: 'under_review',
      submitted_at: new Date().toISOString(),
    };
    updateState((state) => {
      state.conceptSubmissions.unshift(newConcept);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: newConcept.student_id,
        actor_name: newConcept.student_name,
        actor_role: 'student',
        action: 'SUBMIT_CONCEPT_CHALLENGE',
        entity_type: 'concept_submission',
        entity_id: newConcept.id,
        details: `Project: ${newConcept.project_title}`,
        timestamp: new Date().toISOString(),
      });
    });
    return newConcept;
  },

  // EVALUATIONS (JUDGES)
  getEvaluations(): Evaluation[] {
    return getState().evaluations;
  },
  saveEvaluation(evalData: Omit<Evaluation, 'id' | 'created_at' | 'updated_at'>): Evaluation {
    let saved: Evaluation = {} as Evaluation;
    updateState((state) => {
      saved = {
        ...evalData,
        id: `eval-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.evaluations.push(saved);

      // Update the target submission's score
      if (evalData.round_number === 2) {
        const sub = state.imageSubmissions.find((s) => s.id === evalData.submission_id);
        if (sub) {
          sub.score = evalData.total_score;
          sub.judge_feedback = evalData.feedback;
          sub.submission_status = 'evaluated';
        }
      } else if (evalData.round_number === 3) {
        const sub = state.conceptSubmissions.find((s) => s.id === evalData.submission_id);
        if (sub) {
          sub.score = evalData.total_score;
          sub.judge_feedback = evalData.feedback;
          sub.submission_status = 'evaluated';
        }
      }

      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: evalData.evaluator_id,
        actor_name: evalData.evaluator_name,
        actor_role: 'judge',
        action: 'EVALUATE_SUBMISSION',
        entity_type: evalData.round_number === 2 ? 'image_submission' : 'concept_submission',
        entity_id: evalData.submission_id,
        details: `Awarded score: ${evalData.total_score}`,
        timestamp: new Date().toISOString(),
      });
    });
    return saved;
  },

  // RESULTS
  getResults(roundNumber?: number): CompetitionResult[] {
    const list = getState().results;
    if (roundNumber) {
      return list.filter((r) => r.round_number === roundNumber && r.result_status === 'published');
    }
    return list.filter((r) => r.result_status === 'published');
  },
  getAllResultsForAdmin(): CompetitionResult[] {
    return getState().results;
  },
  publishResult(resultId: string, actorName = 'Admin'): CompetitionResult | undefined {
    let updated: CompetitionResult | undefined;
    updateState((state) => {
      const res = state.results.find((r) => r.id === resultId);
      if (res) {
        res.result_status = 'published';
        res.published_at = new Date().toISOString();
        updated = res;
        state.auditLogs.unshift({
          id: `log-${Date.now()}`,
          actor_user_id: 'user-admin',
          actor_name: actorName,
          actor_role: 'admin',
          action: 'PUBLISH_RESULT',
          entity_type: 'result',
          entity_id: resultId,
          details: `Published rank ${res.rank} for ${res.student_name}`,
          timestamp: new Date().toISOString(),
        });
      }
    });
    return updated;
  },
  saveResult(input: Partial<CompetitionResult> & { id?: string }, actorName = 'Admin'): CompetitionResult {
    let saved: CompetitionResult = {} as CompetitionResult;
    updateState((state) => {
      if (input.id) {
        const idx = state.results.findIndex((r) => r.id === input.id);
        if (idx !== -1) {
          state.results[idx] = { ...state.results[idx], ...input } as CompetitionResult;
          saved = state.results[idx];
        } else {
          saved = { ...input } as CompetitionResult;
          state.results.push(saved);
        }
      } else {
        saved = {
          student_id: input.student_id || 'student-1',
          student_name: input.student_name || 'Student Participant',
          school_name: input.school_name || 'Satana High School',
          standard: input.standard || '10',
          round_number: (input.round_number as 1 | 2 | 3) || 1,
          score: Number(input.score ?? 0),
          max_score: Number(input.max_score ?? 30),
          rank: Number(input.rank ?? state.results.length + 1),
          award: input.award || '',
          result_status: input.result_status || 'published',
          published_at: new Date().toISOString(),
          id: `res-${Date.now()}`,
        };
        state.results.push(saved);
      }
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-admin',
        actor_name: actorName,
        actor_role: 'admin',
        action: input.id ? 'UPDATE_RESULT' : 'CREATE_RESULT',
        entity_type: 'result',
        entity_id: saved.id,
        details: `Saved result for ${saved.student_name}`,
        timestamp: new Date().toISOString(),
      });
    });
    return saved;
  },
  deleteResult(resultId: string): boolean {
    let removed = false;
    updateState((state) => {
      const before = state.results.length;
      state.results = state.results.filter((r) => r.id !== resultId);
      removed = state.results.length < before;
    });
    return removed;
  },

  // ANNOUNCEMENTS
  getAnnouncements(onlyPublished = true): Announcement[] {
    const list = getState().announcements;
    if (onlyPublished) {
      return list.filter((a) => a.publication_status === 'published');
    }
    return list;
  },
  createAnnouncement(data: Omit<Announcement, 'id' | 'created_at'>, actorName = 'Admin'): Announcement {
    const newAnn: Announcement = {
      ...data,
      id: `ann-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    updateState((state) => {
      state.announcements.unshift(newAnn);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-admin',
        actor_name: actorName,
        actor_role: 'admin',
        action: 'CREATE_ANNOUNCEMENT',
        entity_type: 'announcement',
        entity_id: newAnn.id,
        details: `Title: ${newAnn.title}`,
        timestamp: new Date().toISOString(),
      });
    });
    return newAnn;
  },

  // CERTIFICATES
  getCertificates(): Certificate[] {
    return getState().certificates;
  },
  getCertificate(number: string): Certificate | undefined {
    return getState().certificates.find(
      (c) => c.certificate_number.toLowerCase() === number.trim().toLowerCase()
    );
  },
  getStudentCertificates(studentId: string): Certificate[] {
    return getState().certificates.filter(
      (c) => c.student_id === studentId || c.student_id === 'student-1'
    );
  },
  issueCertificate(certData: Omit<Certificate, 'id' | 'certificate_number' | 'issued_at' | 'verification_status'>, actorName = 'Admin'): Certificate {
    const count = getState().certificates.length + 1;
    const certNum = `AIS-CERT-2026-${String(count).padStart(4, '0')}`;
    const newCert: Certificate = {
      ...certData,
      id: `cert-${Date.now()}`,
      certificate_number: certNum,
      issued_at: new Date().toISOString(),
      verification_status: 'valid',
    };
    updateState((state) => {
      state.certificates.unshift(newCert);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor_user_id: 'user-admin',
        actor_name: actorName,
        actor_role: 'admin',
        action: 'ISSUE_CERTIFICATE',
        entity_type: 'certificate',
        entity_id: newCert.id,
        details: `Issued ${newCert.certificate_number} to ${newCert.student_name}`,
        timestamp: new Date().toISOString(),
      });
    });
    return newCert;
  },

  // AUDIT LOGS
  getAuditLogs(): AuditLog[] {
    return getState().auditLogs;
  },
};
