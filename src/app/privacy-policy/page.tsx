'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, CheckCircle, AlertTriangle } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3">
        <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Data Protection
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Privacy Policy & Child Safety Statement
        </h1>
        <p className="text-sm text-slate-500">
          Effective Date: 1 November 2026 • AI Institute Satana, Satana, Nashik District, Maharashtra
        </p>
      </div>

      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Our Commitment to Minor Privacy</p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Because this competition is designed for school students in Standards 8, 9, and 10 (minors), we collect only minimal information necessary for competition administration. We strictly DO NOT collect Aadhaar numbers, biometric details, or exact home addresses.
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
          <ul className="list-disc list-inside space-y-1 text-slate-600 pl-2">
            <li>Student full name, standard (8th, 9th, or 10th), and affiliated school name.</li>
            <li>Parent/guardian name and emergency telephone contact for consent verification.</li>
            <li>Competition submissions: quiz response logs, uploaded AI artwork, and project concept descriptions.</li>
            <li>Language preferences (Marathi, Hindi, or English).</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. How Information is Used</h2>
          <p className="text-slate-600">
            Information collected is strictly used to:
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-600 pl-2">
            <li>Verify eligibility for Standards 8, 9, and 10.</li>
            <li>Record and evaluate quiz submissions and student project proposals.</li>
            <li>Issue personalized, authenticated merit and participation certificates.</li>
            <li>Communicate official competition updates directly to school coordinators and parents.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Public Leaderboards & Concealment of Minors&apos; Data</h2>
          <p className="text-slate-600">
            On public result pages, only the student&apos;s name, school name, standard, and score are displayed. Student phone numbers, email addresses, and guardian contact details are strictly kept private and never published or shared with third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Third-Party Advertising & Commercialization</h2>
          <p className="text-slate-600">
            We DO NOT sell, rent, monetize, or license any student information or submitted intellectual property to third-party commercial entities or advertisers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">5. Contact Data Privacy Officer</h2>
          <p className="text-slate-600">
            For privacy inquiries, record correction, or deletion requests, contact the AI Institute Satana Privacy Officer at: <span className="font-semibold text-slate-900">privacy@aiinstitutesatana.edu.in</span>.
          </p>
        </section>
      </div>
    </div>
  );
}
