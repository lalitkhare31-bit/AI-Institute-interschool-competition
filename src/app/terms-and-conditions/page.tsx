'use client';

import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Legal Terms
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Terms & Conditions
        </h1>
        <p className="text-sm text-slate-500">
          AI Institute Satana Interschool Artificial Intelligence Competition 2026–27
        </p>
      </div>

      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Eligibility</h2>
          <p className="text-slate-600">
            Participation is open to enrolled students of Standards 8, 9, and 10 in recognized schools located in Satana, Baglan, and Nashik district. Proof of enrollment may be verified through the participating school coordinator.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Free Educational Participation</h2>
          <p className="text-slate-600">
            Participation in all 3 competition rounds is strictly free of charge. No student, parent, or school shall be required to pay any entrance or certificate fee.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Original Work & Plagiarism</h2>
          <p className="text-slate-600">
            Submissions in Round 2 (AI Image Prompting) and Round 3 (Concept Challenge) must reflect the student&apos;s own creative ideas and prompt craftsmanship. Directly copying another student&apos;s work is grounds for disqualification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Decision of Evaluation Jury</h2>
          <p className="text-slate-600">
            The scores, rankings, and awards determined by the appointed jury panel and published by AI Institute Satana are final and binding in all respects.
          </p>
        </section>
      </div>
    </div>
  );
}
