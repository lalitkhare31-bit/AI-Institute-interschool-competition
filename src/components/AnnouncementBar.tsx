'use client';

import React, { useState, useEffect } from 'react';
import { Megaphone, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const AnnouncementBar: React.FC = () => {
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.is_announcement_active && data.announcement_banner) {
          setAnnouncement(data.announcement_banner);
        }
      })
      .catch(() => {
        // Fallback banner
        setAnnouncement('AI Institute Satana Interschool AI Competition 2026–27 — Registrations are now open for Standards 8, 9 & 10!');
      });
  }, []);

  if (!announcement || isDismissed) return null;

  return (
    <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white text-xs sm:text-sm px-4 py-2 border-b border-blue-800/40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="inline-flex items-center justify-center p-1 bg-amber-500/20 text-amber-300 rounded-md shrink-0">
            <Megaphone className="w-3.5 h-3.5 animate-pulse" />
          </span>
          <p className="font-medium truncate text-blue-100">
            {announcement}
          </p>
          <Link
            href="/announcements"
            className="hidden md:inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline font-semibold ml-2 shrink-0 text-xs"
          >
            View Details <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <button
          onClick={() => setIsDismissed(true)}
          className="p-1 text-slate-300 hover:text-white rounded hover:bg-white/10 shrink-0 transition"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
