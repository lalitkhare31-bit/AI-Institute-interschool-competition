'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { School } from '@/types';
import {
  School as SchoolIcon,
  Search,
  Filter,
  CheckCircle2,
  Building2,
  MapPin,
  PlusCircle,
  X,
  Loader2,
} from 'lucide-react';

export default function SchoolsPage() {
  const { t, language } = useLanguage();
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [taluka, setTaluka] = useState('all');

  // School Registration Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    school_name: '',
    village_or_town: '',
    taluka: 'Baglan',
    coordinator_name: '',
    coordinator_phone: '',
    coordinator_email: '',
  });

  const fetchSchools = () => {
    fetch('/api/schools?directory=true')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSchools(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const talukas = ['all', 'Baglan', 'Deola', 'Kalwan', 'Malegaon', 'Nashik'];

  const filtered = schools.filter((s) => {
    const matchTaluka = taluka === 'all' || s.taluka.toLowerCase() === taluka.toLowerCase();
    const matchSearch =
      s.school_name.toLowerCase().includes(search.toLowerCase()) ||
      s.village_or_town.toLowerCase().includes(search.toLowerCase());
    return matchTaluka && matchSearch;
  });

  const handleRegisterSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formData.school_name.trim()) {
      setFormError('Please enter school name');
      return;
    }
    if (!formData.village_or_town.trim()) {
      setFormError('Please enter village or town name');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, logo_url: 'registered' }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to register school');
      }

      setFormSuccess(true);
      fetchSchools();
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess(false);
        setFormData({
          school_name: '',
          village_or_town: '',
          taluka: 'Baglan',
          coordinator_name: '',
          coordinator_phone: '',
          coordinator_email: '',
        });
      }, 2000);
    } catch (err: any) {
      setFormError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Network of Learning
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {t('schoolsDirectoryTitle')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {t('schoolsDirectorySubtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 shrink-0 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{language === 'mr' ? 'नवीन शाळेची नोंदणी करा' : 'Register New School'}</span>
        </button>
      </div>

      {/* Filter and Search Bar — only visible if schools exist */}
      {schools.length > 0 && (
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder={t('searchSchoolPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={taluka}
              onChange={(e) => setTaluka(e.target.value)}
              className="px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white font-medium text-slate-700 w-full sm:w-auto"
            >
              {talukas.map((tal) => (
                <option key={tal} value={tal}>
                  {tal === 'all' ? t('allTalukas') : `${tal} Taluka`}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold">Loading schools directory...</p>
        </div>
      ) : schools.length === 0 ? (
        /* Empty State when no schools registered yet */
        <div className="bg-white rounded-3xl border-2 border-dashed border-blue-200 p-10 sm:p-16 text-center max-w-2xl mx-auto space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
            <SchoolIcon className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold uppercase tracking-wider">
              {language === 'mr' ? 'नोंदणी प्रक्रिया सुरू' : 'Registrations Open'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              {language === 'mr'
                ? 'शाळांची अधिकृत नोंदणी प्रक्रिया सुरू आहे'
                : language === 'hi'
                ? 'विद्यालयों की आधिकारिक पंजीकरण प्रक्रिया जारी है'
                : 'School Registration Currently Underway'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {language === 'mr'
                ? 'सटाणा-बागलाण परिसरातील शाळांची नोंदणी झाल्यावर त्यांची यादी येथे थेट प्रदर्शित केली जाईल. आपल्या शाळेचा सहभाग निश्चित करण्यासाठी खालील बटनावर क्लिक करा.'
                : 'Participating schools across Satana, Baglan, and Nashik will appear here as soon as they complete registration. Click below to register your school.'}
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition inline-flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{language === 'mr' ? 'शाळेची नोंदणी करा' : 'Register Your School'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* School Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((school) => (
            <div
              key={school.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <SchoolIcon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {t('verifiedSchool')}
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900 leading-snug">
                  {school.school_name}
                </h2>

                <div className="text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {school.village_or_town}, {school.taluka} Taluka
                    </span>
                  </div>
                  <p className="text-slate-500">
                    District: {school.district}, {school.state}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Standards 8, 9 & 10</span>
                <Link
                  href={`/register?school_id=${school.id}`}
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Enroll Student →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* School Registration Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {language === 'mr' ? 'नवीन शाळेची नोंदणी' : 'School Registration'}
                  </h3>
                  <p className="text-[11px] text-slate-500">Satana Interschool AI Competition 2026-27</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formSuccess ? (
              <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center space-y-2 text-emerald-800">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-base">शाळेची नोंदणी यशस्वी झाली!</h4>
                <p className="text-xs text-emerald-700">
                  School registered successfully. It will now appear in the directory.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterSchool} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">School Name (शाळेचे पूर्ण नाव) *</label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. मराठा हायस्कूल, सटाणा"
                    value={formData.school_name}
                    onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Village / Town (गाव / शहर) *</label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. सटाणा"
                      value={formData.village_or_town}
                      onChange={(e) => setFormData({ ...formData, village_or_town: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Taluka (तालुका) *</label>
                    <select
                      value={formData.taluka}
                      onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                    >
                      <option value="Baglan">Baglan (बागलाण)</option>
                      <option value="Deola">Deola (देवळा)</option>
                      <option value="Kalwan">Kalwan (कळवण)</option>
                      <option value="Malegaon">Malegaon (मालेगाव)</option>
                      <option value="Nashik">Nashik (नाशिक)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Coordinator / Headmaster Name (समन्वयक / मुख्याध्यापक नाव)
                  </label>
                  <input
                    type="text"
                    placeholder="उदा. श्री. आर. के. पाटील"
                    value={formData.coordinator_name}
                    onChange={(e) => setFormData({ ...formData, coordinator_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Mobile / WhatsApp Number</label>
                    <input
                      type="tel"
                      placeholder="+91 98..."
                      value={formData.coordinator_phone}
                      onChange={(e) => setFormData({ ...formData, coordinator_phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Email ID (Optional)</label>
                    <input
                      type="email"
                      placeholder="school@example.com"
                      value={formData.coordinator_email}
                      onChange={(e) => setFormData({ ...formData, coordinator_email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>नोंदणी करत आहे...</span>
                      </>
                    ) : (
                      <span>नोंदणी पूर्ण करा (Register School)</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-3 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
