'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { QuizAttempt, ImageSubmission, ConceptSubmission } from '@/types';
import {
  FileText,
  Palette,
  Lightbulb,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function StudentSubmissionsPage() {
  const { user, studentData } = useAuth();
  const studentId = studentData?.id || user?.id || 'student-1';

  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null);
  const [imageSub, setImageSub] = useState<ImageSubmission | null>(null);
  const [conceptSub, setConceptSub] = useState<ConceptSubmission | null>(null);

  useEffect(() => {
    fetch(`/api/quiz?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.attempt) setQuizAttempt(data.attempt);
      });

    fetch(`/api/submissions/image?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setImageSub(data[0]);
      });

    fetch(`/api/submissions/concept?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setConceptSub(data[0]);
      });
  }, [studentId]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          My Competition Submissions
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Track the status and judge evaluation for all 3 competition stages
        </p>
      </div>

      <div className="space-y-6">
        {/* Round 1 Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-800 text-xs font-bold">
                Round 1
              </span>
              <span className="text-xs font-bold text-slate-400">General AI Quiz</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">10 Multiple Choice Evaluation</h3>
            <p className="text-xs text-slate-600">
              {quizAttempt
                ? `Submitted on ${new Date(quizAttempt.submitted_at || quizAttempt.started_at).toLocaleDateString()} • Auto-evaluated`
                : 'Not attempted yet. Scheduled date to be announced.'}
            </p>
            {quizAttempt && (
              <p className="text-sm font-black text-blue-600 pt-1">
                Score: {quizAttempt.score} / {quizAttempt.total_marks} Marks
              </p>
            )}
          </div>

          <Link
            href="/student/round-1"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition text-center shrink-0"
          >
            {quizAttempt ? 'Review Quiz Score' : 'Take Quiz Now →'}
          </Link>
        </div>

        {/* Round 2 Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-purple-100 text-purple-800 text-xs font-bold">
                Round 2
              </span>
              <span className="text-xs font-bold text-slate-400">AI Image Challenge</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {imageSub ? imageSub.title : 'Rural Maharashtra Innovation Artwork'}
            </h3>
            <p className="text-xs text-slate-600">
              {imageSub
                ? `Submitted on ${new Date(imageSub.submitted_at).toLocaleDateString()} • Tool: ${imageSub.ai_tool}`
                : 'Deadline: To be announced soon'}
            </p>
            {imageSub && (
              <div className="pt-1">
                <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">
                  {imageSub.score ? `Jury Score: ${imageSub.score}/50 Pts` : 'Status: Under Jury Review'}
                </span>
                {imageSub.judge_feedback && (
                  <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                    &quot;{imageSub.judge_feedback}&quot;
                  </p>
                )}
              </div>
            )}
          </div>

          <Link
            href="/student/round-2"
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow transition text-center shrink-0"
          >
            {imageSub ? 'View Submitted Artwork' : 'Submit Artwork →'}
          </Link>
        </div>

        {/* Round 3 Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                Round 3
              </span>
              <span className="text-xs font-bold text-slate-400">AI Concept Challenge</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {conceptSub ? conceptSub.project_title : 'Real-World AI Concept Proposal'}
            </h3>
            <p className="text-xs text-slate-600">
              {conceptSub
                ? `Submitted on ${new Date(conceptSub.submitted_at).toLocaleDateString()}`
                : 'Deadline: To be announced soon'}
            </p>
            {conceptSub && (
              <div className="pt-1">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  {conceptSub.score ? `Jury Score: ${conceptSub.score}/100 Pts` : 'Status: Under Jury Review'}
                </span>
                {conceptSub.judge_feedback && (
                  <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                    &quot;{conceptSub.judge_feedback}&quot;
                  </p>
                )}
              </div>
            )}
          </div>

          <Link
            href="/student/round-3"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition text-center shrink-0"
          >
            {conceptSub ? 'View Concept Paper' : 'Submit Concept →'}
          </Link>
        </div>
      </div>
    </div>
  );
}
