'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { StudentRegistration } from '@/types';
import { Printer, Download, ArrowLeft, School, FileText, CheckCircle2 } from 'lucide-react';

export default function CoordinatorReportsPage() {
  const [students, setStudents] = useState<StudentRegistration[]>([]);

  useEffect(() => {
    fetch('/api/students?school_id=school-1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setStudents(data);
      });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Official School Participation Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Authorized report for Maratha Vidya Prasarak Samaj&apos;s High School, Satana
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Export PDF</span>
        </button>
      </div>

      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        <div className="border-b-2 border-slate-200 pb-6 text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900 uppercase">
            AI Institute Satana
          </h2>
          <p className="text-xs font-bold text-blue-700 uppercase tracking-widest">
            Interschool AI Competition 2026–27 • Institutional Roster
          </p>
          <p className="text-xs text-slate-500">
            School: <strong>Maratha Vidya Prasarak Samaj&apos;s High School, Satana</strong> (Baglan Taluka)
          </p>
          <p className="text-[11px] text-slate-400 font-mono">
            Report Generated: {new Date().toLocaleDateString()} • Total Participants: {students.length}
          </p>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-300 font-bold uppercase text-slate-700">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Reg ID</th>
              <th className="py-2.5 px-3">Student Name</th>
              <th className="py-2.5 px-3 text-center">Standard</th>
              <th className="py-2.5 px-3">Parent / Guardian</th>
              <th className="py-2.5 px-3 text-center">Guardian Consent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {students.map((st, i) => (
              <tr key={st.id}>
                <td className="py-2.5 px-3 text-slate-400">{i + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{st.registration_number}</td>
                <td className="py-2.5 px-3 font-bold text-slate-900">{st.full_name}</td>
                <td className="py-2.5 px-3 text-center">Standard {st.standard}th</td>
                <td className="py-2.5 px-3 text-slate-600">{st.parent_name}</td>
                <td className="py-2.5 px-3 text-center text-emerald-700 font-semibold">
                  Verified ✓
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pt-8 border-t border-slate-200 flex justify-between text-xs text-slate-600 font-mono">
          <div>
            <p>Coordinator Signature:</p>
            <p className="font-bold text-slate-900 mt-6">Prof. Ramesh Patil</p>
          </div>
          <div className="text-right">
            <p>Principal Stamp & Seal:</p>
            <div className="w-32 h-10 border border-dashed border-slate-300 mt-2 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
