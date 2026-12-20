'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { StudentRegistration } from '@/types';
import { Search, UserPlus, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function CoordinatorStudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStandard, setSelectedStandard] = useState('all');

  useEffect(() => {
    fetch('/api/students?school_id=school-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setStudents(data);
      });
  }, []);

  const filtered = students.filter((s) => {
    const matchStd = selectedStandard === 'all' || s.standard === selectedStandard;
    const matchSearch =
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.registration_number.toLowerCase().includes(search.toLowerCase());
    return matchStd && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            School Student Roster
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Registered participants for Maratha Vidya Prasarak Samaj&apos;s High School, Satana
          </p>
        </div>

        <Link
          href="/register?school_id=school-1"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Student</span>
        </Link>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search student by name or Reg ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={selectedStandard}
          onChange={(e) => setSelectedStandard(e.target.value)}
          className="px-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
        >
          <option value="all">All Standards (8, 9, 10)</option>
          <option value="8">Standard 8th</option>
          <option value="9">Standard 9th</option>
          <option value="10">Standard 10th</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
              <th className="py-3.5 px-4">Reg ID</th>
              <th className="py-3.5 px-4">Student Name</th>
              <th className="py-3.5 px-4 text-center">Standard</th>
              <th className="py-3.5 px-4">Parent / Guardian</th>
              <th className="py-3.5 px-4">Consent Status</th>
              <th className="py-3.5 px-4">Eligibility</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                  {s.registration_number}
                </td>
                <td className="py-3.5 px-4 font-bold text-slate-900">{s.full_name}</td>
                <td className="py-3.5 px-4 text-center font-bold text-slate-700">Std {s.standard}th</td>
                <td className="py-3.5 px-4 text-slate-600">{s.parent_name}</td>
                <td className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Recorded
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-sm">
            No students found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
