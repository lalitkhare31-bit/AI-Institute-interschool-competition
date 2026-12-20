'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { KeyRound, ArrowLeft, CheckCircle2, Phone } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [identifier, setIdentifier] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
          <KeyRound className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">Account Recovery</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            For students in Standards 8, 9 & 10 and School Coordinators
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-left space-y-1">
              <p className="font-bold">Recovery Instructions Sent</p>
              <p>
                If an account exists for {identifier}, instructions have been dispatched to your registered parent contact or school coordinator.
              </p>
            </div>
            <Link
              href="/login"
              className="block w-full py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Enter Registration ID or Parent Phone *
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. AIS-2026-1001 or +91 98220 54321"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow transition"
            >
              Request Password Reset / PIN
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          <p className="flex items-center justify-center gap-1">
            <Phone className="w-3.5 h-3.5 text-blue-600" />
            <span>Need immediate help? Call Helpdesk: +91 9404905336</span>
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline pt-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
