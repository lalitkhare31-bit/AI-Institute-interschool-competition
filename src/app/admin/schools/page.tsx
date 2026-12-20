'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { School } from '@/types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Search,
  PlusCircle,
  X,
  Loader2,
  ArrowLeft,
} from 'lucide-react';

export default function AdminSchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add School Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    school_name: '',
    village_or_town: '',
    taluka: 'Baglan',
    coordinator_name: '',
    coordinator_phone: '',
    coordinator_email: '',
  });

  const fetchSchools = () => {
    setLoading(true);
    fetch('/api/schools?all=true')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSchools(data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleUpdateStatus = async (id: string, status: 'verified' | 'rejected' | 'pending') => {
    try {
      await fetch('/api/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', id, status }),
      });
      fetchSchools();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.school_name.trim() || !formData.village_or_town.trim()) {
      setFormError('School Name and Village/Town are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          verification_status: 'verified',
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to add school');
      }

      setIsAddModalOpen(false);
      setFormData({
        school_name: '',
        village_or_town: '',
        taluka: 'Baglan',
        coordinator_name: '',
        coordinator_phone: '',
        coordinator_email: '',
      });
      fetchSchools();
    } catch (err: any) {
      setFormError(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = schools.filter(
    (s) =>
      s.school_name.toLowerCase().includes(search.toLowerCase()) ||
      s.village_or_town.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-amber-600" />
            School Verification & Directory Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Review registered school applications and add verified institutions from Satana, Baglan, and Nashik district.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-2 transition shadow-md shrink-0 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add School Manually</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search school name or village..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs sm:text-sm focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-amber-600" />
            <p className="text-xs font-semibold">Loading schools...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Building2 className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No schools currently registered</p>
            <p className="text-xs text-slate-500">Schools will appear here when they register through the public portal or when you add them manually.</p>
            <div className="pt-2">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition"
              >
                + Add School Now
              </button>
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4">School Name</th>
                <th className="py-3.5 px-4">Village / Town</th>
                <th className="py-3.5 px-4">Taluka</th>
                <th className="py-3.5 px-4">Coordinator</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((sc) => (
                <tr key={sc.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{sc.school_name}</td>
                  <td className="py-3.5 px-4 text-slate-600">{sc.village_or_town}</td>
                  <td className="py-3.5 px-4 text-slate-600">{sc.taluka}</td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {sc.coordinator_name || 'Coordinator'}{' '}
                    <span className="block text-slate-400 text-[11px] font-mono">{sc.coordinator_phone}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    {sc.verification_status === 'verified' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Verified
                      </span>
                    ) : sc.verification_status === 'pending' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                        Pending Verification
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                        Rejected
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center space-x-1.5">
                    {sc.verification_status !== 'verified' && (
                      <button
                        onClick={() => handleUpdateStatus(sc.id, 'verified')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px]"
                      >
                        Approve
                      </button>
                    )}
                    {sc.verification_status !== 'rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(sc.id, 'rejected')}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[11px] border border-rose-200"
                      >
                        Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Manual Add School Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add School (नवीन शाळा जोडा)</h3>
                  <p className="text-[11px] text-slate-500">Will be saved and published directly to directory</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSchool} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">School Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maratha High School, Satana"
                  value={formData.school_name}
                  onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Village / Town *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Satana"
                    value={formData.village_or_town}
                    onChange={(e) => setFormData({ ...formData, village_or_town: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Taluka *</label>
                  <select
                    value={formData.taluka}
                    onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                  >
                    <option value="Baglan">Baglan</option>
                    <option value="Deola">Deola</option>
                    <option value="Kalwan">Kalwan</option>
                    <option value="Malegaon">Malegaon</option>
                    <option value="Nashik">Nashik</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Coordinator / Headmaster Name</label>
                <input
                  type="text"
                  placeholder="e.g. Principal / Coordinator Name"
                  value={formData.coordinator_name}
                  onChange={(e) => setFormData({ ...formData, coordinator_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="+91 ..."
                    value={formData.coordinator_phone}
                    onChange={(e) => setFormData({ ...formData, coordinator_phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="school@example.com"
                    value={formData.coordinator_email}
                    onChange={(e) => setFormData({ ...formData, coordinator_email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Add School (शाळा जोडा)</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-3 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
