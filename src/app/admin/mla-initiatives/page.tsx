'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  ArrowLeft,
  CheckCircle2,
  Rocket,
  HeartHandshake,
  Landmark,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

type Section = 'vikasKame' | 'chaluKame' | 'yojana' | 'newProjects';

interface MlaItem {
  id: string;
  title_en: string;
  title_mr: string;
  title_hi: string;
  cat_en: string;
  cat_mr: string;
  cat_hi: string;
  desc_en: string;
  desc_mr: string;
  desc_hi: string;
  metric_en: string;
  metric_mr: string;
  metric_hi: string;
  status_en: string;
  status_mr: string;
  status_hi: string;
  image_url?: string;
  portal_url?: string;
  portal_name_mr?: string;
  portal_name_hi?: string;
  portal_name_en?: string;
}

const EMPTY_ITEM: Omit<MlaItem, 'id'> = {
  title_en: '',
  title_mr: '',
  title_hi: '',
  cat_en: '',
  cat_mr: '',
  cat_hi: '',
  desc_en: '',
  desc_mr: '',
  desc_hi: '',
  metric_en: '',
  metric_mr: '',
  metric_hi: '',
  status_en: 'Completed',
  status_mr: 'पूर्ण झालेले काम',
  status_hi: 'पूर्ण कार्य',
  image_url: '',
  portal_url: '',
  portal_name_mr: '',
  portal_name_hi: '',
  portal_name_en: '',
};

const SECTION_META = {
  vikasKame: {
    label: 'त्यांनी केलेले विकास कामे',
    labelEn: 'Development Works',
    icon: Landmark,
    color: 'orange',
    defaultStatus: { en: 'Completed', mr: 'पूर्ण झालेले काम', hi: 'पूर्ण कार्य' },
  },
  chaluKame: {
    label: 'चालू कामे',
    labelEn: 'Ongoing Works',
    icon: Rocket,
    color: 'emerald',
    defaultStatus: { en: 'Ongoing Work', mr: 'काम सुरू आहे', hi: 'कार्य प्रगति पर' },
  },
  yojana: {
    label: 'शासकीय व जनहित योजना',
    labelEn: 'Government Schemes',
    icon: HeartHandshake,
    color: 'blue',
    defaultStatus: { en: 'Active Scheme', mr: 'सुरू असलेली योजना', hi: 'सक्रिय योजना' },
  },
  newProjects: {
    label: 'नवीन प्रकल्प',
    labelEn: 'New Projects',
    icon: Rocket,
    color: 'emerald',
    defaultStatus: { en: 'New Project', mr: 'नवीन प्रकल्प', hi: 'नई परियोजना' },
  },
};

export default function MlaInitiativesAdminPage() {
  const [data, setData] = useState<Record<Section, MlaItem[]>>({
    vikasKame: [],
    chaluKame: [],
    yojana: [],
    newProjects: [],
  });
  const [activeSection, setActiveSection] = useState<Section>('vikasKame');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MlaItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState<Omit<MlaItem, 'id'>>(EMPTY_ITEM);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mla-initiatives');
      const json = await res.json();
      setData(json);
    } catch {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const meta = SECTION_META[activeSection];
  const SectionIcon = meta.icon;

  const startAdd = () => {
    const def = SECTION_META[activeSection].defaultStatus;
    setFormData({
      ...EMPTY_ITEM,
      status_en: def.en,
      status_mr: def.mr,
      status_hi: def.hi,
    });
    setEditingItem(null);
    setIsAddingNew(true);
  };

  const startEdit = (item: MlaItem) => {
    setFormData({ ...item });
    setEditingItem(item);
    setIsAddingNew(false);
  };

  const cancelForm = () => {
    setIsAddingNew(false);
    setEditingItem(null);
  };

  const handleSave = async () => {
    if (!formData.title_en || !formData.desc_en) {
      showToast('Title (English) and Description (English) are required', 'error');
      return;
    }
    setSaving(true);
    try {
      if (isAddingNew) {
        const res = await fetch('/api/mla-initiatives', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ section: activeSection, item: formData }),
        });
        if (!res.ok) throw new Error();
        showToast('Card added successfully ✓');
      } else if (editingItem) {
        const res = await fetch('/api/mla-initiatives', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ section: activeSection, id: editingItem.id, item: formData }),
        });
        if (!res.ok) throw new Error();
        showToast('Card updated successfully ✓');
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchData();
    } catch {
      showToast('Failed to save. Try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const res = await fetch('/api/mla-initiatives', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: activeSection, id }),
      });
      if (!res.ok) throw new Error();
      showToast('Card deleted ✓');
      setConfirmDelete(null);
      await fetchData();
    } catch {
      showToast('Failed to delete', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const Field = ({
    label,
    name,
    multiline = false,
  }: {
    label: string;
    name: keyof Omit<MlaItem, 'id'>;
    multiline?: boolean;
  }) => (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-slate-600">{label}</label>
      {multiline ? (
        <textarea
          rows={2}
          value={formData[name]}
          onChange={(e) => setFormData((f) => ({ ...f, [name]: e.target.value }))}
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none"
        />
      ) : (
        <input
          type="text"
          value={formData[name]}
          onChange={(e) => setFormData((f) => ({ ...f, [name]: e.target.value }))}
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
        />
      )}
    </div>
  );

  const colorMap: Record<string, string> = {
    orange: 'bg-orange-100 text-orange-700 border-orange-300',
    blue: 'bg-blue-100 text-blue-700 border-blue-300',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold text-white transition-all ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/dashboard"
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900">MLA Initiatives Manager</h1>
          <p className="text-sm text-slate-500">Add, edit or remove cards shown on the homepage</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(Object.entries(SECTION_META) as [Section, typeof SECTION_META.vikasKame][]).map(([key, m]) => {
          const Icon = m.icon;
          const isActive = activeSection === key;
          return (
            <button
              key={key}
              onClick={() => { setActiveSection(key); cancelForm(); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{m.label}</span>
              <span className="sm:hidden">{m.labelEn}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${isActive ? 'bg-white/20' : 'bg-slate-100'}`}>
                {data[key]?.length ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add/Edit Form */}
      {(isAddingNew || editingItem) && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <SectionIcon className="w-5 h-5 text-orange-600" />
              {isAddingNew ? 'Add New Card' : 'Edit Card'}
              <span className="text-xs font-normal text-slate-500">— {meta.label}</span>
            </h2>
            <button onClick={cancelForm} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Title (English) *" name="title_en" />
            <Field label="Title (मराठी)" name="title_mr" />
            <Field label="Title (हिन्दी)" name="title_hi" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Category (English)" name="cat_en" />
            <Field label="Category (मराठी)" name="cat_mr" />
            <Field label="Category (हिन्दी)" name="cat_hi" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Description (English) *" name="desc_en" multiline />
            <Field label="Description (मराठी)" name="desc_mr" multiline />
            <Field label="Description (हिन्दी)" name="desc_hi" multiline />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Metric / Achievement (English)" name="metric_en" />
            <Field label="Metric (मराठी)" name="metric_mr" />
            <Field label="Metric (हिन्दी)" name="metric_hi" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Status (English)" name="status_en" />
            <Field label="Status (मराठी)" name="status_mr" />
            <Field label="Status (हिन्दी)" name="status_hi" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <Field label="Image URL (e.g. /images/yojana/ladki-bahin.jpg)" name="image_url" />
            <Field label="Live Portal Link (e.g. https://ladakibahin.maharashtra.gov.in/)" name="portal_url" />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Card'}
            </button>
            <button
              onClick={cancelForm}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Cards List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <SectionIcon className="w-5 h-5 text-orange-600" />
            <h2 className="font-bold text-slate-800 text-sm">{meta.label}</h2>
            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-black rounded-full">
              {data[activeSection]?.length ?? 0} cards
            </span>
          </div>
          {!isAddingNew && !editingItem && (
            <button
              onClick={startAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Card
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading...
          </div>
        ) : data[activeSection]?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400 space-y-3">
            <SectionIcon className="w-10 h-10 opacity-30" />
            <p className="text-sm font-semibold">No cards yet</p>
            <p className="text-xs text-slate-400">Click &quot;Add Card&quot; to add the first one</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {data[activeSection].map((item) => (
              <div
                key={item.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-start gap-4 hover:bg-slate-50 transition ${
                  editingItem?.id === item.id ? 'bg-orange-50 border-l-4 border-orange-500' : ''
                }`}
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title_en}
                    className="w-24 aspect-video rounded-xl object-cover border border-slate-200 shrink-0 shadow-sm"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${colorMap[meta.color]}`}>
                      {item.cat_en}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold">
                      {item.status_en}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm truncate">{item.title_en}</p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.desc_en}</p>
                  <div className="mt-1.5 flex items-center gap-1 text-[11px] text-orange-600 font-semibold">
                    ⚡ {item.metric_en}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => startEdit(item)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {confirmDelete === item.id ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-rose-600 font-semibold">Delete?</span>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deleting === item.id}
                        className="px-2.5 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition disabled:opacity-60"
                      >
                        {deleting === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Yes'}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(item.id)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-700">
        <p className="font-bold mb-1">ℹ️ How it works</p>
        <p>Changes save instantly to the database. The homepage will show updated cards on next page load. All 3 languages (English / मराठी / हिन्दी) are supported — fill in what you can, leave others blank if not needed.</p>
      </div>
    </div>
  );
}
