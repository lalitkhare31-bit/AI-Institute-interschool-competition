'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ImageSubmission, ConceptSubmission } from '@/types';
import {
  Award,
  Sparkles,
  Palette,
  Lightbulb,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Scale,
} from 'lucide-react';

export default function JudgeDashboardPage() {
  const { user, loginAs } = useAuth();
  const [images, setImages] = useState<ImageSubmission[]>([]);
  const [concepts, setConcepts] = useState<ConceptSubmission[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'judge') {
      loginAs('judge');
    }
  }, [user, loginAs]);

  useEffect(() => {
    fetch('/api/submissions/image')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setImages(data);
      });

    fetch('/api/submissions/concept')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setConcepts(data);
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Judge Header */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30 text-xs font-bold">
                Jury Evaluation Panel
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Authorized Evaluator
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome, {user?.full_name || 'Dr. Sunita Deshmukh'}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300">
              Evaluator for Round 2 (AI Image Prompting) & Round 3 (Concept Challenge)
            </p>
          </div>

          <Link
            href="/judge/evaluations"
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2 self-start md:self-auto shrink-0"
          >
            <Scale className="w-4 h-4" />
            <span>Launch Evaluation Rubric</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{images.length}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Round 2 Image Submissions
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{concepts.length}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Round 3 Concept Proposals
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-xl font-black text-slate-900">3 Jan 2027</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Next Evaluation Deadline
          </p>
        </div>
      </div>

      {/* Review Queue Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image submissions queue */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-purple-600" />
              Round 2 Image Review Queue
            </h3>
            <Link href="/judge/evaluations?round=2" className="text-xs font-bold text-purple-600 hover:underline">
              Grade Now →
            </Link>
          </div>

          <div className="space-y-3">
            {images.map((img) => (
              <div key={img.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{img.title}</h4>
                  <p className="text-[11px] text-slate-500">{img.student_name} ({img.school_name})</p>
                </div>
                <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-lg text-xs font-bold">
                  {img.score ? `${img.score}/50 pts` : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Concept submissions queue */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-emerald-600" />
              Round 3 Concept Review Queue
            </h3>
            <Link href="/judge/evaluations?round=3" className="text-xs font-bold text-emerald-600 hover:underline">
              Grade Now →
            </Link>
          </div>

          <div className="space-y-3">
            {concepts.map((con) => (
              <div key={con.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{con.project_title}</h4>
                  <p className="text-[11px] text-slate-500">{con.student_name} ({con.school_name})</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold">
                  {con.score ? `${con.score}/100 pts` : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
