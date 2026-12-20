'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Plus,
  Upload,
  Link as LinkIcon,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  X,
  Image as ImageIcon,
  Calendar,
  Tag,
  Maximize2,
  Loader2,
  Eye,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { GalleryItem } from '@/types';

const CATEGORIES = [
  { id: 'competition', label: 'Competition (स्पर्धा)', color: 'bg-orange-100 text-orange-800 border-orange-300' },
  { id: 'events', label: 'Events & Functions (कार्यक्रम)', color: 'bg-blue-100 text-blue-800 border-blue-300' },
  { id: 'workshops', label: 'Workshops & Labs (कार्यशाळा)', color: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'patron', label: 'Hon. MLA & Dignitaries (मा. आमदार)', color: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'schools', label: 'Schools & Students (शाळा व विद्यार्थी)', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'awards', label: 'Awards & Honours (पुरस्कार)', color: 'bg-rose-100 text-rose-800 border-rose-300' },
];

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [previewError, setPreviewError] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [titleMr, setTitleMr] = useState<string>('');
  const [titleHi, setTitleHi] = useState<string>('');
  const [category, setCategory] = useState<string>('competition');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState<string>('');
  const [descriptionMr, setDescriptionMr] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Lightbox preview
  const [lightboxImage, setLightboxImage] = useState<GalleryItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/gallery');
      const data = await res.json();
      if (Array.isArray(data)) {
        setItems(data);
      }
    } catch (err) {
      console.error('Failed to load gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiAppliedBadge, setAiAppliedBadge] = useState<string | null>(null);

  const requestAiSuggestion = async (presetKey?: string) => {
    setIsSuggesting(true);
    try {
      const res = await fetch('/api/gallery/ai-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preset: presetKey,
          fileName: selectedFile?.name || imageUrl,
          promptHint: title,
        }),
      });
      const json = await res.json();
      if (json && json.data) {
        const d = json.data;
        setTitle(d.title_en);
        setTitleMr(d.title_mr);
        setTitleHi(d.title_hi);
        if (d.category) setCategory(d.category.toLowerCase());
        setDescription(d.desc_en);
        setDescriptionMr(d.desc_mr);
        setAiAppliedBadge(d.label || 'AI Suggestion Applied');
        setTimeout(() => setAiAppliedBadge(null), 5000);
      }
    } catch (e) {
      console.error('Failed to get AI suggestion:', e);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Use FileReader for foolproof instant preview that never breaks
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPreviewUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);

      // Auto suggest matching descriptions if title is blank
      if (!title) {
        setTimeout(() => {
          requestAiSuggestion();
        }, 150);
      }
    }
  };

  const resetForm = () => {
    setIsFormOpen(false);
    setIsEditing(false);
    setEditingId(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setImageUrl('');
    setTitle('');
    setTitleMr('');
    setTitleHi('');
    setCategory('competition');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setDescriptionMr('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startEdit = (item: GalleryItem) => {
    setIsEditing(true);
    setEditingId(item.id);
    setUploadMode('url');
    setImageUrl(item.image_url);
    setPreviewUrl(item.image_url);
    setTitle(item.title);
    setTitleMr(item.title_mr || '');
    setTitleHi(item.title_hi || '');
    setCategory(item.category);
    setDate(item.date || new Date().toISOString().split('T')[0]);
    setDescription(item.description || '');
    setDescriptionMr(item.description_mr || '');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      let finalImageUrl = imageUrl;

      // 1. If uploading file, upload to server first
      if (uploadMode === 'file' && selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const uploadRes = await fetch('/api/gallery/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Failed to upload image file');
        }

        finalImageUrl = uploadData.url;
      }

      if (!finalImageUrl) {
        throw new Error('Please select an image file to upload or enter an image URL');
      }

      if (!title.trim()) {
        throw new Error('Please provide an image title');
      }

      // 2. Save or update item
      if (isEditing && editingId) {
        const res = await fetch('/api/gallery', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingId,
            title,
            title_mr: titleMr || title,
            title_hi: titleHi || title,
            category,
            image_url: finalImageUrl,
            date,
            description,
            description_mr: descriptionMr,
          }),
        });

        if (!res.ok) throw new Error('Failed to update gallery photo');
        setFeedback({ type: 'success', message: 'Photo updated successfully!' });
      } else {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            title_mr: titleMr || title,
            title_hi: titleHi || title,
            category,
            image_url: finalImageUrl,
            date,
            description,
            description_mr: descriptionMr,
          }),
        });

        if (!res.ok) throw new Error('Failed to add photo to gallery');
        setFeedback({ type: 'success', message: 'Photo added to gallery successfully!' });
      }

      resetForm();
      fetchGallery();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Operation failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, titleStr: string) => {
    if (!window.confirm(`Are you sure you want to remove "${titleStr}" from the gallery?`)) {
      return;
    }

    try {
      const res = await fetch('/api/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error('Failed to delete photo');

      setFeedback({ type: 'success', message: 'Photo removed from gallery.' });
      fetchGallery();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete' });
    }
  };

  const filteredItems = selectedCategory === 'all'
    ? items
    : items.filter((i) => i.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <ImageIcon className="w-7 h-7 text-orange-600" />
            Photo Gallery Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            छायाचित्र दालन व्यवस्थापन — Add, organize, and publish competition, workshop, and event photos.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (isFormOpen) resetForm();
              else {
                resetForm();
                setIsFormOpen(true);
              }
            }}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-md ${
              isFormOpen
                ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white'
            }`}
          >
            {isFormOpen ? (
              <>
                <X className="w-4 h-4" /> Cancel
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Add New Photo
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-sm font-semibold transition ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Add / Edit Form Card */}
      {isFormOpen && (
        <div className="bg-white rounded-3xl border-2 border-orange-200 shadow-xl p-6 sm:p-8 relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                {isEditing ? <Edit2 className="w-5 h-5 text-orange-600" /> : <Plus className="w-5 h-5 text-orange-600" />}
                {isEditing ? 'Edit Photo Details' : 'Add New Photo to Gallery'}
              </h2>
              <p className="text-xs text-slate-500">
                Upload image file directly from your computer or provide an image link.
              </p>
            </div>
            <button
              onClick={resetForm}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Upload Method Switcher */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                1. Image Source / फोटोचा स्त्रोत
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <button
                  type="button"
                  onClick={() => setUploadMode('file')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    uploadMode === 'file'
                      ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  Upload from Computer
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('url')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    uploadMode === 'url'
                      ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <LinkIcon className="w-4 h-4" />
                  Provide Image URL
                </button>
              </div>
            </div>

            {/* Image Input and Preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div>
                {uploadMode === 'file' ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600">
                      Choose Image File (JPG, PNG, WebP)
                    </label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl p-6 text-center cursor-pointer transition bg-slate-50 hover:bg-orange-50/30 flex flex-col items-center justify-center gap-2"
                    >
                      <Upload className="w-8 h-8 text-slate-400 group-hover:text-orange-500" />
                      <p className="text-xs font-bold text-slate-700">
                        {selectedFile ? selectedFile.name : 'Click to browse image from computer'}
                      </p>
                      <p className="text-[11px] text-slate-400">Up to 10MB file size supported</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600">
                      Image URL (e.g., /images/banner.jpg or https://...)
                    </label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setPreviewUrl(e.target.value);
                      }}
                      placeholder="https://example.com/photo.jpg or /images/..."
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                )}
              </div>

              {/* Preview Box */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-600">Live Preview (Landscape 16:9)</label>
                  <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                    Landscape Format
                  </span>
                </div>
                <div className="w-full aspect-video rounded-2xl border-2 border-dashed border-slate-200 bg-slate-900 flex items-center justify-center overflow-hidden relative shadow-inner">
                  {previewUrl && !previewError ? (
                    <>
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-cover object-center"
                        onError={() => {
                          setPreviewError(true);
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 left-3 right-3 text-white z-10">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30">
                          {category}
                        </span>
                        <p className="text-xs font-bold mt-1 line-clamp-1 text-white drop-shadow">
                          {titleMr || title || 'Preview Title'}
                        </p>
                      </div>
                    </>
                  ) : previewError ? (
                    <div className="text-center text-rose-400 space-y-1 p-4">
                      <AlertCircle className="w-8 h-8 mx-auto stroke-1" />
                      <p className="text-xs font-bold">Image could not be loaded</p>
                      <p className="text-[10px] text-slate-400">Please choose a valid JPG, PNG, or WebP image</p>
                    </div>
                  ) : (
                    <div className="text-center text-slate-400 space-y-1">
                      <ImageIcon className="w-8 h-8 mx-auto stroke-1 text-slate-500" />
                      <p className="text-xs font-medium">No image selected</p>
                      <p className="text-[10px] text-slate-500">Image will appear in proper landscape orientation</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* AI SMART DESCRIPTION & TITLE ASSISTANT */}
            <div className="bg-gradient-to-r from-orange-50 via-amber-50/60 to-indigo-50 border border-orange-200/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                      AI Description & Title Assistant (फोटोवरून AI द्वारे शीर्षक व वर्णन)
                      {aiAppliedBadge && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                          ✓ {aiAppliedBadge}
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      फोटो निवडताच आपोआप किंवा खालील बटणावर क्लिक करून फोटोशी अचूक जुळणारे शीर्षक व वर्णन मिळवा.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => requestAiSuggestion()}
                  disabled={isSuggesting}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs flex items-center gap-1.5 shadow transition whitespace-nowrap self-start sm:self-auto"
                >
                  {isSuggesting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Suggesting...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" /> ✨ Auto-Suggest from Photo
                    </>
                  )}
                </button>
              </div>

              {/* Quick Scenario Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-orange-200/60">
                <span className="text-[11px] font-bold text-slate-600">Quick Match (थेट प्रसंग निवडा):</span>
                {[
                  { id: 'bhoomipujan', label: '🏗️ भूमिपूजन व पायाभरणी (Bhoomipujan)' },
                  { id: 'inauguration', label: '🚩 स्पर्धा भव्य उद्घाटन (Launch)' },
                  { id: 'workshop', label: '💻 AI कार्यशाळा व लॅब (Workshop)' },
                  { id: 'awards', label: '🏆 बक्षीस वितरण व सत्कार (Awards)' },
                  { id: 'patron', label: '🤝 आमदार साहेबांचे मार्गदर्शन (Guidance)' },
                  { id: 'classroom', label: '🏫 डिजिटल वर्गखोल्या लोकार्पण (Classrooms)' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => requestAiSuggestion(p.id)}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-orange-100 border border-slate-200 hover:border-orange-300 text-slate-800 hover:text-orange-900 text-[11px] font-semibold transition shadow-2xs flex items-center gap-1"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Titles (Multilingual) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Title (English) *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Literacy Workshop at Satana High School"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Title (मराठी)</label>
                <input
                  type="text"
                  value={titleMr}
                  onChange={(e) => setTitleMr(e.target.value)}
                  placeholder="उदा. सटाणा हायस्कूल येथे AI साक्षरता कार्यशाळा"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Title (हिन्दी)</label>
                <input
                  type="text"
                  value={titleHi}
                  onChange={(e) => setTitleHi(e.target.value)}
                  placeholder="उदा. सटाणा हाईस्कूल में AI साक्षरता कार्यशाला"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            {/* Category and Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Category / विभाग *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Date / तारीख</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            {/* Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Description (English)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the event or activity..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Description (मराठी)</label>
                <textarea
                  rows={2}
                  value={descriptionMr}
                  onChange={(e) => setDescriptionMr(e.target.value)}
                  placeholder="कार्यक्रमाचे किंवा उपक्रमाचे संक्षिप्त वर्णन..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 resize-none"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving Photo...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    {isEditing ? 'Save Changes' : 'Publish to Gallery'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Gallery Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Photos ({items.length})
          </button>
          {CATEGORIES.map((c) => {
            const count = items.filter((i) => i.category === c.id).length;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedCategory === c.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {c.label.split(' ')[0]} ({count})
              </button>
            );
          })}
        </div>

        <button
          onClick={fetchGallery}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-white rounded-xl border border-slate-200 transition"
          title="Refresh List"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-orange-500" />
          <p className="text-xs font-semibold">Loading gallery photos...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto stroke-1" />
          <h3 className="text-base font-bold text-slate-800">No photos in this category yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click &quot;Add New Photo&quot; above to upload your first photograph to this gallery section.
          </p>
          <button
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl hover:bg-orange-700 transition"
          >
            Add Photo Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const catObj = CATEGORIES.find((c) => c.id === item.category);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group"
              >
                {/* Image Container (Landscape 16:9) */}
                <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden rounded-t-2xl border-b border-slate-100 flex items-center justify-center">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', '/images/satana-competition-banner.jpg');
                    }}
                  />
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute inset-0 z-20 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition flex items-end p-3 justify-between">
                    <button
                      onClick={() => setLightboxImage(item)}
                      className="p-1.5 bg-white/95 hover:bg-white text-slate-900 rounded-lg text-xs font-bold flex items-center gap-1 shadow-md"
                    >
                      <Maximize2 className="w-3.5 h-3.5" /> Full View
                    </button>
                  </div>
                  {/* Category Pill */}
                  <span
                    className={`absolute top-3 left-3 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-black border backdrop-blur-md ${
                      catObj?.color || 'bg-white text-slate-900 border-slate-200'
                    }`}
                  >
                    {catObj?.label.split(' ')[0] || item.category}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      <span>{item.date || 'Recent'}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{item.title}</h3>
                    {item.title_mr && item.title_mr !== item.title && (
                      <p className="text-xs text-slate-600 font-medium line-clamp-1">{item.title_mr}</p>
                    )}
                    {item.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => setLightboxImage(item)}
                      className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(item)}
                        className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                        title="Edit Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="bg-slate-900 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-800 text-white relative animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[70vh] bg-black flex items-center justify-center overflow-hidden">
              <img
                src={lightboxImage.image_url}
                alt={lightboxImage.title}
                className="max-h-[70vh] w-auto object-contain mx-auto"
              />
            </div>

            <div className="p-6 space-y-2 bg-slate-900 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-400/30">
                  {lightboxImage.category}
                </span>
                <span className="text-xs text-slate-400">{lightboxImage.date}</span>
              </div>
              <h2 className="text-lg font-bold">{lightboxImage.title}</h2>
              {lightboxImage.title_mr && (
                <p className="text-sm text-slate-300 font-medium">{lightboxImage.title_mr}</p>
              )}
              {lightboxImage.description && (
                <p className="text-xs text-slate-400 pt-1">{lightboxImage.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
