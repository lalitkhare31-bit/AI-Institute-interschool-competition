'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  Image as ImageIcon,
  Calendar,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { GalleryItem } from '@/types';

const CATEGORIES = [
  { id: 'all', label_en: 'All Photos', label_mr: 'सर्व छायाचित्रे', label_hi: 'सभी फोटो' },
  { id: 'competition', label_en: 'Competition', label_mr: 'AI स्पर्धा', label_hi: 'प्रतियोगिता' },
  { id: 'events', label_en: 'Events & Functions', label_mr: 'कार्यक्रम व मेळावे', label_hi: 'समारोह व कार्यक्रम' },
  { id: 'workshops', label_en: 'Workshops & Labs', label_mr: 'कार्यशाळा व लॅब', label_hi: 'कार्यशालाएं' },
  { id: 'patron', label_en: 'Hon. MLA Visits', label_mr: 'मा. आमदार साहेब सदिच्छा भेट', label_hi: 'मा. विधायक जी भेट' },
  { id: 'schools', label_en: 'Schools & Students', label_mr: 'शाळा व विद्यार्थी', label_hi: 'स्कूल एवं छात्र' },
  { id: 'awards', label_en: 'Awards', label_mr: 'पुरस्कार व सन्मान', label_hi: 'पुरस्कार' },
];

export default function GalleryPage() {
  const { language } = useLanguage();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter((item) => item.category === activeCategory);

  const openLightbox = (index: number) => {
    setActiveLightboxIndex(index);
  };

  const closeLightbox = () => {
    setActiveLightboxIndex(null);
  };

  const nextLightbox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex + 1) % filteredItems.length);
    }
  };

  const prevLightbox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex(
        (activeLightboxIndex - 1 + filteredItems.length) % filteredItems.length
      );
    }
  };

  const currentItem = activeLightboxIndex !== null ? filteredItems[activeLightboxIndex] : null;

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb & Hero Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold border border-orange-200">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>
              {language === 'mr'
                ? 'अधिकृत छायाचित्र दालन'
                : language === 'hi'
                ? 'आधिकारिक फोटो गैलरी'
                : 'Official Photo Gallery'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            {language === 'mr' ? (
              <>सटाणा आंतरशालेय AI स्पर्धा <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">छायाचित्र दालन</span></>
            ) : language === 'hi' ? (
              <>सटाणा अंतर-विद्यालय AI स्पर्धा <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">फोटो गैलरी</span></>
            ) : (
              <>Satana Interschool AI Competition <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">Gallery</span></>
            )}
          </h1>

          <p className="text-sm sm:text-base text-slate-600">
            {language === 'mr'
              ? 'स्पर्धेतील टप्पे, कार्यशाळा, विद्यार्थ्यांची प्रतिभा व मा. आमदार महोदयांच्या मार्गदर्शनाचे अविस्मरणीय क्षण.'
              : language === 'hi'
              ? 'प्रतियोगिता के विभिन्न चरण, कार्यशालाएं, छात्रों की प्रतिभा और सम्मानीय विधायक जी के मार्गदर्शन के दृश्य।'
              : 'Memorable moments, competition rounds, workshops, student innovations, and patron leadership.'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap pt-2">
          {CATEGORIES.map((cat) => {
            const count = cat.id === 'all'
              ? items.length
              : items.filter((i) => i.category === cat.id).length;
            const label = language === 'mr' ? cat.label_mr : language === 'hi' ? cat.label_hi : cat.label_en;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <span>{label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="py-24 text-center text-slate-400">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold uppercase tracking-wider">Loading photos...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-3 max-w-lg mx-auto">
            <ImageIcon className="w-12 h-12 text-slate-300 mx-auto stroke-1" />
            <h3 className="text-lg font-bold text-slate-800">
              {language === 'mr' ? 'या विभागात अद्याप छायाचित्रे उपलब्ध नाहीत' : 'No photos available in this category'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'mr'
                ? 'नवे छायाचित्रे लवकरच अपलोड केली जातील.'
                : 'New photographs will be published shortly.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item, idx) => {
              const displayTitle = language === 'mr' && item.title_mr ? item.title_mr : language === 'hi' && item.title_hi ? item.title_hi : item.title;
              const displayDesc = language === 'mr' && item.description_mr ? item.description_mr : item.description;

              return (
                <div
                  key={item.id}
                  onClick={() => openLightbox(idx)}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col hover:-translate-y-1"
                >
                  <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden rounded-t-2xl border-b border-slate-100 flex items-center justify-center">
                    {/* Proper Landscape Widescreen Presentation */}
                    <img
                      src={item.image_url}
                      alt={displayTitle}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute('src', '/images/satana-competition-banner.jpg');
                      }}
                    />
                    <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute inset-0 z-20 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="p-3 bg-white/95 rounded-full shadow-lg text-slate-900 transform scale-75 group-hover:scale-100 transition-transform">
                        <Maximize2 className="w-5 h-5" />
                      </span>
                    </div>
                    <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-slate-900 border border-slate-200/60 shadow-sm">
                      {item.category}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      {item.date && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                          <Calendar className="w-3 h-3" />
                          <span>{item.date}</span>
                        </div>
                      )}
                      <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-orange-600 transition">
                        {displayTitle}
                      </h3>
                      {displayDesc && (
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{displayDesc}</p>
                      )}
                    </div>

                    <div className="pt-2 text-xs font-bold text-orange-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                      <span>{language === 'mr' ? 'मोठ्या आकारात पहा' : 'View Full Image'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {currentItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 select-none animate-in fade-in duration-200"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition"
            title="Close"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Prev button */}
          <button
            onClick={prevLightbox}
            className="absolute left-2 sm:left-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition backdrop-blur-sm"
            title="Previous Photo"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Next button */}
          <button
            onClick={nextLightbox}
            className="absolute right-2 sm:right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition backdrop-blur-sm"
            title="Next Photo"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Modal Content */}
          <div
            className="max-w-5xl w-full max-h-[92vh] flex flex-col bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 bg-black/60 flex items-center justify-center p-2 sm:p-4 overflow-hidden max-h-[72vh]">
              <img
                src={currentItem.image_url}
                alt={currentItem.title}
                className="max-h-[70vh] w-auto max-w-full object-contain mx-auto"
              />
            </div>

            <div className="p-4 sm:p-6 bg-slate-900 border-t border-slate-800 text-white space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-600/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold uppercase tracking-wider">
                    {currentItem.category}
                  </span>
                  {currentItem.date && <span>{currentItem.date}</span>}
                </div>
                <span>
                  {(activeLightboxIndex ?? 0) + 1} / {filteredItems.length}
                </span>
              </div>

              <h2 className="text-base sm:text-xl font-bold">
                {language === 'mr' && currentItem.title_mr ? currentItem.title_mr : currentItem.title}
              </h2>

              {(currentItem.description || currentItem.description_mr) && (
                <p className="text-xs sm:text-sm text-slate-300">
                  {language === 'mr' && currentItem.description_mr
                    ? currentItem.description_mr
                    : currentItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
