'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ImageSubmission } from '@/types';
import {
  Palette,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  Image as ImageIcon,
} from 'lucide-react';

export default function StudentRound2Page() {
  const { user, studentData } = useAuth();
  const [existingSub, setExistingSub] = useState<ImageSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  const studentId = studentData?.id || user?.id || 'student-1';

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    prompt_text: '',
    ai_tool: 'Microsoft Bing Image Creator (DALL-E 3)',
    creative_idea: '',
    image_url: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=1200&q=80',
    declaration: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/submissions/image?student_id=${studentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setExistingSub(data[0]);
          setFormData({
            title: data[0].title,
            description: data[0].description,
            prompt_text: data[0].prompt_text,
            ai_tool: data[0].ai_tool,
            creative_idea: data[0].creative_idea || '',
            image_url: data[0].image_url,
            declaration: true,
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [studentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Please provide a title for your AI artwork.');
      return;
    }
    if (!formData.prompt_text.trim()) {
      setError('Please provide the exact prompt used to generate the image.');
      return;
    }
    if (!formData.declaration) {
      setError('You must confirm that this artwork complies with competition guidelines.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/submissions/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          student_name: studentData?.full_name || 'Tanmay Rahul Ahire',
          school_name: studentData?.school_name || "Maratha Vidya Prasarak Samaj's High School, Satana",
          standard: studentData?.standard || '10',
          title: formData.title,
          description: formData.description,
          prompt_text: formData.prompt_text,
          ai_tool: formData.ai_tool,
          creative_idea: formData.creative_idea,
          image_url: formData.image_url,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      setExistingSub(data);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit artwork.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sampleImageOptions = [
    {
      label: 'Solar Drone Vineyard Inspection',
      url: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=1200&q=80',
    },
    {
      label: 'Rural AI Smart Classroom in Maharashtra',
      url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
    },
    {
      label: 'Precision Automated Soil Sensor Grid',
      url: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1200&q=80',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-bold rounded-full">
            ROUND 2 SUBMISSION
          </span>
          <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">
            Dates To Be Announced
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          AI Image Generation & Prompt Submission
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Theme: &quot;AI for Rural & Agricultural Innovation in Maharashtra&quot;
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Artwork submitted successfully! Status: Under Review by Jury.</span>
          </div>
          <Link href="/student/submissions" className="font-bold underline">
            View All Submissions
          </Link>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Artwork Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Smart Solar Irrigation & Drone Sentinel in Satana Vineyards"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              AI Tool Used *
            </label>
            <select
              value={formData.ai_tool}
              onChange={(e) => setFormData({ ...formData, ai_tool: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 bg-white"
            >
              <option>Microsoft Bing Image Creator (DALL-E 3)</option>
              <option>Canva Magic Media</option>
              <option>Adobe Firefly</option>
              <option>Craiyon</option>
              <option>Other Safe AI Tool</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preset Image or Custom Image URL *
            </label>
            <select
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 bg-white"
            >
              {sampleImageOptions.map((opt, i) => (
                <option key={i} value={opt.url}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Image Preview */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Image Preview:
          </label>
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video max-h-72 bg-slate-100 flex items-center justify-center">
            {formData.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={formData.image_url}
                alt="AI Artwork Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-10 h-10 text-slate-300" />
            )}
          </div>
        </div>

        {/* Prompt Craftsmanship */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Exact Prompt Used to Generate Image * (Crucial for Scoring)
          </label>
          <textarea
            rows={3}
            required
            value={formData.prompt_text}
            onChange={(e) => setFormData({ ...formData, prompt_text: e.target.value })}
            placeholder="A cinematic, photorealistic visual of a solar-powered agricultural drone hovering gently over lush grape vineyards in rural Maharashtra at sunrise..."
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Creative Idea & Relevance to Theme (100–200 Words)
          </label>
          <textarea
            rows={3}
            value={formData.creative_idea}
            onChange={(e) => setFormData({ ...formData, creative_idea: e.target.value })}
            placeholder="Explain what inspired your concept and how your visual illustrates rural AI innovation..."
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={formData.declaration}
              onChange={(e) => setFormData({ ...formData, declaration: e.target.checked })}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 mt-0.5 shrink-0"
            />
            <span className="leading-snug">
              I declare that this artwork prompt was authored by me. The generated image contains no inappropriate, defamatory, or harmful content, adhering strictly to child safety guidelines.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isSubmitting ? 'Saving Artwork...' : existingSub ? 'Update Submitted Artwork' : 'Submit AI Artwork for Evaluation'}</span>
        </button>
      </form>
    </div>
  );
}
