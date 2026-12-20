'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { User, School, CheckCircle2, ShieldCheck, MapPin, Phone } from 'lucide-react';

export default function StudentProfilePage() {
  const { user, studentData } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Student Profile & Registration Records
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Official enrollment details verified with guardian consent
        </p>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-sm">
            {(studentData?.full_name || 'T').charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {studentData?.full_name || 'Tanmay Rahul Ahire'}
            </h2>
            <p className="text-xs text-slate-500 font-mono font-bold text-blue-700">
              Reg ID: {studentData?.registration_number || 'AIS-2026-1001'}
            </p>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Participant
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-slate-500 text-xs font-semibold block">School</span>
            <span className="font-bold text-slate-900">
              {studentData?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana"}
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-slate-500 text-xs font-semibold block">Standard</span>
            <span className="font-bold text-slate-900">
              Standard {studentData?.standard || '10'}th
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-slate-500 text-xs font-semibold block">Town / Taluka</span>
            <span className="font-bold text-slate-900">
              {studentData?.village_or_town || 'Satana'}, Baglan Taluka
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-slate-500 text-xs font-semibold block">Parent / Guardian</span>
            <span className="font-bold text-slate-900">
              {studentData?.parent_name || 'Rahul K. Ahire'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Guardian Consent Status: Recorded on 1 Nov 2026</span>
          </div>
          <Link href="/guardian-consent" className="font-bold underline hover:text-emerald-800">
            View Consent Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
