'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { School, StudentRegistration } from '@/types';
import {
  School as SchoolIcon,
  Users,
  CheckCircle2,
  Calendar,
  FileDown,
  UserPlus,
  ShieldCheck,
  Building2,
  Clock,
  ArrowRight,
} from 'lucide-react';

export default function CoordinatorDashboardPage() {
  const { user, loginAs } = useAuth();
  const [school, setSchool] = useState<School | null>(null);
  const [students, setStudents] = useState<StudentRegistration[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'coordinator') {
      loginAs('coordinator');
    }
  }, [user, loginAs]);

  useEffect(() => {
    fetch('/api/schools')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSchool(data[0]); // MVP High School Satana
        }
      });

    fetch('/api/students?school_id=school-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setStudents(data);
        }
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Coordinator Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold">
                School Coordinator Portal
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Verified Institution
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {school?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana"}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300">
              Coordinator: <strong className="text-white">{user?.full_name || 'Prof. Ramesh Patil'}</strong> • Satana, Baglan Taluka
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={`/register?school_id=${school?.id || 'school-1'}`}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Enroll Student</span>
            </Link>
            <Link
              href="/school/reports"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4" />
              <span>School Report</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{students.length}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Enrolled Students
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">
            {students.filter((s) => s.guardian_consent_status).length} / {students.length}
          </p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Guardian Consents Verified
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <p className="text-xl font-black text-slate-900">15 Dec 2026</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Upcoming: Round 1 Quiz
          </p>
        </div>
      </div>

      {/* Enrolled Students List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Enrolled Students from Your School</h2>
            <p className="text-xs text-slate-500">Standards 8th, 9th, and 10th</p>
          </div>
          <Link href="/school/students" className="text-xs font-bold text-blue-600 hover:underline">
            Manage All Students →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                <th className="pb-3 px-3">Reg ID</th>
                <th className="pb-3 px-3">Student Full Name</th>
                <th className="pb-3 px-3 text-center">Standard</th>
                <th className="pb-3 px-3">Guardian Consent</th>
                <th className="pb-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-mono font-bold text-blue-700">
                    {st.registration_number}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {st.full_name}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-slate-700">
                    Std {st.standard}th
                  </td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Recorded
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
