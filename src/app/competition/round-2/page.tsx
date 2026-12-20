'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Palette,
  Sparkles,
  Calendar,
  Award,
  ArrowRight,
  ShieldAlert,
  Image as ImageIcon,
} from 'lucide-react';

export default function Round2DetailsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-bold rounded-full">
            ROUND 2
          </span>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
            Dates To Be Announced
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          AI Image Generation & Prompt Engineering Challenge
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          Learn the art of prompt crafting by creating an evocative, original visual using generative AI tools on the theme of rural Maharashtra innovation.
        </p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Calendar className="w-8 h-8 text-purple-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Scheduled Date</p>
            <p className="text-sm font-bold text-slate-900">To be announced soon</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Palette className="w-8 h-8 text-indigo-600" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Results Announced</p>
            <p className="text-sm font-bold text-slate-900">To be announced soon</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3.5">
          <Award className="w-8 h-8 text-amber-500" />
          <div>
            <p className="text-xs text-slate-500 font-medium">Evaluation Criteria</p>
            <p className="text-sm font-bold text-slate-900">50 Marks Rubric</p>
          </div>
        </div>
      </div>

      {/* Theme Card */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-10 text-white space-y-4">
        <span className="text-xs font-bold text-purple-300 uppercase tracking-widest bg-purple-950 px-3 py-1 rounded-full border border-purple-800">
          Official Round 2 Theme
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          &quot;AI for Rural & Agricultural Innovation in Maharashtra&quot;
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Students are invited to imagine the future of Satana, Baglan, and Indian villages where AI-powered drones, smart solar pumps, automated soil sensors, and rural school learning robots transform lives.
        </p>
      </div>

      {/* Allowed Tools & Rubric */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" /> Allowed AI Tools
          </h3>
          <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
            <li>Microsoft Copilot / Bing Image Creator (DALL-E 3)</li>
            <li>Canva Magic Media (Student free tier)</li>
            <li>Adobe Firefly (Web tier)</li>
            <li>Craiyon / Stable Diffusion Web</li>
            <li>Any safe, age-appropriate AI image generator</li>
          </ul>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" /> Evaluation Rubric (50 Pts)
          </h3>
          <ul className="text-xs text-slate-600 space-y-2">
            <li className="flex justify-between border-b border-slate-100 pb-1">
              <span>Theme Relevance & Storytelling</span>
              <span className="font-bold text-slate-900">15 Pts</span>
            </li>
            <li className="flex justify-between border-b border-slate-100 pb-1">
              <span>Prompt Quality & Craftsmanship</span>
              <span className="font-bold text-slate-900">15 Pts</span>
            </li>
            <li className="flex justify-between border-b border-slate-100 pb-1">
              <span>Artistic & Visual Originality</span>
              <span className="font-bold text-slate-900">10 Pts</span>
            </li>
            <li className="flex justify-between">
              <span>Responsible & Safe AI Usage</span>
              <span className="font-bold text-slate-900">10 Pts</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Submission CTA */}
      <div className="p-6 bg-slate-100 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-slate-900">Submit Your AI Artwork</h4>
          <p className="text-xs text-slate-600">Submissions are active through the student dashboard.</p>
        </div>
        <Link
          href="/student/round-2"
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow transition shrink-0"
        >
          Open Submission Form →
        </Link>
      </div>
    </div>
  );
}
