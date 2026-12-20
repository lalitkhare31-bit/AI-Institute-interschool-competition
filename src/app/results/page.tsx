'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { CompetitionResult } from '@/types';
import {
  Trophy,
  Search,
  Filter,
  Award,
  ShieldCheck,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';

export default function ResultsPage() {
  const { t } = useLanguage();
  const [results, setResults] = useState<CompetitionResult[]>([]);
  const [selectedRound, setSelectedRound] = useState<string>('all');
  const [selectedStandard, setSelectedStandard] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    fetch('/api/results')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setResults(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const filtered = results.filter((r) => {
    const matchRound = selectedRound === 'all' || String(r.round_number) === selectedRound;
    const matchStandard = selectedStandard === 'all' || r.standard === selectedStandard;
    const matchSearch =
      r.student_name.toLowerCase().includes(search.toLowerCase()) ||
      r.school_name.toLowerCase().includes(search.toLowerCase());
    return matchRound && matchStandard && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-amber-700 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
          Official Merit & Leaderboard
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          {t('resultsTitle')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {t('resultsSubtitle')}
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder={t('searchStudent')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedRound}
            onChange={(e) => setSelectedRound(e.target.value)}
            className="px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white font-medium text-slate-700 w-full sm:w-auto"
          >
            <option value="all">All Competition Rounds</option>
            <option value="1">Round 1: General AI Quiz</option>
            <option value="2">Round 2: AI Image Generation</option>
            <option value="3">Round 3: AI Concept Challenge</option>
          </select>

          <select
            value={selectedStandard}
            onChange={(e) => setSelectedStandard(e.target.value)}
            className="px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white font-medium text-slate-700 w-full sm:w-auto"
          >
            <option value="all">All Standards (8, 9, 10)</option>
            <option value="8">Standard 8th</option>
            <option value="9">Standard 9th</option>
            <option value="10">Standard 10th</option>
          </select>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-4 sm:px-6">Rank</th>
                <th className="py-4 px-4 sm:px-6">Student Name</th>
                <th className="py-4 px-4 sm:px-6">School & Location</th>
                <th className="py-4 px-4 sm:px-6 text-center">Standard</th>
                <th className="py-4 px-4 sm:px-6 text-center">Round</th>
                <th className="py-4 px-4 sm:px-6 text-center">Score</th>
                <th className="py-4 px-4 sm:px-6">Status / Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-4 px-4 sm:px-6 font-black text-slate-900">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-100 text-amber-800 font-bold text-xs">
                      #{r.rank}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6 font-bold text-slate-900">
                    {r.student_name}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-slate-600 text-xs">
                    {r.school_name}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-center font-bold text-slate-700">
                    Std {r.standard}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-center">
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                      Round {r.round_number}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-center font-black text-blue-600">
                    {r.score} / {r.max_score}
                  </td>
                  <td className="py-4 px-4 sm:px-6">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {r.award || 'Verified Qualifier'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-sm">
            No published results matching the selected filters.
          </div>
        )}
      </div>

      <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center justify-between text-xs text-blue-900">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-700" />
          <span>
            Child Privacy Notice: Student contact phone numbers, emails, and personal identifiers are withheld from public results.
          </span>
        </div>
        <Link href="/guardian-consent" className="font-bold underline hover:text-blue-800">
          Learn More
        </Link>
      </div>
    </div>
  );
}
