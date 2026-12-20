'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ImageSubmission, ConceptSubmission } from '@/types';
import {
  Scale,
  Award,
  CheckCircle2,
  AlertCircle,
  Palette,
  Lightbulb,
  ExternalLink,
  Save,
} from 'lucide-react';

export default function JudgeEvaluationsPage() {
  const { user } = useAuth();
  const [activeRound, setActiveRound] = useState<2 | 3>(2);

  const [images, setImages] = useState<ImageSubmission[]>([]);
  const [concepts, setConcepts] = useState<ConceptSubmission[]>([]);
  const [selectedSubId, setSelectedSubId] = useState<string>('');

  // Rubric Scores for Round 2 (Max 50)
  const [r2Scores, setR2Scores] = useState({
    creativity: 14,
    themeRelevance: 15,
    promptQuality: 10,
    responsibleAI: 9,
  });

  // Rubric Scores for Round 3 (Max 100)
  const [r3Scores, setR3Scores] = useState({
    problemRelevance: 20,
    aiSolution: 28,
    feasibility: 22,
    impactEthics: 22,
  });

  const [feedback, setFeedback] = useState('Excellent work demonstrating thoughtful prompt formulation and high community relevance.');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/submissions/image')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setImages(data);
          if (activeRound === 2) setSelectedSubId(data[0].id);
        }
      });

    fetch('/api/submissions/concept')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setConcepts(data);
          if (activeRound === 3) setSelectedSubId(data[0].id);
        }
      });
  }, [activeRound]);

  const totalScore =
    activeRound === 2
      ? r2Scores.creativity + r2Scores.themeRelevance + r2Scores.promptQuality + r2Scores.responsibleAI
      : r3Scores.problemRelevance + r3Scores.aiSolution + r3Scores.feasibility + r3Scores.impactEthics;

  const handleSaveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubId) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submission_id: selectedSubId,
          round_number: activeRound,
          evaluator_id: user?.id || 'judge-1',
          evaluator_name: user?.full_name || 'Dr. Sunita Deshmukh',
          criterion_scores: activeRound === 2 ? r2Scores : r3Scores,
          total_score: totalScore,
          feedback,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const selectedImage = images.find((i) => i.id === selectedSubId);
  const selectedConcept = concepts.find((c) => c.id === selectedSubId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Jury Evaluation & Scoring Rubric
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Standardized evaluation matrix for Round 2 and Round 3 entries
          </p>
        </div>

        {/* Round Switcher Tabs */}
        <div className="flex p-1 bg-slate-200 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setActiveRound(2);
              if (images.length > 0) setSelectedSubId(images[0].id);
            }}
            className={`px-4 py-2 rounded-lg transition ${
              activeRound === 2 ? 'bg-purple-600 text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Round 2: Image Prompting (Max 50)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveRound(3);
              if (concepts.length > 0) setSelectedSubId(concepts[0].id);
            }}
            className={`px-4 py-2 rounded-lg transition ${
              activeRound === 3 ? 'bg-emerald-600 text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Round 3: AI Concept Paper (Max 100)
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Evaluation saved successfully! Target score and feedback recorded.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Submission Details Surface */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {activeRound === 2 ? 'Selected Image Submission' : 'Selected Concept Proposal'}
            </h2>
            <span className="text-xs text-slate-400 font-mono">ID: {selectedSubId}</span>
          </div>

          {activeRound === 2 && selectedImage && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden aspect-video max-h-80 bg-slate-100 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedImage.image_url}
                  alt={selectedImage.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedImage.title}</h3>
                <p className="text-xs text-slate-500">
                  Student: <strong>{selectedImage.student_name}</strong> • {selectedImage.school_name} (Std {selectedImage.standard}th)
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                <span className="font-bold text-slate-700 block">Prompt Craftsmanship:</span>
                <p className="font-mono text-slate-800 bg-white p-3 rounded-xl border border-slate-200 text-[11px] leading-relaxed">
                  {selectedImage.prompt_text}
                </p>
                <p>
                  <strong>Tool Used:</strong> {selectedImage.ai_tool}
                </p>
                {selectedImage.creative_idea && (
                  <p>
                    <strong>Creative Explanation:</strong> {selectedImage.creative_idea}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeRound === 3 && selectedConcept && (
            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedConcept.project_title}</h3>
                <p className="text-xs text-slate-500">
                  Candidate: <strong>{selectedConcept.student_name}</strong> • {selectedConcept.school_name} (Std {selectedConcept.standard}th)
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-xs text-slate-700">
                <div>
                  <span className="font-bold text-slate-900 block">Target Community:</span>
                  <p>{selectedConcept.target_community}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Problem Statement:</span>
                  <p className="leading-relaxed">{selectedConcept.problem_statement}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Proposed AI Solution:</span>
                  <p className="leading-relaxed">{selectedConcept.proposed_solution}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Data Required:</span>
                  <p>{selectedConcept.required_data}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Expected Community Impact:</span>
                  <p>{selectedConcept.expected_impact}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-900 block">Responsible AI & Ethics:</span>
                  <p>{selectedConcept.responsible_ai_notes}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Interactive Scoring Rubric Form */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-purple-600" />
              Scoring Rubric
            </h3>
            <span className="text-xl font-black text-blue-600">
              {totalScore} <span className="text-xs font-normal text-slate-400">/ {activeRound === 2 ? 50 : 100}</span>
            </span>
          </div>

          <form onSubmit={handleSaveEvaluation} className="space-y-4">
            {activeRound === 2 ? (
              <>
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>1. Creativity & Originality</span>
                    <span className="text-purple-600">{r2Scores.creativity} / 15 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={r2Scores.creativity}
                    onChange={(e) => setR2Scores({ ...r2Scores, creativity: Number(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>2. Theme Relevance (Rural/Agri Maharashtra)</span>
                    <span className="text-purple-600">{r2Scores.themeRelevance} / 15 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={r2Scores.themeRelevance}
                    onChange={(e) => setR2Scores({ ...r2Scores, themeRelevance: Number(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>3. Prompt Quality & Nuance</span>
                    <span className="text-purple-600">{r2Scores.promptQuality} / 10 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={r2Scores.promptQuality}
                    onChange={(e) => setR2Scores({ ...r2Scores, promptQuality: Number(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>4. Responsible AI & Safety</span>
                    <span className="text-purple-600">{r2Scores.responsibleAI} / 10 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={r2Scores.responsibleAI}
                    onChange={(e) => setR2Scores({ ...r2Scores, responsibleAI: Number(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>1. Problem Statement & Relevance</span>
                    <span className="text-emerald-600">{r3Scores.problemRelevance} / 20 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={r3Scores.problemRelevance}
                    onChange={(e) => setR3Scores({ ...r3Scores, problemRelevance: Number(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>2. Proposed AI Architecture</span>
                    <span className="text-emerald-600">{r3Scores.aiSolution} / 30 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={r3Scores.aiSolution}
                    onChange={(e) => setR3Scores({ ...r3Scores, aiSolution: Number(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>3. Practical Feasibility & Cost</span>
                    <span className="text-emerald-600">{r3Scores.feasibility} / 25 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    value={r3Scores.feasibility}
                    onChange={(e) => setR3Scores({ ...r3Scores, feasibility: Number(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>4. Community Impact & Ethics</span>
                    <span className="text-emerald-600">{r3Scores.impactEthics} / 25 Pts</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    value={r3Scores.impactEthics}
                    onChange={(e) => setR3Scores({ ...r3Scores, impactEthics: Number(e.target.value) })}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Qualitative Jury Feedback for Student
              </label>
              <textarea
                rows={3}
                required
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Submitting Grade...' : 'Finalize & Record Score'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
