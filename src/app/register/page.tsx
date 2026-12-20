'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { School, StudentRegistration } from '@/types';
import {
  BrainCircuit,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  School as SchoolIcon,
  User,
  HeartHandshake,
  Download,
} from 'lucide-react';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preSelectedSchool = searchParams.get('school_id');

  const { loginAs } = useAuth();
  const { t } = useLanguage();

  const [schools, setSchools] = useState<School[]>([]);
  const [loadingSchools, setLoadingSchools] = useState(true);

  const [formData, setFormData] = useState({
    full_name: '',
    standard: '10' as '8' | '9' | '10',
    school_id: preSelectedSchool || '',
    school_name: '',
    village_or_town: 'Satana',
    parent_name: '',
    parent_contact: '',
    email: '',
    preferred_language: 'mr' as 'en' | 'mr' | 'hi',
    guardian_consent_status: false,
    rules_accepted: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successStudent, setSuccessStudent] = useState<StudentRegistration | null>(null);

  useEffect(() => {
    fetch('/api/schools')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSchools(data);
          if (preSelectedSchool) {
            const found = data.find((s) => s.id === preSelectedSchool);
            if (found) {
              setFormData((prev) => ({
                ...prev,
                school_id: found.id,
                school_name: found.school_name,
                village_or_town: found.village_or_town || prev.village_or_town,
              }));
            }
          }
        }
        setLoadingSchools(false);
      })
      .catch(() => setLoadingSchools(false));
  }, [preSelectedSchool]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.full_name.trim()) {
      setError('Please provide student full name.');
      return;
    }
    if ((!formData.school_id || formData.school_id === 'other') && !formData.school_name.trim()) {
      setError('Please provide or select your school name.');
      return;
    }
    if (!formData.parent_name.trim()) {
      setError('Please provide parent or guardian full name.');
      return;
    }
    if (!formData.parent_contact.trim()) {
      setError('Please provide a valid parent or guardian phone number.');
      return;
    }
    if (!formData.guardian_consent_status) {
      setError('Guardian consent is mandatory for minors under the child privacy policy.');
      return;
    }
    if (!formData.rules_accepted) {
      setError('Please accept the competition rules and regulations.');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedSchool = schools.find((s) => s.id === formData.school_id);
      const payload = {
        ...formData,
        school_id: formData.school_id === 'other' ? '' : formData.school_id,
        school_name: formData.school_id === 'other' ? formData.school_name.trim() : (selectedSchool?.school_name || formData.school_name),
      };

      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit registration');
      }

      setSuccessStudent(data);
      // Automatically log student in with real Supabase registration data
      loginAs('student', data.full_name, data);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successStudent) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Registration Confirmed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Enrollment Successful!
            </h1>
            <p className="text-sm text-slate-600">
              Welcome to AI Institute Satana Interschool AI Competition 2026–27.
            </p>
          </div>

          {/* Registration Slip */}
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-3 font-mono text-xs text-slate-700">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-sans">Registration Number:</span>
              <span className="font-bold text-blue-700 text-sm">{successStudent.registration_number}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-sans">Student Name:</span>
              <span className="font-bold text-slate-900">{successStudent.full_name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-sans">School:</span>
              <span className="font-bold text-slate-900">{successStudent.school_name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500 font-sans">Standard:</span>
              <span className="font-bold text-slate-900">Standard {successStudent.standard}th</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Guardian Consent:</span>
              <span className="font-bold text-emerald-600">Verified & Recorded ✓</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/student/dashboard"
              className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow transition text-center"
            >
              Enter Student Dashboard →
            </Link>
            <Link
              href="/competition/round-1"
              className="py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition text-center"
            >
              Review Round 1 Quiz Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3 text-center sm:text-left">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Free Enrollment
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Student Registration (Standards 8, 9 & 10)
        </h1>
        <p className="text-sm text-slate-600">
          Join students across Satana, Baglan, and Nashik district in exploring Artificial Intelligence.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Student Information */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              1. Student Details
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student&apos;s Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="e.g. Tanmay Rahul Ahire"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enrolled Standard *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['8', '9', '10'] as const).map((std) => (
                    <button
                      key={std}
                      type="button"
                      onClick={() => setFormData({ ...formData, standard: std })}
                      className={`py-2 text-xs font-bold rounded-xl border transition ${
                        formData.standard === std
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/20'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Std {std}th
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Language *
                </label>
                <select
                  value={formData.preferred_language}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preferred_language: e.target.value as 'en' | 'mr' | 'hi',
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                >
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: School & Location */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              2. School & Location
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Select Your School (शाळा निवडा) *
              </label>
              <select
                required
                value={formData.school_id}
                onChange={(e) => {
                  const val = e.target.value;
                  const selected = schools.find((s) => s.id === val);
                  setFormData((prev) => ({
                    ...prev,
                    school_id: val,
                    school_name: selected ? selected.school_name : (val === 'other' ? '' : prev.school_name),
                    village_or_town: selected ? selected.village_or_town : prev.village_or_town,
                  }));
                }}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
              >
                <option value="">-- सटाणा-बागलाण तालुक्यातील शाळा निवडा (एकूण २० शाळा) --</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.school_name} — {s.village_or_town} ({s.taluka})
                  </option>
                ))}
                <option value="other">➕ इतर शाळा (Other School - स्वतः नाव प्रविष्ट करा)</option>
              </select>

              {(formData.school_id === 'other' || schools.length === 0) && (
                <div className="mt-2.5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    शाळेचे नाव प्रविष्ट करा (Enter School Name) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. मराठा हायस्कूल, सटाणा"
                    value={formData.school_name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, school_name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Village or Town *
              </label>
              <input
                type="text"
                required
                value={formData.village_or_town}
                onChange={(e) => setFormData({ ...formData, village_or_town: e.target.value })}
                placeholder="e.g. Satana, Nampur, Deola"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Section 3: Parent/Guardian & Minor Consent */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              3. Parent / Guardian Consent (Mandatory for Minors)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Parent / Guardian Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.parent_name}
                  onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                  placeholder="e.g. Rahul K. Ahire"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Parent / Guardian Phone Contact *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.parent_contact}
                  onChange={(e) => setFormData({ ...formData, parent_contact: e.target.value })}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs text-slate-700">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.guardian_consent_status}
                  onChange={(e) =>
                    setFormData({ ...formData, guardian_consent_status: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 mt-0.5 shrink-0"
                />
                <span className="leading-snug">
                  <strong className="text-slate-900">Guardian Consent Confirmation:</strong> I confirm that I am the parent or legal guardian of this student. I permit them to participate in the AI competition rounds and agree to the{' '}
                  <Link href="/guardian-consent" target="_blank" className="text-blue-600 underline">
                    Child Safety & Consent Policy
                  </Link>.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.rules_accepted}
                  onChange={(e) =>
                    setFormData({ ...formData, rules_accepted: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 mt-0.5 shrink-0"
                />
                <span className="leading-snug">
                  I accept the{' '}
                  <Link href="/competition-rules" target="_blank" className="text-blue-600 underline">
                    Competition Rules & Regulations
                  </Link>{' '}
                  and understand that all work submitted must be original.
                </span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Registering...' : 'Complete Registration & Get ID'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto py-24 text-center text-slate-400">Loading registration form...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
