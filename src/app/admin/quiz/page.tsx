'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { QuizQuestion } from '@/types';
import {
  CheckCircle2,
  PlusCircle,
  Save,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';

function createBlankQuestion(nextOrder: number): QuizQuestion {
  return {
    id: '',
    round_id: 'round-1',
    question_text: '',
    question_text_mr: '',
    question_text_hi: '',
    question_type: 'single',
    options: [
      { id: 'opt_1', text: '', text_mr: '', text_hi: '' },
      { id: 'opt_2', text: '', text_mr: '', text_hi: '' },
      { id: 'opt_3', text: '', text_mr: '', text_hi: '' },
      { id: 'opt_4', text: '', text_mr: '', text_hi: '' },
    ],
    correct_answer: ['opt_1'],
    marks: 3,
    display_order: nextOrder,
    explanation: '',
    is_published: true,
  };
}

export default function AdminQuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [editingQ, setEditingQ] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/quiz?role=admin');
      const data = await res.json();
      if (Array.isArray(data)) setQuestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQ) return;
    if (!editingQ.question_text.trim()) {
      showToast('error', 'English question text is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...editingQ };
      if (!payload.id) {
        delete (payload as any).id;
      }

      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_question',
          question: payload,
        }),
      });
      if (!res.ok) throw new Error('Failed to save question');

      showToast('success', `Question #${editingQ.display_order} saved to Supabase!`);
      setEditingQ(null);
      await fetchQuestions();
    } catch (err: any) {
      showToast('error', err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (q: QuizQuestion) => {
    if (!confirm(`Delete Question #${q.display_order}: "${q.question_text.slice(0, 50)}..."?`)) return;
    setDeletingId(q.id);
    try {
      const res = await fetch(`/api/quiz?id=${encodeURIComponent(q.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete question');
      showToast('success', `Deleted Question #${q.display_order}`);
      await fetchQuestions();
    } catch (err: any) {
      showToast('error', err.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const updateOptionField = (
    optIndex: number,
    field: 'text' | 'text_mr' | 'text_hi',
    value: string
  ) => {
    if (!editingQ) return;
    const nextOptions = editingQ.options.map((opt, idx) =>
      idx === optIndex ? { ...opt, [field]: value } : opt
    );
    setEditingQ({ ...editingQ, options: nextOptions });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Round 1 Quiz Question Bank
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {questions.length} Multiple Choice Questions (English, Marathi &amp; Hindi translations, answer keys)
          </p>
        </div>

        <button
          onClick={() => setEditingQ(createBlankQuestion(questions.length + 1))}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Add New Question
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span className="font-semibold">{feedback.message}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-slate-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading quiz questions...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q) => (
            <div key={q.id} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-blue-700 text-xs uppercase tracking-wider">
                    Question {q.display_order} • {q.marks} Marks
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      q.is_published
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {q.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setEditingQ({
                        ...q,
                        options: q.options.map((o) => ({ ...o })),
                        correct_answer: [...(q.correct_answer || [])],
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit Question
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(q)}
                    disabled={deletingId === q.id}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    {deletingId === q.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <p className="font-bold text-slate-900">EN: {q.question_text}</p>
                {q.question_text_mr && <p className="text-slate-600">MR: {q.question_text_mr}</p>}
                {q.question_text_hi && <p className="text-slate-600">HI: {q.question_text_hi}</p>}
              </div>

              <div className="space-y-1.5 pt-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Answer Choices:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt) => {
                    const isCorrect = q.correct_answer.includes(opt.id);
                    return (
                      <div
                        key={opt.id}
                        className={`p-3 rounded-xl border flex items-center justify-between ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-50/70 font-bold text-emerald-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span>{opt.text}</span>
                        {isCorrect && (
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-emerald-200 text-emerald-900 rounded">
                            Correct Key
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {q.explanation && (
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                  Rationale: {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Question Add / Edit Modal */}
      {editingQ && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-black text-slate-900">
                {editingQ.id ? `Edit Question #${editingQ.display_order}` : 'Add New Quiz Question'}
              </h2>
              <button
                onClick={() => setEditingQ(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Question Order #</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingQ.display_order}
                    onChange={(e) =>
                      setEditingQ({ ...editingQ, display_order: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Marks</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingQ.marks}
                    onChange={(e) =>
                      setEditingQ({ ...editingQ, marks: parseInt(e.target.value, 10) || 3 })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingQ.is_published}
                      onChange={(e) => setEditingQ({ ...editingQ, is_published: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span className="font-bold text-slate-700">Published to Students</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Question Text (English) *</label>
                <textarea
                  rows={2}
                  required
                  value={editingQ.question_text}
                  onChange={(e) => setEditingQ({ ...editingQ, question_text: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Question Text (मराठी)</label>
                  <textarea
                    rows={2}
                    value={editingQ.question_text_mr || ''}
                    onChange={(e) => setEditingQ({ ...editingQ, question_text_mr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Question Text (हिन्दी)</label>
                  <textarea
                    rows={2}
                    value={editingQ.question_text_hi || ''}
                    onChange={(e) => setEditingQ({ ...editingQ, question_text_hi: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <label className="block font-bold text-slate-700">
                  Options (Select Correct Answer Key) *
                </label>
                {editingQ.options.map((opt, idx) => {
                  const isCorrect = editingQ.correct_answer.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      className={`p-3.5 rounded-2xl border space-y-2 ${
                        isCorrect ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Option {idx + 1}</span>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer font-bold text-emerald-700">
                          <input
                            type="radio"
                            name="correct_option"
                            checked={isCorrect}
                            onChange={() => setEditingQ({ ...editingQ, correct_answer: [opt.id] })}
                          />
                          Correct Answer
                        </label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="English option *"
                          value={opt.text}
                          onChange={(e) => updateOptionField(idx, 'text', e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="मराठी पर्याय"
                          value={opt.text_mr || ''}
                          onChange={(e) => updateOptionField(idx, 'text_mr', e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="हिन्दी विकल्प"
                          value={opt.text_hi || ''}
                          onChange={(e) => updateOptionField(idx, 'text_hi', e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Explanation / Rationale</label>
                <textarea
                  rows={2}
                  value={editingQ.explanation || ''}
                  onChange={(e) => setEditingQ({ ...editingQ, explanation: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingQ(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
