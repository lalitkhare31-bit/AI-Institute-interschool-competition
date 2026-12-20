'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { School, StudentRegistration } from '@/types';
import {
  Search,
  CheckCircle2,
  FileDown,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState('');
  const [standardFilter, setStandardFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [editingStudent, setEditingStudent] = useState<StudentRegistration | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [stuRes, schRes] = await Promise.all([fetch('/api/students'), fetch('/api/schools?all=true')]);
      const [stuData, schData] = await Promise.all([stuRes.json(), schRes.json()]);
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

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSaving(true);
    try {
      const selectedSchool = schools.find((s) => s.id === editingStudent.school_id);
      const res = await fetch('/api/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editingStudent,
          school_name: selectedSchool?.school_name || editingStudent.school_name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update student record');
      showToast('success', `Updated record for ${data.full_name} (${data.registration_number})`);
      setEditingStudent(null);
      await fetchData();
    } catch (err: any) {
      showToast('error', err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (st: StudentRegistration) => {
    if (!confirm(`Delete student record for "${st.full_name}" (${st.registration_number})?`)) return;
    setDeletingId(st.id);
    try {
      const res = await fetch(`/api/students?id=${encodeURIComponent(st.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete student record');
      showToast('success', `Deleted record for ${st.full_name}`);
      await fetchData();
    } catch (err: any) {
      showToast('error', err.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = students.filter((st) => {
    const matchStd = standardFilter === 'all' || st.standard === standardFilter;
    const matchSearch =
      st.full_name.toLowerCase().includes(search.toLowerCase()) ||
      st.registration_number.toLowerCase().includes(search.toLowerCase()) ||
      (st.school_name || '').toLowerCase().includes(search.toLowerCase());
    return matchStd && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Student Management &amp; Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Total Enrolled: {students.length} students across Standards 8, 9, 10 • Live Supabase Sync
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 self-start sm:self-auto"
        >
          <FileDown className="w-4 h-4" /> Export Report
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

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search student by name, Reg ID, or school..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={standardFilter}
          onChange={(e) => setStandardFilter(e.target.value)}
          className="px-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
        >
          <option value="all">All Standards (8, 9, 10)</option>
          <option value="8">Standard 8th</option>
          <option value="9">Standard 9th</option>
          <option value="10">Standard 10th</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span>Loading student records...</span>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4">Reg Number</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4 text-center">Std</th>
                <th className="py-3.5 px-4">School</th>
                <th className="py-3.5 px-4">Parent / Contact</th>
                <th className="py-3.5 px-4">Consent</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                    {st.registration_number}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{st.full_name}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-700">Std {st.standard}</td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{st.school_name}</td>
                  <td className="py-3.5 px-4 text-slate-500">
                    <div className="font-medium text-slate-700">{st.parent_name}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {st.parent_contact || 'Via Coordinator'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        st.guardian_consent_status ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {st.guardian_consent_status ? 'Recorded' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] capitalize ${
                        st.registration_status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : st.registration_status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {st.registration_status || 'active'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingStudent({ ...st })}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1 transition"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(st)}
                        disabled={deletingId === st.id}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] inline-flex items-center gap-1 transition disabled:opacity-50"
                      >
                        {deletingId === st.id ? (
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

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                  {editingStudent.registration_number}
                </span>
                <h2 className="text-lg font-black text-slate-900 mt-1">Edit Student Record</h2>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.full_name}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, full_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Standard *</label>
                  <select
                    value={editingStudent.standard}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        standard: e.target.value as '8' | '9' | '10',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="8">Standard 8th</option>
                    <option value="9">Standard 9th</option>
                    <option value="10">Standard 10th</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">School *</label>
                <select
                  value={editingStudent.school_id}
                  onChange={(e) => {
                    const sch = schools.find((s) => s.id === e.target.value);
                    setEditingStudent({
                      ...editingStudent,
                      school_id: e.target.value,
                      school_name: sch?.school_name || editingStudent.school_name,
                      village_or_town: sch?.village_or_town || editingStudent.village_or_town,
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.school_name} ({s.village_or_town})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent / Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.parent_name}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parent_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent Contact</label>
                  <input
                    type="text"
                    value={editingStudent.parent_contact || ''}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parent_contact: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={editingStudent.village_or_town || ''}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, village_or_town: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Language</label>
                  <select
                    value={editingStudent.preferred_language}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        preferred_language: e.target.value as 'en' | 'mr' | 'hi',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="mr">Marathi (मराठी)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editingStudent.registration_status}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        registration_status: e.target.value as 'active' | 'pending' | 'disqualified',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="disqualified">Disqualified</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingStudent.guardian_consent_status}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      guardian_consent_status: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-blue-600"
                />
                <span className="font-semibold text-slate-700">Guardian Consent Verified</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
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
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
