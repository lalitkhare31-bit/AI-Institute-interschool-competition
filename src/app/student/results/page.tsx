'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { CompetitionResult } from '@/types';
import { Trophy, Award, CheckCircle2, ArrowRight } from 'lucide-react';

export default function StudentResultsPage() {
  const { user, studentData } = useAuth();
  const [results, setResults] = useState<CompetitionResult[]>([]);

  useEffect(() => {
    fetch('/api/results')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Filter for this student or top sample
          setResults(data);
        }
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          My Scores & Leaderboard Standing
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Official evaluations approved by the competition committee
        </p>
      </div>

      <div className="space-y-4">
        {results.map((res) => (
          <div
            key={res.id}
            className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center">
                  #{res.rank}
                </span>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Round {res.round_number}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">{res.student_name}</h3>
              <p className="text-xs text-slate-500">{res.school_name} • Standard {res.standard}th</p>
              <p className="text-xs font-bold text-emerald-600 pt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {res.award}
              </p>
            </div>

            <div className="text-left sm:text-right space-y-2">
              <p className="text-2xl font-black text-blue-600">
                {res.score} <span className="text-sm font-normal text-slate-500">/ {res.max_score}</span>
              </p>
              <Link
                href="/student/certificates"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                <span>View Certificate</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
