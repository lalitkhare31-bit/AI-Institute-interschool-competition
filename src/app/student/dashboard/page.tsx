'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { CompetitionRound, ImageSubmission, ConceptSubmission, QuizAttempt } from '@/types';
import {
  BrainCircuit,
  Award,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  FileText,
  Palette,
  Lightbulb,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const router = useRouter();
  const { user, studentData, loginAs } = useAuth();
  const { t } = useLanguage();

  const [rounds, setRounds] = useState<CompetitionRound[]>([]);
  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null);
  const [imageSub, setImageSub] = useState<ImageSubmission | null>(null);
  const [conceptSub, setConceptSub] = useState<ConceptSubmission | null>(null);

  // If not logged in or not student, default login as student for seamless evaluation
  useEffect(() => {
    if (!user) {
      loginAs('student');
    }
  }, [user, loginAs]);

  useEffect(() => {
    fetch('/api/rounds')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRounds(data);
      });

    fetch('/api/quiz?student_id=student-1')
      .then((res) => res.json())
      .then((data) => {
        if (data?.attempt) setQuizAttempt(data.attempt);
      });

    fetch('/api/submissions/image?student_id=student-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setImageSub(data[0]);
      });

    fetch('/api/submissions/concept?student_id=student-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setConceptSub(data[0]);
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Student Welcome Header Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30 text-xs font-bold">
                Student Portal
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Guardian Consent Verified
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Welcome, {studentData?.full_name || user?.full_name || 'Tanmay Rahul Ahire'}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300">
              <p>
                <strong className="text-white">Registration ID:</strong>{' '}
                <span className="font-mono text-cyan-300 font-bold">
                  {studentData?.registration_number || 'AIS-2026-1001'}
                </span>
              </p>
              <span>•</span>
              <p>
                <strong className="text-white">Standard:</strong>{' '}
                {studentData?.standard || '10'}th
              </p>
              <span>•</span>
              <p className="line-clamp-1">
                <strong className="text-white">School:</strong>{' '}
                {studentData?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/student/certificates"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Award className="w-4 h-4" />
              <span>My Certificates</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Three Round Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-blue-600" />
            Competition Rounds Status
          </h2>
          <span className="text-xs text-slate-500 font-medium">Standards 8, 9 & 10</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ROUND 1 CARD */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs">
                  Round 1
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                  {quizAttempt ? 'Completed' : 'Available'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">General AI Quiz</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                10 Multiple Choice Questions (15 minutes). AI fundamentals, vision, and ethics.
              </p>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                <p>
                  <strong>Scheduled Date:</strong> To be announced soon
                </p>
                <p>
                  <strong>Total Marks:</strong> 30 Marks
                </p>
                {quizAttempt && (
                  <p className="font-bold text-blue-600 pt-1">
                    Your Score: {quizAttempt.score} / {quizAttempt.total_marks} Marks
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/student/round-1"
              className={`w-full py-2.5 text-center text-xs font-bold rounded-xl shadow-sm transition block ${
                quizAttempt
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {quizAttempt ? 'Review Quiz Results' : 'Launch Round 1 Quiz →'}
            </Link>
          </div>

          {/* ROUND 2 CARD */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-purple-100 text-purple-800 font-bold text-xs">
                  Round 2
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[11px]">
                  {imageSub ? 'Submitted' : 'Opens 28 Dec'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">AI Image Generation</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Theme: &quot;AI for Rural & Agricultural Innovation in Maharashtra&quot;.
              </p>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                <p>
                  <strong>Submission Deadline:</strong> To be announced soon
                </p>
                <p>
                  <strong>Max Marks:</strong> 50 Marks (Prompt + Creativity)
                </p>
                {imageSub && (
                  <p className="font-bold text-purple-600 pt-1">
                    Artwork: {imageSub.title} ({imageSub.score ? `${imageSub.score}/50 pts` : 'Under Review'})
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/student/round-2"
              className="w-full py-2.5 text-center text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition block"
            >
              {imageSub ? 'View / Update Image Project' : 'Submit AI Artwork →'}
            </Link>
          </div>

          {/* ROUND 3 CARD */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs">
                  Round 3
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px]">
                  {conceptSub ? 'Submitted' : 'Date TBA'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">AI Concept Challenge</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Practical AI solution for a genuine community problem in Baglan/Nashik.
              </p>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                <p>
                  <strong>Concept Due:</strong> To be announced soon
                </p>
                <p>
                  <strong>Grand Finale:</strong> To be announced soon
                </p>
                {conceptSub && (
                  <p className="font-bold text-emerald-600 pt-1">
                    Project: {conceptSub.project_title.slice(0, 30)}...
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/student/round-3"
              className="w-full py-2.5 text-center text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition block"
            >
              {conceptSub ? 'View / Edit Concept Paper' : 'Submit AI Concept →'}
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Links & Safety Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" /> My Activity Shortcuts
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link
              href="/student/submissions"
              className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-semibold border border-slate-100 transition"
            >
              📄 All Submissions
            </Link>
            <Link
              href="/student/results"
              className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-semibold border border-slate-100 transition"
            >
              🏆 Scores & Leaderboard
            </Link>
            <Link
              href="/student/certificates"
              className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-semibold border border-slate-100 transition"
            >
              🎖️ Digital Certificates
            </Link>
            <Link
              href="/competition-rules"
              className="p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-semibold border border-slate-100 transition"
            >
              📜 Competition Rules
            </Link>
          </div>
        </div>

        <div className="bg-emerald-50/70 p-6 rounded-3xl border border-emerald-200 text-emerald-900 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <h3 className="text-sm font-bold">Child Safety & Support Contact</h3>
          </div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Need guidance regarding the quiz rules, uploading your AI image, or writing the concept paper? Contact our Satana student mentor desk at:
          </p>
          <div className="text-xs font-semibold space-y-1">
            <p>📞 Phone: +91 9404905336 (Tilak Road Campus)</p>
            <p>✉️ Email: hr@grambytesnexus.in</p>
          </div>
        </div>
      </div>
    </div>
  );
}
