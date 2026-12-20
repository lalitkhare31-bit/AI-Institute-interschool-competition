'use client';

import React, { useState, useEffect } from 'react';
import { Announcement } from '@/types';
import { Megaphone, PlusCircle, CheckCircle2 } from 'lucide-react';

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    title_mr: '',
    title_hi: '',
    content: '',
    content_mr: '',
    content_hi: '',
    priority: 'normal' as 'normal' | 'important' | 'urgent',
  });
  const [success, setSuccess] = useState('');

  const fetchAnnouncements = () => {
    fetch('/api/announcements?admin=true')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAnnouncements(data);
      });
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setSuccess('Announcement published successfully!');
        setShowCreate(false);
        setFormData({
          title: '',
          title_mr: '',
          title_hi: '',
          content: '',
          content_mr: '',
          content_hi: '',
          priority: 'normal',
        });
        setTimeout(() => setSuccess(''), 3000);
        fetchAnnouncements();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Announcements & Bulletins Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Publish circulars, rule changes, and banner alerts across Marathi, Hindi & English
          </p>
        </div>

        <button
          onClick={() => setShowCreate(!showCreate)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showCreate ? 'Cancel' : 'Create Announcement'}</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
            New Official Announcement
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Title (English) *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Round 1 Quiz Results Published"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Title (मराठी)</label>
              <input
                type="text"
                value={formData.title_mr}
                onChange={(e) => setFormData({ ...formData, title_mr: e.target.value })}
                placeholder="उदा. फेरी १ क्विझ निकाल जाहीर"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Title (हिन्दी)</label>
              <input
                type="text"
                value={formData.title_hi}
                onChange={(e) => setFormData({ ...formData, title_hi: e.target.value })}
                placeholder="उदा. चरण 1 क्विज़ परिणाम घोषित"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Announcement Content (English) *</label>
            <textarea
              rows={3}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Content (मराठी)</label>
              <textarea
                rows={2}
                value={formData.content_mr}
                onChange={(e) => setFormData({ ...formData, content_mr: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Content (हिन्दी)</label>
              <textarea
                rows={2}
                value={formData.content_hi}
                onChange={(e) => setFormData({ ...formData, content_hi: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="normal">Normal Priority</option>
              <option value="important">Important Priority</option>
              <option value="urgent">Urgent / Breaking Notice</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Publish Announcement Now
          </button>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map((ann) => (
          <div key={ann.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-blue-700 uppercase bg-blue-50 px-2 py-0.5 rounded">
                {ann.priority}
              </span>
              <span className="text-slate-400">{new Date(ann.published_at).toLocaleDateString()}</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900">{ann.title}</h3>
            <p className="text-slate-600">{ann.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
