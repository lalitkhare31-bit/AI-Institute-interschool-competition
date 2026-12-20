'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, UserCheck, HeartHandshake } from 'lucide-react';

export default function GuardianConsentPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3">
        <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Child Protection Protocol
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Guardian Consent & Minor Safety Policy
        </h1>
        <p className="text-sm text-slate-500">
          Statutory Child Safety Notice for Parents & Guardians • Standards 8, 9 & 10
        </p>
      </div>

      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 flex items-start gap-3">
          <HeartHandshake className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Why Guardian Consent is Mandatory</p>
            <p className="text-xs text-blue-800 mt-0.5">
              The AI Institute Satana Interschool AI Competition engages students who are minors (under 18 years of age). In alignment with Indian child protection and digital safety principles, explicit guardian consent is verified prior to student participation in online rounds.
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">What Parents and Guardians Consent To:</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Permission for the student to participate in the 3 academic rounds of the Interschool AI Competition 2026–27.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Permission to display the student&apos;s name, school name, standard, and competition score on the authenticated leaderboard.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Permission for AI Institute Satana to issue an authenticated participation or merit certificate with a verifiable registration code.</span>
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="text-base font-bold text-slate-900">What We Guarantee Parents and Guardians:</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>We never collect Aadhaar numbers, biometric data, or residential street addresses.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>We never display parent phone numbers or email addresses to the public or other students.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>Student project submissions are used purely for academic jury evaluation and never sold or commercialized.</span>
            </li>
          </ul>
        </section>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link
            href="/register"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Proceed to Student Enrollment with Guardian Consent →
          </Link>
        </div>
      </div>
    </div>
  );
}
