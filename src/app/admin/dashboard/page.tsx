'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  Building2,
  Trophy,
  Palette,
  Lightbulb,
  FileText,
  Award,
  Settings,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  History,
  Landmark,
  Image as ImageIcon,
  LogOut,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-rose-500/30 text-rose-200 border border-rose-400/30 text-xs font-bold">
                Administrator Control Panel
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Live System Database Connected
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              AI Institute Satana Administration
            </h1>

            <p className="text-xs sm:text-sm text-slate-300">
              Live competition telemetry across Satana, Baglan, and Nashik district schools
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/rounds"
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Manage Rounds
            </Link>
            <Link
              href="/admin/settings"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition"
            >
              System Settings
            </Link>
            <button
              onClick={() => logout()}
              className="px-4 py-2.5 bg-white/10 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-1.5 border border-white/15"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Database-Backed Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
              Std 8, 9, 10
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{stats?.totalStudents || 0}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Students Enrolled
          </p>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between">
            <span>Std 8: {stats?.studentsByStandard?.standard8 || 0}</span>
            <span>Std 9: {stats?.studentsByStandard?.standard9 || 0}</span>
            <span>Std 10: {stats?.studentsByStandard?.standard10 || 0}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <Building2 className="w-5 h-5 text-amber-600" />
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              {stats?.verifiedSchools || 0} Verified
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{stats?.totalSchools || 0}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Registered Schools
          </p>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-amber-600 font-semibold">
            {stats?.pendingSchools || 0} Pending Verification
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <Palette className="w-5 h-5 text-purple-600" />
            <span className="text-[11px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
              Round 2
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{stats?.imageSubmissionsCount || 0}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Image Submissions
          </p>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Prompt Engineering Art
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <Lightbulb className="w-5 h-5 text-emerald-600" />
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              Round 3
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{stats?.conceptSubmissionsCount || 0}</p>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Concept Proposals
          </p>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Finale Candidates
          </div>
        </div>
      </div>

      {/* Admin Modules Navigation Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Administrative Modules</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            href="/admin/students"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition space-y-2 group"
          >
            <Users className="w-6 h-6 text-blue-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Student Records</h3>
            <p className="text-xs text-slate-500">Search, filter, view consents, export lists</p>
          </Link>

          <Link
            href="/admin/schools"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-amber-500 hover:shadow-md transition space-y-2 group"
          >
            <Building2 className="w-6 h-6 text-amber-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Schools Directory</h3>
            <p className="text-xs text-slate-500">Approve/reject pending school registrations</p>
          </Link>

          <Link
            href="/admin/rounds"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-500 hover:shadow-md transition space-y-2 group"
          >
            <Clock className="w-6 h-6 text-indigo-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Round Schedules</h3>
            <p className="text-xs text-slate-500">Configure round dates, deadlines & status</p>
          </Link>

          <Link
            href="/admin/quiz"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-purple-500 hover:shadow-md transition space-y-2 group"
          >
            <FileText className="w-6 h-6 text-purple-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Quiz Questions</h3>
            <p className="text-xs text-slate-500">Manage 10 questions, answers & marks</p>
          </Link>

          <Link
            href="/admin/submissions"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-cyan-500 hover:shadow-md transition space-y-2 group"
          >
            <Palette className="w-6 h-6 text-cyan-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Student Submissions</h3>
            <p className="text-xs text-slate-500">Review images, prompts, and concepts</p>
          </Link>

          <Link
            href="/admin/results"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-amber-500 hover:shadow-md transition space-y-2 group"
          >
            <Trophy className="w-6 h-6 text-amber-500 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Publish Results</h3>
            <p className="text-xs text-slate-500">Rankings, scores, and public leaderboard</p>
          </Link>

          <Link
            href="/admin/announcements"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-rose-500 hover:shadow-md transition space-y-2 group"
          >
            <FileText className="w-6 h-6 text-rose-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Announcements</h3>
            <p className="text-xs text-slate-500">Publish circulars and banner alerts</p>
          </Link>

          <Link
            href="/admin/certificates"
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 hover:shadow-md transition space-y-2 group"
          >
            <Award className="w-6 h-6 text-emerald-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Certificates</h3>
            <p className="text-xs text-slate-500">Issue authenticated registration numbers</p>
          </Link>

          <Link
            href="/admin/mla-initiatives"
            className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border-2 border-orange-300 shadow-sm hover:border-orange-500 hover:shadow-md transition space-y-2 group"
          >
            <Landmark className="w-6 h-6 text-orange-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">MLA Initiatives</h3>
            <p className="text-xs text-slate-500">Add/edit/remove homepage विकास कामे, योजना & प्रकल्प cards</p>
          </Link>

          <Link
            href="/admin/gallery"
            className="p-5 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border-2 border-indigo-200 shadow-sm hover:border-indigo-500 hover:shadow-md transition space-y-2 group"
          >
            <ImageIcon className="w-6 h-6 text-indigo-600 group-hover:scale-110 transition" />
            <h3 className="text-sm font-bold text-slate-900">Photo Gallery</h3>
            <p className="text-xs text-slate-500">Upload and manage competition, event & workshop photos</p>
          </Link>
        </div>
      </div>

      {/* Live Audit Log Feed */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" />
            Live Database Audit Trail
          </h3>
          <span className="text-xs text-slate-400 font-mono">Immutable Security Log</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs font-mono">
          {stats?.auditLogs?.map((log: any) => (
            <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-slate-600">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-800 text-[10px]">
                  {log.action}
                </span>
                <span className="font-semibold text-slate-900">{log.actor_name}</span>
                <span className="text-slate-400 hidden md:inline">({log.entity_type})</span>
                <span className="text-slate-500 line-clamp-1">{log.details}</span>
              </div>
              <span className="text-slate-400 text-[10px] shrink-0">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
