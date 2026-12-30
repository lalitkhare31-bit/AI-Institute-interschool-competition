'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  BrainCircuit,
  Target,
  Users,
  Award,
  Sparkles,
  MapPin,
  CheckCircle,
  Building,
} from 'lucide-react';

export default function AboutPage() {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Organizer Profile
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          About AI Institute Satana
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Pioneering Artificial Intelligence awareness, practical computing, and digital creativity for school students in Satana, Baglan, and North Maharashtra.
        </p>
      </div>

      {/* Main Mission Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Our Vision – Empowering Rural India Through AI &amp; Technology
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            At AI Institute, Satana, our vision is to make quality technology education, Artificial Intelligence, and future-ready skills accessible to every student, regardless of their geographical or economic background.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            We aspire to transform rural and semi-urban students into confident innovators, skilled professionals, entrepreneurs, and responsible technology leaders by providing practical learning, industry-oriented training, and real-world problem-solving experiences.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            We envision a future where students from small towns and villages are not just consumers of technology but become creators of innovation, using AI and emerging technologies to solve real-world challenges and contribute to the growth of their communities and the nation.
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Our ultimate goal is to bridge the rural-urban digital divide and build a generation that is skilled, innovative, employable, and ready to lead the future.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 p-3 rounded-xl border border-blue-200 w-fit">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>AI Institute Satana Campus, Tilak Road, Satana, Taluka Baglan, Nashik - 423301</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-gradient-to-br from-blue-900 to-indigo-950 p-6 rounded-2xl text-white space-y-4">
          <BrainCircuit className="w-10 h-10 text-cyan-400" />
          <h3 className="text-lg font-bold">Key Pillars</h3>
          <ul className="text-xs space-y-2.5 text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Foundation in Ethical & Responsible AI</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Equal Digital Opportunity for Rural Schools</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Hands-on Prompt Engineering & Problem Solving</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Child Privacy First Architecture</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Practical Learning</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Moving beyond passive theory to active experimentation — generating images, engineering prompts, and designing tangible AI concepts.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Interschool Collaboration</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Bringing together schools across Satana, Nampur, Deola, Kalwan, and Malegaon to foster cross-school camaraderie and peer learning.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Merit & Recognition</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every participant receives an authenticated digital certificate, while top finalists present before our panel of AI educators and researchers.
          </p>
        </div>
      </div>
    </div>
  );
}
