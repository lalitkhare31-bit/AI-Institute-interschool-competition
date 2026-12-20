'use client';

import React, { useState, useEffect } from 'react';
import { Evaluation } from '@/types';
import { Scale, Award } from 'lucide-react';

export default function AdminEvaluationsPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);

  useEffect(() => {
    fetch('/api/evaluations')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setEvaluations(data);
      });
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Evaluator Grading Audit
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Review individual judge rubric scores and qualitative feedback
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase">
              <th className="py-3.5 px-4">Submission ID</th>
              <th className="py-3.5 px-4">Round</th>
              <th className="py-3.5 px-4">Evaluator Name</th>
              <th className="py-3.5 px-4 text-center">Score Awarded</th>
              <th className="py-3.5 px-4">Feedback Note</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {evaluations.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono font-bold text-blue-700">{ev.submission_id}</td>
                <td className="py-3 px-4 font-bold">Round {ev.round_number}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{ev.evaluator_name}</td>
                <td className="py-3 px-4 text-center font-black text-blue-600">{ev.total_score} pts</td>
                <td className="py-3 px-4 text-slate-600 max-w-sm truncate">{ev.feedback}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {ev.evaluation_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {evaluations.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            No evaluations recorded yet. Open the Judge Portal to grade pending submissions.
          </div>
        )}
      </div>
    </div>
  );
}
