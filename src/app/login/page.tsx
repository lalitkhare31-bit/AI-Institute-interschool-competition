'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { supabase } from '@/lib/supabaseClient';
import { UserRole } from '@/types';
import {
  BrainCircuit,
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  School as SchoolIcon,
  Award,
} from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { loginAs, user } = useAuth();
  const { t, language } = useLanguage();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = identifier.trim().toLowerCase();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(
          language === 'mr'
            ? 'चुकीचा ईमेल किंवा पासवर्ड! कृपया योग्य क्रेडेंशियल प्रविष्ट करा.'
            : language === 'hi'
            ? 'गलत ईमेल या पासवर्ड! कृपया सही विवरण दर्ज करें।'
            : data.error || 'Invalid email or password! Please enter authorized credentials.'
        );
        setIsSubmitting(false);
        return;
      }

      if (supabase) {
        await supabase.auth.signInWithPassword({ email: cleanEmail, password }).catch(() => {});
      }

      loginAs('admin', data.user?.full_name);
      setIsSubmitting(false);
      const redirectUrl = searchParams.get('redirect') || '/admin/dashboard';
      router.replace(redirectUrl);
      router.refresh();
    } catch {
      setIsSubmitting(false);
      setError('Authentication failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-600 via-orange-600 to-amber-500 p-0.5 mx-auto shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-rose-400" />
            </div>
          </div>
          <span className="text-xs font-bold text-rose-700 uppercase tracking-widest bg-rose-100/80 px-3.5 py-1 rounded-full border border-rose-200">
            {language === 'mr' ? 'प्रशासकीय कक्ष' : language === 'hi' ? 'प्रशासन नियंत्रण' : 'Admin Control'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            {language === 'mr'
              ? 'प्रशासक लॉगिन'
              : language === 'hi'
              ? 'एडमिन पैनल लॉगिन'
              : 'Admin Portal Login'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {language === 'mr'
              ? 'स्पर्धा नियंत्रण कक्षात प्रवेश करण्यासाठी अधिकृत क्रेडेंशियल प्रविष्ट करा'
              : language === 'hi'
              ? 'प्रतियोगिता नियंत्रण कक्ष में प्रवेश के लिए अधिकृत क्रेडेंशियल दर्ज करें'
              : 'Authorized credentials required to access the central competition control panel'}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold leading-relaxed animate-in fade-in">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'mr' ? 'प्रशासक ईमेल' : language === 'hi' ? 'एडमिन ईमेल' : 'Admin Email'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="techrevolutee@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'mr' ? 'पासवर्ड' : language === 'hi' ? 'पासवर्ड' : 'Password / PIN'}
                </label>
                <Link href="/forgot-password" className="text-xs text-rose-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-700 hover:to-orange-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Signing In...' : (language === 'mr' ? 'प्रशासकीय कक्षात प्रवेश करा →' : language === 'hi' ? 'एडमिन पैनल में लॉगिन करें →' : 'Sign in to Admin Panel →')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Back to Home Link */}
        <p className="text-center text-xs text-slate-500">
          <Link href="/" className="font-semibold text-slate-600 hover:text-slate-900 transition">
            ← {language === 'mr' ? 'मुख्य पृष्ठावर परत जा' : language === 'hi' ? 'मुख्य पृष्ठ पर वापस जाएं' : 'Return to Home'}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center text-slate-400">Loading sign-in...</div>}>
      <LoginContent />
    </Suspense>
  );
}
