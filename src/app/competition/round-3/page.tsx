'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Lightbulb,
  Trophy,
  Calendar,
  Award,
  ArrowRight,
  FileText,
  Presentation,
  CheckCircle2,
} from 'lucide-react';

export default function Round3DetailsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
            ROUND 3 — FINALE
          </span>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
            Grand Finale — Date To Be Announced
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          AI Concept Challenge & Grand Finale
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          Identify a real-world challenge in your school, town, or agricultural community and architect a practical, ethical AI-based solution.
        </p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Calendar className="w-8 h-8 text-emerald-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Concept Deadline</p>
            <p className="text-sm font-bold text-slate-900">To be announced soon</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Trophy className="w-8 h-8 text-amber-500" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Grand Finale</p>
            <p className="text-sm font-bold text-slate-900">To be announced soon</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Award className="w-8 h-8 text-blue-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Evaluation Criteria</p>
            <p className="text-sm font-bold text-slate-900">100 Marks Rubric</p>
          </div>
        </div>
      </div>

      {/* Structure Card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-600" />
          Required Concept Proposal Sections
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">1. Problem Statement</h3>
            <p className="text-slate-600">
              Clear identification of a genuine challenge in Satana or Nashik (e.g. onion storage black mold, drinking water filtration, student study schedules).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">2. Proposed AI Method</h3>
            <p className="text-slate-600">
              How AI (vision, sensors, audio, natural language) would be trained, what input data is collected, and how it alerts users.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">3. Feasibility & Low Cost</h3>
            <p className="text-slate-600">
              Realistic hardware/software constraints — can this be deployed in a village school or farm with modest budget?
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">4. Ethics & Privacy</h3>
            <p className="text-slate-600">
              Ensuring the AI solution protects personal privacy, avoids harmful errors, and supports human workers rather than displacing them.
            </p>
          </div>
        </div>
      </div>

      {/* Grand Finale Presentation Details */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 rounded-3xl p-8 sm:p-10 text-white space-y-4">
        <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
          The Grand Finale
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Live Presentation & Jury Defense
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Top-scoring qualifiers across Standards 8, 9, and 10 will be invited to the AI Institute Satana campus auditorium for the Grand Finale to present their 5-minute pitch before our jury panel of computer scientists, educators, and community leaders.
        </p>

        <div className="pt-2">
          <Link
            href="/student/round-3"
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition inline-flex items-center gap-2"
          >
            <span>Draft Concept Paper in Student Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
