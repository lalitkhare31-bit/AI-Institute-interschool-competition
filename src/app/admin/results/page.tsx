'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CompetitionResult, School, StudentRegistration } from '@/types';
import {
  CheckCircle2,
  Pencil,
  Trash2,
  PlusCircle,
  X,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react';

function createBlankResult(nextRank: number): Partial<CompetitionResult> {
  return {
    student_id: '',
    student_name: '',
    school_name: '',
    standard: '10',
    round_number: 1,
    score: 0,
    max_score: 30,
    rank: nextRank,
    award: '',
    result_status: 'published',
  };
}

export default function AdminResultsPage() {
  const [results, setResults] = useState<CompetitionResult[]>([]);
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingResult, setEditingResult] = useState<Partial<CompetitionResult> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resRes, stuRes, schRes] = await Promise.all([
        fetch('/api/results?admin=true'),
        fetch('/api/students'),
        fetch('/api/schools?all=true'),
      ]);
      const [resData, stuData, schData] = await Promise.all([
        resRes.json(),
        stuRes.json(),
        schRes.json(),
      ]);
      if (Array.isArray(resData)) setResults(resData);
      if (Array.isArray(stuData)) setStudents(stuData);
      if (Array.isArray(schData)) setSchools(schData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handlePublish = async (id: string) => {
    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish', result_id: id }),
      });
      if (res.ok) {
        showToast('success', 'Result officially published to public leaderboard!');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResult) return;
    if (!editingResult.student_name?.trim()) {
      showToast('error', 'Student name is required.');
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingResult.id);
      const res = await fetch('/api/results', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isEdit ? editingResult : { action: 'save', result: editingResult }),
      });
      if (!res.ok) throw new Error('Failed to save result');
      showToast('success', `Saved leaderboard entry for ${editingResult.student_name}!`);
      setEditingResult(null);
      await fetchData();
    } catch (err: any) {
      showToast('error', err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (r: CompetitionResult) => {
    if (!confirm(`Delete result for "${r.student_name}" (Rank #${r.rank})?`)) return;
    setDeletingId(r.id);
    try {
      const res = await fetch(`/api/results?id=${encodeURIComponent(r.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete result');
      showToast('success', `Deleted result for ${r.student_name}`);
      await fetchData();
    } catch (err: any) {
      showToast('error', err.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Competition Results Publication
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Add, edit, or publish scores, rankings, and awards onto the public leaderboard
          </p>
        </div>

        <button
          onClick={() => setEditingResult(createBlankResult(results.length + 1))}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Add Result Entry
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

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span>Loading results...</span>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4">Rank</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">School</th>
                <th className="py-3.5 px-4 text-center">Std</th>
                <th className="py-3.5 px-4 text-center">Round</th>
                <th className="py-3.5 px-4 text-center">Score</th>
                <th className="py-3.5 px-4">Award / Citation</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-amber-700">#{r.rank}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{r.student_name}</td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{r.school_name}</td>
                  <td className="py-3.5 px-4 text-center font-bold">Std {r.standard}</td>
                  <td className="py-3.5 px-4 text-center font-bold">Round {r.round_number}</td>
                  <td className="py-3.5 px-4 text-center font-black text-blue-600">
                    {r.score} / {r.max_score}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{r.award}</td>
                  <td className="py-3.5 px-4 text-center">
                    {r.result_status === 'published' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Published
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePublish(r.id)}
                        className="px-2.5 py-1 bg-blue-600 text-white rounded-lg font-bold text-[11px]"
                      >
                        Publish
                      </button>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingResult({ ...r })}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(r)}
                        disabled={deletingId === r.id}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] inline-flex items-center gap-1 transition disabled:opacity-50"
                      >
                        {deletingId === r.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Result Modal */}
      {editingResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-black text-slate-900">
                {editingResult.id ? `Edit Result (Rank #${editingResult.rank})` : 'Add New Result'}
              </h2>
              <button
                onClick={() => setEditingResult(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveResult} className="space-y-4 text-xs">
              {students.length > 0 && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Quick Fill from Registered Students (Optional)
                  </label>
                  <select
                    value={editingResult.student_id || ''}
                    onChange={(e) => {
                      const stu = students.find((s) => s.id === e.target.value);
                      if (stu) {
                        setEditingResult({
                          ...editingResult,
                          student_id: stu.id,
                          student_name: stu.full_name,
                          school_name: stu.school_name || editingResult.school_name,
                          standard: stu.standard,
                        });
                      } else {
                        setEditingResult({ ...editingResult, student_id: e.target.value });
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">-- Select registered student or type below --</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.registration_number}) — {s.school_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={editingResult.student_name || ''}
                    onChange={(e) =>
                      setEditingResult({ ...editingResult, student_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">School Name *</label>
                  <input
                    type="text"
                    required
                    list="admin-results-schools"
                    value={editingResult.school_name || ''}
                    onChange={(e) =>
                      setEditingResult({ ...editingResult, school_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                  <datalist id="admin-results-schools">
                    {schools.map((s) => (
                      <option key={s.id} value={s.school_name} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rank # *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingResult.rank ?? 1}
                    onChange={(e) =>
                      setEditingResult({ ...editingResult, rank: parseInt(e.target.value, 10) || 1 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Standard</label>
                  <select
                    value={editingResult.standard || '10'}
                    onChange={(e) => setEditingResult({ ...editingResult, standard: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="8">Std 8</option>
                    <option value="9">Std 9</option>
                    <option value="10">Std 10</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Round</label>
                  <select
                    value={editingResult.round_number || 1}
                    onChange={(e) =>
                      setEditingResult({
                        ...editingResult,
                        round_number: parseInt(e.target.value, 10) as 1 | 2 | 3,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value={1}>Round 1</option>
                    <option value={2}>Round 2</option>
                    <option value={3}>Round 3</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editingResult.result_status || 'published'}
                    onChange={(e) =>
                      setEditingResult({
                        ...editingResult,
                        result_status: e.target.value as 'draft' | 'published',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Score *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingResult.score ?? 0}
                    onChange={(e) =>
                      setEditingResult({ ...editingResult, score: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Score *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingResult.max_score ?? 30}
                    onChange={(e) =>
                      setEditingResult({
                        ...editingResult,
                        max_score: parseFloat(e.target.value) || 30,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Award / Citation</label>
                  <input
                    type="text"
                    placeholder="e.g. District Qualifier & Grade A+"
                    value={editingResult.award || ''}
                    onChange={(e) => setEditingResult({ ...editingResult, award: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingResult(null)}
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
                  {saving ? 'Saving...' : 'Save Result'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
