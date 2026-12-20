'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BrainCircuit, Calendar, Award } from 'lucide-react';

export default function StudentCompetitionPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Competition Stages Roadmap
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Your path through the 3 competition rounds of 2026–27
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              Round 1: General AI Quiz
            </span>
            <h3 className="text-base font-bold text-slate-900">To be announced soon</h3>
            <p className="text-xs text-slate-600">10 MCQs testing AI awareness, computer vision, and ethics.</p>
          </div>
          <Link
            href="/student/round-1"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Go to Quiz →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
              Round 2: AI Image Generation
            </span>
            <h3 className="text-base font-bold text-slate-900">To be announced soon</h3>
            <p className="text-xs text-slate-600">Theme: AI for Rural & Agricultural Innovation in Maharashtra.</p>
          </div>
          <Link
            href="/student/round-2"
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Submit Artwork →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              Round 3: AI Concept Challenge
            </span>
            <h3 className="text-base font-bold text-slate-900">10 Jan 2027 • Finale 15 Jan 2027</h3>
            <p className="text-xs text-slate-600">Propose practical AI solution for real local community challenge.</p>
          </div>
          <Link
            href="/student/round-3"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Submit Concept →
          </Link>
        </div>
      </div>
    </div>
  );
}
