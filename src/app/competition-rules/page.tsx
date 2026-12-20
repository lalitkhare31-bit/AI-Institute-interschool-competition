'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, AlertCircle, CheckCircle, Award } from 'lucide-react';

export default function CompetitionRulesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Official Code of Conduct
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Competition Rules & Evaluation Regulations
        </h1>
        <p className="text-sm text-slate-500">
          Governing all 3 rounds of AI Institute Satana Interschool AI Competition 2026–27
        </p>
      </div>

      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 text-xs flex items-center justify-center font-bold">1</span>
            Round 1: Online General AI Quiz Regulations
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-600 pl-2">
            <li>The quiz starts promptly on the announced competition date. Students must complete 10 questions within 15 minutes.</li>
            <li>Once started, the countdown timer runs continuously on the server and cannot be stopped.</li>
            <li>Each question carries 3 marks. There is no negative marking for incorrect choices.</li>
            <li>Attempts are strictly single-try per registered student ID.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-purple-100 text-purple-700 text-xs flex items-center justify-center font-bold">2</span>
            Round 2: AI Image Generation Submission Rules
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-600 pl-2">
            <li>Theme: &quot;AI for Rural & Agricultural Innovation in Maharashtra&quot;.</li>
            <li>The prompt text must be written originally by the student and provided verbatim in the submission form.</li>
            <li>Generated artwork must be submitted in standard image format (PNG, JPEG, WebP, max 5MB).</li>
            <li>Any generation containing hateful, violent, obscene, or infringing imagery will lead to immediate disqualification.</li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 text-xs flex items-center justify-center font-bold">3</span>
            Round 3: AI Concept Challenge & Grand Finale Rules
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-slate-600 pl-2">
            <li>Concept papers must identify a genuine local community, agricultural, or education challenge.</li>
            <li>Proposals must clearly address: Problem Definition, Proposed AI Model, Data Requirements, Feasibility, and Responsible AI/Privacy safeguards.</li>
            <li>Finalists must participate in the Grand Finale to present their concept before the jury panel.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
