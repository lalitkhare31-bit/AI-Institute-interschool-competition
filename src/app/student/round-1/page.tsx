'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { QuizQuestion, QuizAttempt } from '@/types';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Award,
  RotateCcw,
  ShieldAlert,
  BrainCircuit,
  FileCheck,
} from 'lucide-react';

export default function StudentRound1QuizPage() {
  const { user, studentData } = useAuth();
  const { language } = useLanguage();

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [existingAttempt, setExistingAttempt] = useState<QuizAttempt | null>(null);

  // Quiz state
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedAttempt, setCompletedAttempt] = useState<QuizAttempt | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const studentId = studentData?.id || user?.id || 'student-1';

  useEffect(() => {
    // Check if student already attempted
    fetch(`/api/quiz?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.attempt) {
          setExistingAttempt(data.attempt);
        }
      });

    // Fetch quiz questions
    fetch('/api/quiz?round_id=round-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setQuestions(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [studentId]);

  // Countdown timer
  useEffect(() => {
    if (!quizStarted || completedAttempt || existingAttempt) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, completedAttempt, existingAttempt]);

  const handleSelectOption = (questionId: string, optionId: string, isMultiple = false) => {
    setAnswers((prev) => {
      if (!isMultiple) {
        return { ...prev, [questionId]: [optionId] };
      }
      const current = prev[questionId] || [];
      if (current.includes(optionId)) {
        return { ...prev, [questionId]: current.filter((x) => x !== optionId) };
      } else {
        return { ...prev, [questionId]: [...current, optionId] };
      }
    });
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          round_id: 'round-1',
          answers,
        }),
      });
      const data = await res.json();
      setCompletedAttempt(data);
      setShowSubmitModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center text-slate-500">
        Loading Round 1 General AI Quiz...
      </div>
    );
  }

  // View Results screen if attempt completed
  const activeResult = completedAttempt || existingAttempt;
  if (activeResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mx-auto">
            <Award className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Round 1 Attempt Recorded
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              General AI Quiz Evaluation
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Participant: {activeResult.student_name}
            </p>
          </div>

          {/* Score Display Card */}
          <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl border border-blue-100 max-w-sm mx-auto space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Score</p>
            <p className="text-4xl font-black text-blue-600">
              {activeResult.score}{' '}
              <span className="text-xl font-normal text-slate-500">/ {activeResult.total_marks}</span>
            </p>
            <p className="text-xs font-semibold text-emerald-600">
              Percentage: {Math.round((activeResult.score / activeResult.total_marks) * 100)}%
            </p>
          </div>

          <div className="text-xs text-slate-500 max-w-md mx-auto space-y-1">
            <p>Official round results will be announced on <strong>22 December 2026</strong>.</p>
            <p>High scorers qualify for Round 2: AI Image Generation Challenge.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/student/dashboard"
              className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition text-center"
            >
              Return to Student Dashboard
            </Link>
            <Link
              href="/competition/round-2"
              className="py-3 px-6 bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold text-xs rounded-xl transition text-center border border-purple-200"
            >
              Preview Round 2 Details →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Instructions screen before quiz starts
  if (!quizStarted) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Round 1 • 15 Dec 2026
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              General AI Quiz Instructions
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Please read the rules carefully before starting the 15-minute countdown.
            </p>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs space-y-2">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-700" /> Important Rules:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-1 text-amber-800">
              <li>Total Questions: 10 Questions (3 marks each, Total 30 Marks).</li>
              <li>Duration: Strictly 15 minutes. Once started, the timer cannot be paused.</li>
              <li>You may navigate freely between questions using the numbers at the bottom.</li>
              <li>Answers are recorded dynamically. If the timer reaches 00:00, responses will auto-submit.</li>
            </ul>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>Candidate:</strong> {studentData?.full_name || 'Tanmay Rahul Ahire'}</p>
            <p><strong>Standard:</strong> {studentData?.standard || '10'}th</p>
            <p><strong>School:</strong> {studentData?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana"}</p>
          </div>

          <button
            onClick={() => setQuizStarted(true)}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>I Understand, Begin 15-Min Quiz Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Active Quiz Interface
  const currentQ = questions[currentQIndex];
  const selectedOpts = answers[currentQ.id] || [];
  const answeredCount = Object.keys(answers).length;

  const currentQText =
    language === 'mr' && currentQ.question_text_mr
      ? currentQ.question_text_mr
      : language === 'hi' && currentQ.question_text_hi
      ? currentQ.question_text_hi
      : currentQ.question_text;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Quiz Top Header with Countdown Timer */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4 sticky top-24 z-30">
        <div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Question {currentQIndex + 1} of {questions.length}
          </span>
          <span className="text-xs text-emerald-600 font-semibold">
            {answeredCount} of {questions.length} Answered
          </span>
        </div>

        <div
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-mono font-black border ${
            timeLeft < 120
              ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{formatTimer(timeLeft)}</span>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition"
        >
          Submit Quiz
        </button>
      </div>

      {/* Main Question Surface */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Marks: +{currentQ.marks}</span>
            <span>Single Choice</span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentQIndex + 1}. {currentQText}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-3 pt-2">
          {currentQ.options.map((opt, oIdx) => {
            const isSelected = selectedOpts.includes(opt.id);
            const optText =
              language === 'mr' && opt.text_mr
                ? opt.text_mr
                : language === 'hi' && opt.text_hi
                ? opt.text_hi
                : opt.text;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(currentQ.id, opt.id)}
                className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3.5 transition duration-150 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 text-blue-900 font-semibold'
                    : 'border-slate-200 hover:border-blue-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {String.fromCharCode(65 + oIdx)}
                </span>
                <span className="text-xs sm:text-sm leading-relaxed">{optText}</span>
              </button>
            );
          })}
        </div>

        {/* Question Navigation Buttons */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={currentQIndex === 0}
            onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Previous
          </button>

          {currentQIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentQIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1.5 shadow"
            >
              Final Submit →
            </button>
          )}
        </div>
      </div>

      {/* Question Palette (Numbers 1-10) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
          Question Palette
        </span>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]?.length);
            const isCurrent = currentQIndex === idx;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentQIndex(idx)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition ${
                  isCurrent
                    ? 'ring-2 ring-blue-600 bg-blue-600 text-white'
                    : isAnswered
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Confirm Final Submission?</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              You have answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
              Once submitted, answers cannot be edited.
            </p>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Continue Quiz
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitQuiz}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow"
              >
                {isSubmitting ? 'Submitting...' : 'Yes, Submit Answers'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
