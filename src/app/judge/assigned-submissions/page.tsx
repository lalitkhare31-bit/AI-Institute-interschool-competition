'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ImageSubmission, ConceptSubmission } from '@/types';
import { Palette, Lightbulb, Scale } from 'lucide-react';

export default function JudgeAssignedSubmissionsPage() {
  const [images, setImages] = useState<ImageSubmission[]>([]);
  const [concepts, setConcepts] = useState<ConceptSubmission[]>([]);

  useEffect(() => {
    fetch('/api/submissions/image').then((r) => r.json()).then((d) => Array.isArray(d) && setImages(d));
    fetch('/api/submissions/concept').then((r) => r.json()).then((d) => Array.isArray(d) && setConcepts(d));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Assigned Submissions Queue
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Entries allocated for your evaluation panel
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-600" /> Round 2 Artworks ({images.length})
          </h2>
          <div className="space-y-3">
            {images.map((img) => (
              <div key={img.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{img.title}</h3>
                  <p className="text-[11px] text-slate-500">{img.student_name} • Std {img.standard}th</p>
                </div>
                <Link
                  href="/judge/evaluations?round=2"
                  className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-bold"
                >
                  Grade
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-emerald-600" /> Round 3 Concepts ({concepts.length})
          </h2>
          <div className="space-y-3">
            {concepts.map((con) => (
              <div key={con.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{con.project_title}</h3>
                  <p className="text-[11px] text-slate-500">{con.student_name} • Std {con.standard}th</p>
                </div>
                <Link
                  href="/judge/evaluations?round=3"
                  className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold"
                >
                  Grade
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
