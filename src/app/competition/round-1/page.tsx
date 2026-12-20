'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import {
  BrainCircuit,
  Clock,
  CheckCircle2,
  Calendar,
  Award,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  FileQuestion,
} from 'lucide-react';

export default function Round1DetailsPage() {
  const { t } = useLanguage();
  const { user: authUser } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
            ROUND 1
          </span>
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
            Registration Open
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          General Artificial Intelligence (AI) Quiz
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          An online timed 15-minute challenge designed to test your awareness of artificial intelligence fundamentals, computer vision, machine learning concepts, and ethical digital usage.
        </p>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Calendar className="w-8 h-8 text-blue-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Scheduled Date</p>
            <p className="text-sm font-bold text-slate-900">To be announced soon</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Clock className="w-8 h-8 text-indigo-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Duration & Questions</p>
            <p className="text-sm font-bold text-slate-900">15 Mins • 10 Questions</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Award className="w-8 h-8 text-amber-500" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Marks</p>
            <p className="text-sm font-bold text-slate-900">30 Marks (3 pts/Q)</p>
          </div>
        </div>
      </div>

      {/* Syllabus Card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <FileQuestion className="w-5 h-5 text-blue-600" />
          Quiz Syllabus & Topic Coverage
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">1. AI Fundamentals & History</h3>
            <p className="text-slate-600">
              Difference between standard computer software and AI, how machines learn from data, and everyday AI tools.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">2. Vision & Language</h3>
            <p className="text-slate-600">
              Basics of Computer Vision (how cameras recognize objects) and Natural Language Processing (chatbots, translation).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">3. Rural & Agricultural AI</h3>
            <p className="text-slate-600">
              Applications of AI in Indian agriculture — crop disease detection, weather forecasting, and smart irrigation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">4. Ethics, Bias & Child Safety</h3>
            <p className="text-slate-600">
              Protecting personal privacy, spotting false AI hallucinations, avoiding cheating, and using AI for positive learning.
            </p>
          </div>
        </div>
      </div>

      {/* Rules & Take Quiz CTA */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white space-y-6">
        <h3 className="text-xl font-bold">Ready to test your AI knowledge?</h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Students must be registered with verified guardian consent. Each question is auto-evaluated on submission. Answer keys are strictly protected until results are officially released.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          {authUser?.role === 'student' ? (
            <Link
              href="/student/round-1"
              className="px-6 py-3 bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <span>Launch Round 1 Quiz Engine</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-6 py-3 bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <span>Student Login to Start Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}

          <Link
            href="/competition-rules"
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl transition"
          >
            Review Code of Conduct
          </Link>
        </div>
      </div>
    </div>
  );
}
