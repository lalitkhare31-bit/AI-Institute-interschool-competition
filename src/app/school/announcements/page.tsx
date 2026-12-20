'use client';

import React, { useState, useEffect } from 'react';
import { Announcement } from '@/types';
import { Megaphone, Calendar } from 'lucide-react';

export default function CoordinatorAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    fetch('/api/announcements')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAnnouncements(data);
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Coordinator Official Announcements
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Official notifications and administrative circulars for school coordinators
        </p>
      </div>

      <div className="space-y-4">
        {announcements.map((ann) => (
          <div key={ann.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded">
                {ann.priority}
              </span>
              <span>{new Date(ann.published_at).toLocaleDateString()}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">{ann.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{ann.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
