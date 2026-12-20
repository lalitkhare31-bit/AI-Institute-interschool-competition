'use client';

import React from 'react';
import { School, MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react';

export default function CoordinatorProfilePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          School Coordinator Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Institutional accreditation and coordinator credentials
        </p>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xl">
            MVP
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Maratha Vidya Prasarak Samaj&apos;s High School, Satana
            </h2>
            <p className="text-xs text-slate-500">Coordinator: Prof. Ramesh Patil</p>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Participating School
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
            <span className="text-slate-400 font-semibold block">Taluka / District</span>
            <span className="font-bold text-slate-800">Baglan Taluka, Nashik District</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
            <span className="text-slate-400 font-semibold block">State</span>
            <span className="font-bold text-slate-800">Maharashtra, India</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
            <span className="text-slate-400 font-semibold block">Coordinator Email</span>
            <span className="font-bold text-slate-800">ramesh.patil@mvpsatana.edu.in</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
            <span className="text-slate-400 font-semibold block">Contact Phone</span>
            <span className="font-bold text-slate-800">+91 98230 11223</span>
          </div>
        </div>
      </div>
    </div>
  );
}
