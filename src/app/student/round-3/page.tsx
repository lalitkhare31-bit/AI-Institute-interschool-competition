'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ConceptSubmission } from '@/types';
import {
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  Sparkles,
  Trophy,
} from 'lucide-react';

export default function StudentRound3Page() {
  const { user, studentData } = useAuth();
  const [existingSub, setExistingSub] = useState<ConceptSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  const studentId = studentData?.id || user?.id || 'student-1';

  const [formData, setFormData] = useState({
    project_title: '',
    problem_statement: '',
    target_community: 'Onion & Grape Farmers in Baglan Taluka',
    proposed_solution: '',
    methodology: '',
    required_data: '',
    expected_impact: '',
    responsible_ai_notes: '',
    feasibility_notes: '',
    declaration: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/submissions/concept?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setExistingSub(data[0]);
          setFormData({
            project_title: data[0].project_title,
            problem_statement: data[0].problem_statement,
            target_community: data[0].target_community,
            proposed_solution: data[0].proposed_solution,
            methodology: data[0].methodology,
            required_data: data[0].required_data || '',
            expected_impact: data[0].expected_impact,
            responsible_ai_notes: data[0].responsible_ai_notes,
            feasibility_notes: data[0].feasibility_notes,
            declaration: true,
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [studentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.project_title.trim() || !formData.problem_statement.trim() || !formData.proposed_solution.trim()) {
      setError('Please fill in all mandatory concept proposal fields.');
      return;
    }
    if (!formData.declaration) {
      setError('Please accept the originality declaration.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/submissions/concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          student_name: studentData?.full_name || 'Tanmay Rahul Ahire',
          school_name: studentData?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana",
          standard: studentData?.standard || '10',
          ...formData,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit concept');

      setExistingSub(data);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
            ROUND 3 • FINALE CHALLENGE
          </span>
          <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">
            Concept Due 10 Jan 2027 • Finale 15 Jan 2027
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          AI Concept Challenge Paper
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Architect a practical AI solution addressing real-world community, educational, or rural challenges.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Concept paper submitted! Registered for Grand Finale qualification review.</span>
          </div>
          <Link href="/student/submissions" className="font-bold underline">
            View All Submissions
          </Link>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Project Concept Title *
          </label>
          <input
            type="text"
            required
            value={formData.project_title}
            onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
            placeholder="e.g. KandaMitra AI: Smart Onion Storage Fungal Detection System"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Target Beneficiaries / Community *
            </label>
            <input
              type="text"
              required
              value={formData.target_community}
              onChange={(e) => setFormData({ ...formData, target_community: e.target.value })}
              placeholder="e.g. Small onion farmers in Satana & Baglan"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Estimated Budget & Feasibility *
            </label>
            <input
              type="text"
              required
              value={formData.feasibility_notes}
              onChange={(e) => setFormData({ ...formData, feasibility_notes: e.target.value })}
              placeholder="e.g. Under ₹3,000 using Raspberry Pi / Edge Camera"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            1. Problem Statement (What local challenge are you solving?) *
          </label>
          <textarea
            rows={3}
            required
            value={formData.problem_statement}
            onChange={(e) => setFormData({ ...formData, problem_statement: e.target.value })}
            placeholder="Describe the real-world difficulty faced by local people, farmers, or school students..."
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            2. Proposed AI Solution (How will Artificial Intelligence solve this?) *
          </label>
          <textarea
            rows={3}
            required
            value={formData.proposed_solution}
            onChange={(e) => setFormData({ ...formData, proposed_solution: e.target.value })}
            placeholder="Explain the AI model (computer vision, gas sensors, automated alerts in Marathi, speech recognition)..."
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              3. Data Required to Train the AI Model *
            </label>
            <textarea
              rows={3}
              required
              value={formData.required_data}
              onChange={(e) => setFormData({ ...formData, required_data: e.target.value })}
              placeholder="e.g. 1,000 photos of healthy vs rotten onions, humidity sensor logs..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              4. Expected Positive Impact *
            </label>
            <textarea
              rows={3}
              required
              value={formData.expected_impact}
              onChange={(e) => setFormData({ ...formData, expected_impact: e.target.value })}
              placeholder="e.g. Saves 25% post-harvest rotting losses for village farmers..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            5. Responsible AI, Ethics & Privacy Considerations *
          </label>
          <textarea
            rows={2}
            required
            value={formData.responsible_ai_notes}
            onChange={(e) => setFormData({ ...formData, responsible_ai_notes: e.target.value })}
            placeholder="How does your AI protect privacy and ensure fairness without harming users?"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={formData.declaration}
              onChange={(e) => setFormData({ ...formData, declaration: e.target.checked })}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-0.5 shrink-0"
            />
            <span className="leading-snug">
              I certify that this concept is an original creation authored by me. If selected among top qualifiers, I commit to presenting this concept during the Grand Finale.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          <Trophy className="w-4 h-4" />
          <span>{isSubmitting ? 'Saving Concept...' : existingSub ? 'Update Submitted Concept' : 'Submit Concept Paper for Jury Review'}</span>
        </button>
      </form>
    </div>
  );
}
