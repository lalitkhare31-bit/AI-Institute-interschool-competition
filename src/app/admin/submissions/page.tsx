'use client';

import React, { useState, useEffect } from 'react';
import { ImageSubmission, ConceptSubmission } from '@/types';
import { Palette, Lightbulb, CheckCircle2 } from 'lucide-react';

export default function AdminSubmissionsPage() {
  const [tab, setTab] = useState<'image' | 'concept'>('image');
  const [images, setImages] = useState<ImageSubmission[]>([]);
  const [concepts, setConcepts] = useState<ConceptSubmission[]>([]);

  useEffect(() => {
    fetch('/api/submissions/image').then((r) => r.json()).then((d) => Array.isArray(d) && setImages(d));
    fetch('/api/submissions/concept').then((r) => r.json()).then((d) => Array.isArray(d) && setConcepts(d));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Student Submissions Review
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Inspect all Round 2 prompt artworks and Round 3 concept papers
          </p>
        </div>

        <div className="flex p-1 bg-slate-200 rounded-xl text-xs font-bold">
          <button
            onClick={() => setTab('image')}
            className={`px-4 py-2 rounded-lg transition ${
              tab === 'image' ? 'bg-purple-600 text-white shadow' : 'text-slate-700'
            }`}
          >
            Round 2 Artworks ({images.length})
          </button>
          <button
            onClick={() => setTab('concept')}
            className={`px-4 py-2 rounded-lg transition ${
              tab === 'concept' ? 'bg-emerald-600 text-white shadow' : 'text-slate-700'
            }`}
          >
            Round 3 Concepts ({concepts.length})
          </button>
        </div>
      </div>

      {tab === 'image' ? (
        <div className="space-y-6">
          {images.map((img) => (
            <div key={img.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 rounded-2xl overflow-hidden aspect-video bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.image_url} alt={img.title} className="w-full h-full object-cover" />
              </div>
              <div className="md:col-span-8 space-y-2 text-xs">
                <span className="font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  {img.ai_tool}
                </span>
                <h3 className="text-base font-bold text-slate-900">{img.title}</h3>
                <p className="text-slate-500">
                  By {img.student_name} ({img.school_name}) • Std {img.standard}th
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-[11px] text-slate-700">
                  Prompt: {img.prompt_text}
                </div>
                <p className="font-bold text-purple-700">
                  Score: {img.score ? `${img.score}/50 pts` : 'Pending evaluation'}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {concepts.map((con) => (
            <div key={con.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-xs">
                  Target: {con.target_community}
                </span>
                <span className="font-bold text-slate-500">
                  {con.score ? `Score: ${con.score}/100` : 'Pending Review'}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{con.project_title}</h3>
              <p className="text-xs text-slate-500">
                Author: {con.student_name} • {con.school_name} (Std {con.standard}th)
              </p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs text-slate-700">
                <p><strong>Problem:</strong> {con.problem_statement}</p>
                <p><strong>Proposed Solution:</strong> {con.proposed_solution}</p>
                <p><strong>Expected Impact:</strong> {con.expected_impact}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
