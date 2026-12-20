'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { Announcement } from '@/types';
import { Megaphone, Calendar, Tag, ArrowRight } from 'lucide-react';

export default function AnnouncementsPage() {
  const { t, language } = useLanguage();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    fetch('/api/announcements')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAnnouncements(data);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Official Bulletins
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Competition Announcements & Updates
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Real-time notifications regarding competition schedules, syllabus releases, round results, and Grand Finale instructions.
        </p>
      </div>

      <div className="space-y-6">
        {announcements.map((ann) => {
          const displayTitle =
            language === 'mr' && ann.title_mr
              ? ann.title_mr
              : language === 'hi' && ann.title_hi
              ? ann.title_hi
              : ann.title;

          const displayContent =
            language === 'mr' && ann.content_mr
              ? ann.content_mr
              : language === 'hi' && ann.content_hi
              ? ann.content_hi
              : ann.content;

          return (
            <div
              key={ann.id}
              className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                      ann.priority === 'urgent'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : ann.priority === 'important'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}
                  >
                    {ann.priority}
                  </span>
                  {ann.related_round_id && (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      {ann.related_round_id.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(ann.published_at).toLocaleDateString()}</span>
                </div>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900">{displayTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {displayContent}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
