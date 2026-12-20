'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  BrainCircuit,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Award,
  Globe,
  ExternalLink,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      {/* Top Banner with Trust & Child Safety Badge */}
      <div className="bg-slate-900/80 border-b border-slate-800/80 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 text-slate-300">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <p className="font-semibold text-slate-200">
                Child Safety & Privacy Conscious Platform
              </p>
              <p className="text-slate-400">
                Designed for students in Standards 8–10 with mandatory guardian consent and strict data protection.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-400 shrink-0">
            <Link href="/guardian-consent" className="hover:text-cyan-300 underline font-medium">
              Guardian Consent Notice
            </Link>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-cyan-300 underline font-medium">
              Data Privacy
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Column 1: Institute Branding */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-white px-3.5 py-2 rounded-xl shadow-md inline-flex items-center justify-center">
                <img
                  src="/images/ai-institute-logo-clean.png"
                  alt="AI Institute Satana - Learn Earn Grow"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Interschool AI Competition 2026–27</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">
              {t('footerAbout')}
            </p>

            <div className="space-y-2 text-xs text-slate-400 pt-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  AI Institute Satana Campus, Tilak Road, Satana, Taluka Baglan, District Nashik - 423301, Maharashtra, India
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>hr@grambytesnexus.in</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>+91 9404905336 (Student Support Desk)</span>
              </div>
            </div>
          </div>

          {/* Column 2: Competition Rounds */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              {t('rounds')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/competition/round-1" className="hover:text-cyan-400 transition">
                  Round 1: General AI Quiz
                </Link>
              </li>
              <li>
                <Link href="/competition/round-2" className="hover:text-cyan-400 transition">
                  Round 2: AI Image Generation
                </Link>
              </li>
              <li>
                <Link href="/competition/round-3" className="hover:text-cyan-400 transition">
                  Round 3: AI Concept Challenge
                </Link>
              </li>
              <li>
                <Link href="/competition" className="hover:text-cyan-400 transition font-semibold text-blue-400">
                  Full Schedule & Rules →
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-cyan-400 transition">
                  {t('results')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Portals & Navigation */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/login" className="hover:text-cyan-400 transition">
                  {t('studentLogin')}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-cyan-400 transition">
                  {t('registerNow')}
                </Link>
              </li>
              <li>
                <Link href="/schools" className="hover:text-cyan-400 transition">
                  {t('schools')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Compliance & Policies */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              {t('footerLegal')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy-policy" className="hover:text-cyan-400 transition">
                  {t('privacyPolicy')}
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-cyan-400 transition">
                  {t('termsConditions')}
                </Link>
              </li>
              <li>
                <Link href="/competition-rules" className="hover:text-cyan-400 transition">
                  {t('rulesRegulations')}
                </Link>
              </li>
              <li>
                <Link href="/guardian-consent" className="hover:text-cyan-400 transition">
                  {t('guardianConsent')}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-cyan-400 transition">
                  {t('faq')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cyan-400 transition">
                  {t('contact')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Language Selector */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © 2026–2027 AI Institute Satana, Satana, Nashik, Maharashtra. {t('allRightsReserved')}
          </p>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">Language:</span>
            <button
              onClick={() => setLanguage('mr')}
              className={`hover:text-white transition ${language === 'mr' ? 'text-cyan-400 font-bold underline' : ''}`}
            >
              मराठी
            </button>
            <span>•</span>
            <button
              onClick={() => setLanguage('hi')}
              className={`hover:text-white transition ${language === 'hi' ? 'text-cyan-400 font-bold underline' : ''}`}
            >
              हिन्दी
            </button>
            <span>•</span>
            <button
              onClick={() => setLanguage('en')}
              className={`hover:text-white transition ${language === 'en' ? 'text-cyan-400 font-bold underline' : ''}`}
            >
              English
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
