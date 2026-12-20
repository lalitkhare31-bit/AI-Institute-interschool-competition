'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { CompetitionRound } from '@/types';
import {
  BrainCircuit,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  HelpCircle,
  FileCheck,
} from 'lucide-react';

export default function CompetitionPage() {
  const { t } = useLanguage();
  const [rounds, setRounds] = useState<CompetitionRound[]>([]);

  useEffect(() => {
    fetch('/api/rounds')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRounds(data);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Competition Handbook
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Three-Stage Interschool AI Competition 2026–27
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Open to students of Standards 8, 9, and 10 across Satana, Baglan, and Nashik district. Detailed round guidelines, dates, evaluation criteria, and milestones.
        </p>
      </div>

      <div className="space-y-8">
        {rounds.map((round) => (
          <div
            key={round.id}
            className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm hover:shadow-md transition grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-base flex items-center justify-center">
                  {round.round_number}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  {round.format}
                </span>
              </div>

              <h2 className="text-2xl font-bold text-slate-900">{round.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{round.description}</p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Key Instructions:
                </p>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                  {round.instructions?.map((inst, i) => (
                    <li key={i}>{inst}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" /> Key Dates
              </h3>
              <div className="text-xs space-y-2">
                <div>
                  <span className="text-slate-500 font-medium block">Scheduled / Deadline:</span>
                  <span className="font-bold text-slate-900 text-sm">{round.scheduled_date}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Result Date:</span>
                  <span className="font-bold text-slate-900 text-sm">{round.result_date}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Maximum Marks:</span>
                  <span className="font-bold text-blue-700">{round.max_marks} Marks</span>
                </div>
              </div>

              <Link
                href={`/competition/round-${round.round_number}`}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <span>Full Round Details & Syllabus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
