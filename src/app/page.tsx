'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  BrainCircuit,
  Sparkles,
  ArrowRight,
  School as SchoolIcon,
  Users,
  Trophy,
  Calendar,
  CheckCircle2,
  Search,
  Filter,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Palette,
  Lightbulb,
  ExternalLink,
  ShieldCheck,
  Building2,
  Award,
  GraduationCap,
  UserCheck,
  BookOpen,
  FileCheck,
  Maximize2,
  Eye,
  X,
  Rocket,
  HeartHandshake,
  Landmark,
  CheckCircle,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { School, CompetitionRound, Announcement, CompetitionResult, GalleryItem } from '@/types';

interface MlaCard {
  id?: string;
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

export default function HomePage() {
  const { t, language, setLanguage } = useLanguage();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalSchools: 0,
    totalRounds: 3,
  });

  const [rounds, setRounds] = useState<CompetitionRound[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [results, setResults] = useState<CompetitionResult[]>([]);

  // Search & Filters for Schools Directory
  const [schoolSearch, setSchoolSearch] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState('all');

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Official Poster Lightbox State
  const [isPosterModalOpen, setIsPosterModalOpen] = useState(false);

  // MLA Initiatives 4 Tabs State
  const [activeMlaTab, setActiveMlaTab] = useState<'vikas' | 'chalu' | 'yojana' | 'prakalp'>('vikas');

  // MLA Initiatives dynamic data from API
  const [mlaData, setMlaData] = useState<{
    vikasKame: MlaCard[];
    chaluKame: MlaCard[];
    yojana: MlaCard[];
    newProjects: MlaCard[];
  }>({ vikasKame: [], chaluKame: [], yojana: [], newProjects: [] });

  const vikasKame = mlaData.vikasKame;
  const chaluKame = mlaData.chaluKame || [];
  const yojanaData = mlaData.yojana;
  const newProjects = mlaData.newProjects;

  // Gallery Section State
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [activeGalleryCat, setActiveGalleryCat] = useState<string>('all');
  const [galleryLightboxIdx, setGalleryLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    // Fetch DB-backed stats
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setStats({
            totalStudents: data.totalStudents || 0,
            totalSchools: data.verifiedSchools || data.totalSchools || 0,
            totalRounds: 3,
          });
        }
      })
      .catch((err) => console.error(err));

    // Fetch Rounds
    fetch('/api/rounds')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRounds(data);
      })
      .catch((err) => console.error(err));

    // Fetch Registered Schools for Directory
    fetch('/api/schools?directory=true')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSchools(data);
      })
      .catch((err) => console.error(err));

    // Fetch Announcements
    fetch('/api/announcements')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setAnnouncements(data.slice(0, 3));
      })
      .catch((err) => console.error(err));

    // Fetch Published Results
    fetch('/api/results?round=1')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setResults(data.slice(0, 5));
      })
      .catch((err) => console.error(err));

    // Fetch MLA Initiatives (dynamic cards managed from admin panel)
    fetch('/api/mla-initiatives')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.vikasKame) setMlaData(data);
      })
      .catch((err) => console.error(err));

    // Fetch Photo Gallery
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setGalleryItems(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const talukaList = ['all', 'Baglan', 'Deola', 'Kalwan', 'Malegaon', 'Nashik'];

  const filteredSchools = schools.filter((s) => {
    const matchesTaluka = selectedTaluka === 'all' || s.taluka.toLowerCase() === selectedTaluka.toLowerCase();
    const matchesSearch =
      s.school_name.toLowerCase().includes(schoolSearch.toLowerCase()) ||
      s.village_or_town.toLowerCase().includes(schoolSearch.toLowerCase());
    return matchesTaluka && matchesSearch;
  });

  const getRoundStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-300">Registration Open</span>;
      case 'in_progress':
        return <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full border border-blue-300">In Progress</span>;
      case 'completed':
        return <span className="px-3 py-1 bg-slate-100 text-slate-800 text-xs font-bold rounded-full border border-slate-300">Completed</span>;
      case 'results_announced':
        return <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-bold rounded-full border border-purple-300">Results Announced</span>;
      default:
        return <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full border border-amber-300">Upcoming</span>;
    }
  };

  const faqs = [
    {
      q: 'Who can participate in this competition?',
      q_mr: 'या स्पर्धेत कोण सहभागी होऊ शकते?',
      q_hi: 'इस प्रतियोगिता में कौन भाग ले सकता है?',
      a: 'Any student currently studying in Standard 8th, 9th, or 10th in any recognized school in Satana, Baglan, or Nashik district with verified guardian consent.',
      a_mr: 'सटाणा, बागलाण किंवा नाशिक जिल्ह्यातील कोणत्याही मान्यताप्राप्त शाळेत इयत्ता ८ वी, ९ वी किंवा १० वी मध्ये शिकणारा कोणताही विद्यार्थी पालकांच्या संमतीने सहभागी होऊ शकतो.',
      a_hi: 'सटाणा, बागलाण या नासिक जिले के किसी भी मान्यता प्राप्त विद्यालय में कक्षा 8वीं, 9वीं या 10वीं में अध्ययनरत छात्र अभिभावक सहमति के साथ भाग ले सकते हैं।',
    },
    {
      q: 'How does Round 1 Online General AI Quiz work?',
      q_mr: 'फेरी १ ऑनलाइन सामान्य AI क्विझ कशी आयोजित केली जाईल?',
      q_hi: 'चरण 1 ऑनलाइन सामान्य AI क्विज़ कैसे काम करेगा?',
      a: 'Students log in on the announced date to take a timed 15-minute multiple-choice quiz covering fundamental AI principles, everyday applications, computer vision, and digital ethics.',
      a_mr: 'विद्यार्थी जाहीर होणाऱ्या तारखेला पोर्टलवर लॉगिन करून १५ मिनिटांची बहुपर्यायी क्विझ सोडवतील. यात AI ची मूलभूत तत्त्वे, शेती व दैनंदिन जीवनातील उपयोग आणि डिजिटल नीतिमत्तेवरील प्रश्नांचा समावेश असेल.',
      a_hi: 'विद्यार्थी घोषित होने वाली तिथि पर लॉगिन करके 15 मिनट की बहुविकल्पीय क्विज़ हल करेंगे जिसमें AI के बुनियादी सिद्धांत, कृषि एवं दैनिक उपयोग और डिजिटल नैतिकता शामिल होगी।',
    },
    {
      q: 'What are the rules for Round 2 AI Image Generation?',
      q_mr: 'फेरी २ AI प्रतिमा निर्मिती आव्हानाचे नियम काय आहेत?',
      q_hi: 'चरण 2 AI इमेज जेनरेशन चुनौती के नियम क्या हैं?',
      a: 'Students use any free AI tool (like Bing Image Creator, Canva, or Firefly) to generate artwork on the theme "AI for Rural & Agricultural Innovation in Maharashtra", submitting the prompt and high-res image within the submission window.',
      a_mr: 'विद्यार्थ्यांनी विनामूल्य AI साधनांचा वापर करून "महाराष्ट्रातील ग्रामीण व कृषी विकासासाठी AI" या विषयावर चित्र तयार करून वापरलेला प्रॉम्प्ट आणि चित्र दिलेल्या मुदतीत सादर करायचे आहे.',
      a_hi: 'विद्यार्थियों को निःशुल्क AI टूल्स का उपयोग करके "महाराष्ट्र में ग्रामीण एवं कृषि नवाचार के लिए AI" विषय पर चित्र बनाकर प्रॉम्प्ट और छवि तय समय सीमा में जमा करनी होगी।',
    },
    {
      q: 'What is required in Round 3 AI Concept Challenge?',
      q_mr: 'फेरी ३ AI संकल्पना आव्हानात काय आवश्यक आहे?',
      q_hi: 'चरण 3 AI कॉन्सेप्ट चुनौती में क्या आवश्यक है?',
      a: 'Finalists submit a structured problem statement proposing an innovative AI solution for a real community problem (e.g., onion storage spoilage detection, smart water management), followed by Grand Finale presentations before the jury panel.',
      a_mr: 'पात्र विद्यार्थी स्थानिक समस्या (उदा. कांदा साठवणूक नुकसान, स्मार्ट जल व्यवस्थापन) सोडवण्यासाठी एक व्यावहारिक AI संकल्पना सादर करतील आणि महाअंतिम फेरीत मान्यवर परीक्षकांसमोर सादरीकरण करतील.',
      a_hi: 'चयनित छात्र स्थानीय समस्या (जैसे प्याज भंडारण में सड़न की रोकथाम, स्मार्ट जल प्रबंधन) को हल करने के लिए व्यावहारिक AI समाधान प्रस्तुत करेंगे तथा ग्रैंड फिनाले में जूरी के समक्ष प्रस्तुति देंगे।',
    },
    {
      q: 'How is student privacy protected?',
      q_mr: 'विद्यार्थ्यांच्या गोपनीयतेचे रक्षण कसे केले जाते?',
      q_hi: 'छात्रों की गोपनीयता की सुरक्षा कैसे की जाती है?',
      a: 'We strictly follow Indian child privacy guidelines. We do not collect Aadhaar or biometric data, and personal phone numbers/emails are never displayed on public leaderboards.',
      a_mr: 'आम्ही भारतीय बाल गोपनीयता मार्गदर्शक तत्त्वांचे काटेकोरपणे पालन करतो. आधार क्रमांक किंवा बायोमेट्रिक डेटा घेतला जात नाही आणि वैयक्तिक संपर्क माहिती कधीही सार्वजनिक केली जात नाही.',
      a_hi: 'हम भारतीय बाल गोपनीयता दिशानिर्देशों का कड़ाई से पालन करते हैं। आधार या बायोमेट्रिक डेटा एकत्र नहीं किया जाता है और व्यक्तिगत संपर्क विवरण कभी सार्वजनिक नहीं किया जाता।',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 overflow-x-hidden">
      {/* SECTION B: FULL-SCREEN PANORAMIC HERO BANNER (EXACT SKILL INDIA DIGITAL HUB MARQUEE) */}
      <section className="relative overflow-hidden bg-[#040D21] text-white pb-8 sm:pb-12 border-b border-slate-800 w-full">
        {/* Subtle Tech Cyber Grid & Ambient Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />

        {/* Floating Right Side Utility Pills (WhatsApp & Language) */}
        <div className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col gap-3">
          <a
            href="https://wa.me/919422200000?text=AI%20Institute%20Satana%20Competition%20Inquiry"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl transition transform hover:scale-105 text-xs font-bold"
            title="Chat on WhatsApp"
          >
            <span className="text-[10px] bg-white text-emerald-700 px-1.5 py-0.2 rounded font-black">New</span>
            <span>💬</span>
          </a>

          <button
            onClick={() => setLanguage(language === 'mr' ? 'en' : language === 'en' ? 'hi' : 'mr')}
            className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white shadow-xl flex items-center justify-center text-xs font-bold transition transform hover:scale-105"
            title="Switch Language"
          >
            A文
          </button>
        </div>

        {/* 100% Full Screen Edge-to-Edge Banner */}
        <div
          onClick={() => setIsPosterModalOpen(true)}
          className="w-full relative z-10 cursor-pointer group bg-slate-950 overflow-hidden shadow-2xl"
        >
          <img
            src="/images/satana-competition-banner-4k.jpg"
            alt="Baglan Skill Development AI Competition 2026-27"
            className="w-full h-auto object-contain max-h-[85vh] mx-auto transition duration-500 group-hover:scale-[1.008]"
            style={{ imageRendering: '-webkit-optimize-contrast' }}
          />
          <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center pointer-events-none">
            <span className="bg-orange-600/95 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 backdrop-blur-sm">
              <Maximize2 className="w-4 h-4" />
              {language === 'mr' ? 'पूर्ण आकारात पहा' : language === 'hi' ? 'पूरे आकार में देखें' : 'View Fullscreen'}
            </span>
          </div>
        </div>

        {/* Clean Quick Action Ribbon Below Banner */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 relative z-10">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/register"
              className="px-6 sm:px-8 py-3 sm:py-3.5 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm sm:text-base rounded-xl shadow-lg shadow-orange-600/30 transition flex items-center gap-2 group"
            >
              <span>{t('heroRegisterCta')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>

            <Link
              href="/competition"
              className="px-5 sm:px-6 py-3 sm:py-3.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-sm sm:text-base rounded-xl border border-slate-700 transition"
            >
              <span>{t('heroExploreCta')}</span>
            </Link>

            <Link
              href="/login"
              className="px-5 sm:px-6 py-3 sm:py-3.5 bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-cyan-900/40 transition flex items-center justify-center border border-cyan-500/40"
            >
              <span>{language === 'mr' ? 'प्रशासकीय कक्ष' : language === 'hi' ? 'प्रशासन कक्ष' : 'Admin Control'}</span>
            </Link>
          </div>

          {/* Carousel Pagination Dots */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <span className="w-6 h-2 rounded-full bg-orange-500 transition-all"></span>
            <span className="w-2 h-2 rounded-full bg-slate-700 hover:bg-slate-500 cursor-pointer transition-all"></span>
          </div>
        </div>
      </section>

      {/* SECTION: MLA PATRON QUOTE CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Circular Photo */}
          <div className="flex-shrink-0 flex flex-col items-center gap-2">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-slate-200 shadow-md bg-slate-100">
              <img
                src="/images/mla-photo.jpg"
                alt="मा. आमदार साहेब"
                className="w-full h-full object-cover"
                style={{ objectPosition: 'center top' }}
              />
            </div>
            <div className="text-center">
              <p className="font-extrabold text-slate-900 text-sm">मा. आमदार साहेब</p>
              <p className="text-xs text-slate-500 font-medium">प्रायोजक व मार्गदर्शक</p>
              <p className="text-[11px] text-blue-600 font-semibold">बागलाण विधानसभा मतदारसंघ</p>
            </div>
          </div>

          {/* Quote / Message */}
          <div className="flex-1 flex flex-col justify-center">
            <span className="text-4xl text-orange-400 font-serif leading-none mb-2">"</span>
            <p className="text-slate-700 text-sm sm:text-base font-medium leading-relaxed italic">
              {language === 'mr'
                ? 'ग्रामीण भागातील विद्यार्थ्यांनी तंत्रज्ञानाच्या क्षेत्रात पुढे यावे, त्यांना योग्य व्यासपीठ मिळावे यासाठी हे स्पर्धेचे आयोजन करण्यात येत आहे. AI तंत्रज्ञानाची ओळख करून देणे हे काळाची गरज आहे.'
                : language === 'hi'
                ? 'ग्रामीण क्षेत्र के विद्यार्थियों को तकनीक के क्षेत्र में आगे आना चाहिए। इस प्रतियोगिता का उद्देश्य उन्हें एक उचित मंच प्रदान करना है। AI तकनीक से परिचय कराना समय की मांग है।'
                : 'This competition is organized so that rural students come forward in the field of technology and get the right platform. Introducing AI technology to the youth is the need of the hour.'}
            </p>
            <span className="text-4xl text-orange-400 font-serif leading-none mt-2 self-end">"</span>
            <div className="mt-3 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-orange-400 rounded-full"></span>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wide">
                {language === 'mr' ? 'संदेश — प्रायोजक व मार्गदर्शक' : language === 'hi' ? 'संदेश — प्रायोजक एवं मार्गदर्शक' : 'Message — Patron & Guide'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: MLA INITIATIVES (विकास कामे, योजना, नवीन प्रकल्प) */}
      <section id="mla-initiatives" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-b from-slate-50 via-white to-slate-50 border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold uppercase tracking-widest shadow-xs">
              <Landmark className="w-3.5 h-3.5 text-orange-600" />
              <span>
                {language === 'mr' ? 'लोकप्रतिनिधी विकास दृष्टिकोन' : language === 'hi' ? 'जनप्रतिनिधि विकास दृष्टिकोण' : 'MLA Development & Leadership'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              {language === 'mr'
                ? 'जनसेवा, विकास आणि भविष्यवेधी संकल्प'
                : language === 'hi'
                ? 'जनसेवा, विकास एवं भविष्योन्मुखी संकल्प'
                : 'Public Service, Development & Future Vision'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {language === 'mr'
                ? 'बागलाण-सटाणा विधानसभा मतदारसंघाच्या सर्वांगीण विकासासाठी मा. आमदार साहेबांच्या मार्गदर्शनाखाली पूर्ण झालेली विकास कामे, जनहित योजना आणि आगामी नवीन प्रकल्प.'
                : language === 'hi'
                ? 'बागलाण-सटाणा क्षेत्र के सर्वांगीण विकास हेतु माननीय विधायक जी के नेतृत्व में संचालित विकास कार्य, जनहित योजनाएं और नई परियोजनाएं।'
                : 'Comprehensive showcase of completed developmental infrastructure, public welfare schemes, and upcoming future projects across Baglan-Satana.'}
            </p>
          </div>

          {/* 3 Prominent Section Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 p-1.5 bg-slate-200/70 rounded-2xl max-w-3xl mx-auto">
            {/* Tab 1: त्यांनी केलेले विकास कामे */}
            <button
              onClick={() => setActiveMlaTab('vikas')}
              className={`flex-1 min-w-[200px] sm:min-w-0 py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm ${
                activeMlaTab === 'vikas'
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                  : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Building2 className={`w-4 h-4 ${activeMlaTab === 'vikas' ? 'text-white' : 'text-orange-600'}`} />
              <span>
                {language === 'mr'
                  ? 'त्यांनी केलेले विकास कामे'
                  : language === 'hi'
                  ? 'किए गए विकास कार्य'
                  : 'Completed Development Works'}
              </span>
            </button>

            {/* Tab 2: चालू कामे */}
            <button
              onClick={() => setActiveMlaTab('chalu')}
              className={`flex-1 min-w-[160px] sm:min-w-0 py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm ${
                activeMlaTab === 'chalu'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${activeMlaTab === 'chalu' ? 'text-white' : 'text-emerald-600'}`} />
              <span>
                {language === 'mr' ? 'चालू कामे' : language === 'hi' ? 'चालू कार्य' : 'Ongoing Works'}
              </span>
            </button>

            {/* Tab 3: योजना */}
            <button
              onClick={() => setActiveMlaTab('yojana')}
              className={`flex-1 min-w-[160px] sm:min-w-0 py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm ${
                activeMlaTab === 'yojana'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className={`w-4 h-4 ${activeMlaTab === 'yojana' ? 'text-white' : 'text-blue-600'}`} />
              <span>
                {language === 'mr' ? 'शासकीय व जनहित योजना' : language === 'hi' ? 'जनहितकारी योजनाएं' : 'Welfare Schemes (योजना)'}
              </span>
            </button>

            {/* Tab 3: नवीन प्रकल्प */}
            <button
              onClick={() => setActiveMlaTab('prakalp')}
              className={`flex-1 min-w-[160px] sm:min-w-0 py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 shadow-sm ${
                activeMlaTab === 'prakalp'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Rocket className={`w-4 h-4 ${activeMlaTab === 'prakalp' ? 'text-white' : 'text-purple-600'}`} />
              <span>
                {language === 'mr' ? 'नवीन प्रकल्प' : language === 'hi' ? 'नई परियोजनाएं' : 'New Projects (नवीन प्रकल्प)'}
              </span>
            </button>
          </div>

          {/* Cards Grid Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 pt-2">
            {/* View 1: त्यांनी केलेले विकास कामे */}
            {activeMlaTab === 'vikas' &&
              vikasKame.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-orange-300 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between group space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold">
                        {language === 'mr' ? item.cat_mr : language === 'hi' ? item.cat_hi : item.cat_en}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        {language === 'mr' ? item.status_mr : language === 'hi' ? item.status_hi : item.status_en}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-orange-600 transition leading-snug">
                      {language === 'mr' ? item.title_mr : language === 'hi' ? item.title_hi : item.title_en}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {language === 'mr' ? item.desc_mr : language === 'hi' ? item.desc_hi : item.desc_en}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-orange-700 bg-orange-50 px-3 py-1 rounded-lg border border-orange-200/60">
                      ⚡ {language === 'mr' ? item.metric_mr : language === 'hi' ? item.metric_hi : item.metric_en}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {language === 'mr' ? 'सटाणा-बागलाण' : language === 'hi' ? 'सटाणा-बागलाण' : 'Satana-Baglan'}
                    </span>
                  </div>
                </div>
              ))}

            {/* View 2: चालू कामे */}
            {activeMlaTab === 'chalu' &&
              chaluKame.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between group space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                        {language === 'mr' ? item.cat_mr : language === 'hi' ? item.cat_hi : item.cat_en}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        {language === 'mr' ? item.status_mr : language === 'hi' ? item.status_hi : item.status_en}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-600 transition leading-snug">
                      {language === 'mr' ? item.title_mr : language === 'hi' ? item.title_hi : item.title_en}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {language === 'mr' ? item.desc_mr : language === 'hi' ? item.desc_hi : item.desc_en}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200/60">
                      🚧 {language === 'mr' ? item.metric_mr : language === 'hi' ? item.metric_hi : item.metric_en}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {language === 'mr' ? 'सटाणा-बागलाण' : language === 'hi' ? 'सटाणा-बागलाण' : 'Satana-Baglan'}
                    </span>
                  </div>
                </div>
              ))}

            {/* View 3: योजना */}
            {activeMlaTab === 'yojana' &&
              yojanaData.map((item, index) => {
                const displayTitle = language === 'mr' ? item.title_mr : language === 'hi' ? item.title_hi : item.title_en;
                const displayCat = language === 'mr' ? item.cat_mr : language === 'hi' ? item.cat_hi : item.cat_en;
                const displayDesc = language === 'mr' ? item.desc_mr : language === 'hi' ? item.desc_hi : item.desc_en;
                const displayStatus = language === 'mr' ? item.status_mr : language === 'hi' ? item.status_hi : item.status_en;
                const displayMetric = language === 'mr' ? item.metric_mr : language === 'hi' ? item.metric_hi : item.metric_en;
                const portalName =
                  language === 'mr' && item.portal_name_mr
                    ? item.portal_name_mr
                    : language === 'hi' && item.portal_name_hi
                    ? item.portal_name_hi
                    : item.portal_name_en || (language === 'mr' ? 'थेट अधिकृत पोर्टल' : 'Official Portal');

                return (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
                  >
                    {/* Proper Landscape Scheme Photo */}
                    {item.image_url ? (
                      <div className="relative w-full aspect-[16/9] overflow-hidden bg-slate-900 border-b border-slate-100 flex items-center justify-center">
                        <img
                          src={item.image_url}
                          alt={displayTitle}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />

                        {/* Scheme Category badge */}
                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-blue-900 border border-blue-200/60 text-[10px] font-bold shadow-sm uppercase tracking-wider">
                          {displayCat}
                        </span>

                        {/* Active Scheme pill */}
                        <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 text-[10px] font-bold text-white bg-blue-600/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-sm">
                          <Sparkles className="w-3 h-3 text-yellow-300" />
                          {displayStatus}
                        </span>

                        {/* Direct metric badge over photo bottom */}
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-[11px] font-bold drop-shadow-md z-10">
                          <span className="bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20">
                            👥 {displayMetric}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        {!item.image_url && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                              {displayCat}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                              <Sparkles className="w-3 h-3 text-blue-600" />
                              {displayStatus}
                            </span>
                          </div>
                        )}

                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition leading-snug">
                          {displayTitle}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {displayDesc}
                        </p>
                      </div>

                      {/* Live Portal Link & Direct DBT Section */}
                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            {language === 'mr' ? 'थेट शासकीय लाभ' : language === 'hi' ? 'प्रत्यक्ष लाभ' : 'Direct DBT'}
                          </span>
                        </div>

                        {item.portal_url && (
                          <a
                            href={item.portal_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs shadow-sm hover:shadow-md transition duration-200 group/btn"
                          >
                            <span>{portalName}</span>
                            <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

            {/* View 3: नवीन प्रकल्प */}
            {activeMlaTab === 'prakalp' &&
              newProjects.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-purple-300 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between group space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold">
                        {language === 'mr' ? item.cat_mr : language === 'hi' ? item.cat_hi : item.cat_en}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                        <Rocket className="w-3 h-3 text-purple-600" />
                        {language === 'mr' ? item.status_mr : language === 'hi' ? item.status_hi : item.status_en}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-purple-600 transition leading-snug">
                      {language === 'mr' ? item.title_mr : language === 'hi' ? item.title_hi : item.title_en}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {language === 'mr' ? item.desc_mr : language === 'hi' ? item.desc_hi : item.desc_en}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-purple-700 bg-purple-50 px-3 py-1 rounded-lg border border-purple-200/60">
                      🚀 {language === 'mr' ? item.metric_mr : language === 'hi' ? item.metric_hi : item.metric_en}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {language === 'mr' ? 'भविष्यवेधी' : language === 'hi' ? 'भविष्योन्मुखी' : 'Future Ready'}
                    </span>
                  </div>
                </div>
              ))}
          </div>

          {/* Bottom Callout Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold">
                  {language === 'mr'
                    ? 'सटाणा आंतरशालेय AI स्पर्धा २०२६-२७ हा या विकासाचाच एक अभिनव भाग आहे!'
                    : language === 'hi'
                    ? 'सटाणा अंतर-विद्यालय AI स्पर्धा 2026-27 इसी विकास यात्रा का एक अभिन्न हिस्सा है!'
                    : 'The Satana Interschool AI Competition 2026-27 is an integral part of this visionary progress!'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {language === 'mr'
                    ? 'बागलाणातील ग्रामीण विद्यार्थ्यांच्या उज्ज्वल भविष्यासाठी तंत्रज्ञानाचे द्वार.'
                    : language === 'hi'
                    ? 'बागलाण के ग्रामीण छात्रों के उज्ज्वल भविष्य हेतु आधुनिक तकनीक का प्रवेशद्वार।'
                    : 'Opening global technological frontiers for rural students of Baglan.'}
                </p>
              </div>
            </div>
            <Link
              href="/register"
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition shadow shrink-0"
            >
              {language === 'mr' ? 'विद्यार्थी नोंदणी करा →' : language === 'hi' ? 'विद्यार्थी पंजीकरण करें →' : 'Enroll Student →'}
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION C: COMPETITION OVERVIEW STATS (REAL DB COUNTS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Eligible Standards */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">8, 9 & 10</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
              {t('statEligibleStandards')}
            </p>
          </div>

          {/* Card 2: Competition Rounds */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
              <Trophy className="w-6 h-6" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{stats.totalRounds}</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
              {t('statRoundsCount')}
            </p>
          </div>

          {/* Card 3: Participating Schools (Actual DB Count) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center mb-4">
              <Building2 className="w-6 h-6" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{stats.totalSchools}</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
              {t('statParticipatingSchools')}
            </p>
          </div>

          {/* Card 4: Registered Students (Actual DB Count) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{stats.totalStudents}</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
              {t('statRegisteredStudents')}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION D: COMPETITION ROUNDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Structure of Excellence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            {t('rounds')}
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Three progressive rounds testing foundational knowledge, prompt creativity, and real-world rural innovation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* ROUND 1 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-base shadow-sm">
                  1
                </span>
                {getRoundStatusBadge('open')}
              </div>

              <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition">
                {t('round1Title')}
              </h3>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Format:</span> {t('round1Format')}
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Focus:</span> {t('round1Focus')}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-500">
                  <div>
                    <span className="block font-semibold text-slate-700">Quiz Date:</span>
                    {t('round1Date')}
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-700">Results Date:</span>
                    {t('round1ResultDate')}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <Link
                href="/competition/round-1"
                className="w-full py-2.5 px-4 bg-white hover:bg-blue-600 hover:text-white text-blue-600 border border-blue-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>{t('viewRoundDetails')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ROUND 2 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-base shadow-sm">
                  2
                </span>
                {getRoundStatusBadge('upcoming')}
              </div>

              <h3 className="text-xl font-bold text-slate-900 group-hover:text-purple-600 transition">
                {t('round2Title')}
              </h3>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Format:</span> {t('round2Format')}
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Focus:</span> {t('round2Focus')}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-500">
                  <div>
                    <span className="block font-semibold text-slate-700">Scheduled:</span>
                    {t('round2Date')}
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-700">Results Date:</span>
                    {t('round2ResultDate')}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <Link
                href="/competition/round-2"
                className="w-full py-2.5 px-4 bg-white hover:bg-purple-600 hover:text-white text-purple-600 border border-purple-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>{t('viewRoundDetails')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ROUND 3 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-base shadow-sm">
                  3
                </span>
                {getRoundStatusBadge('upcoming')}
              </div>

              <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition">
                {t('round3Title')}
              </h3>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Format:</span> {t('round3Format')}
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="font-semibold text-slate-700">Focus:</span> {t('round3Focus')}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-slate-500">
                  <div>
                    <span className="block font-semibold text-slate-700">Submission Due:</span>
                    {t('round3Date')}
                  </div>
                  <div>
                    <span className="block font-semibold text-slate-700">Grand Finale:</span>
                    {t('round3FinaleDate')}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <Link
                href="/competition/round-3"
                className="w-full py-2.5 px-4 bg-white hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>{t('viewRoundDetails')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* POSTER CALLOUT: AWARDS & HONORS */}
        <div className="mt-8 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 mx-auto md:mx-0 shadow-inner">
              <Trophy className="w-8 h-8 text-amber-100" />
            </div>
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-100">
                {language === 'mr' ? 'विजेत्यांसाठी सन्मान' : language === 'hi' ? 'विजेताओं के लिए सम्मान' : 'Winners Recognition'}
              </span>
              <h3 className="text-lg sm:text-xl font-black mt-0.5">
                {language === 'mr'
                  ? 'आकर्षक पारितोषिके • विशेष प्रमाणपत्रे • सन्मान आणि गौरव'
                  : language === 'hi'
                  ? 'आकर्षक पुरस्कार • विशेष प्रमाण पत्र • सम्मान एवं गौरव'
                  : 'Attractive Awards • Verified Diplomas • District Honor'}
              </h3>
              <p className="text-xs text-amber-100 mt-1">
                {language === 'mr'
                  ? 'अंतिम फेरीतील विजेत्यांना मा. आमदार साहेबांच्या हस्ते पारितोषिक व प्रमाणपत्र वितरण.'
                  : language === 'hi'
                  ? 'अंतिम चरण के विजेताओं को माननीय विधायक जी के करकमलों द्वारा पुरस्कार एवं प्रमाण पत्र वितरण।'
                  : 'Grand Finale winners felicitated with prizes and certificates by Hon. MLA Sir.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPosterModalOpen(true)}
            className="px-6 py-3 bg-white hover:bg-slate-100 text-amber-900 font-bold text-xs rounded-xl shadow-md transition shrink-0 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>{language === 'mr' ? 'माहिती पत्रक पहा' : language === 'hi' ? 'पोस्टर देखें' : 'View Full Poster'}</span>
          </button>
        </div>
      </section>

      {/* SECTION E: HOW TO PARTICIPATE */}
      <section className="bg-white py-16 sm:py-20 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Simple 4-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
              {t('howToParticipate')}
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              A transparent, streamlined journey from student enrollment to state-of-the-art AI certifications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-3xl font-black text-blue-600">01</span>
              <h3 className="text-base font-bold text-slate-900">{t('step1Title')}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t('step1Desc')}</p>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-3xl font-black text-indigo-600">02</span>
              <h3 className="text-base font-bold text-slate-900">{t('step2Title')}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t('step2Desc')}</p>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-3xl font-black text-cyan-600">03</span>
              <h3 className="text-base font-bold text-slate-900">{t('step3Title')}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t('step3Desc')}</p>
            </div>

            {/* Step 4 */}
            <div className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-3xl font-black text-emerald-600">04</span>
              <h3 className="text-base font-bold text-slate-900">{t('step4Title')}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t('step4Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: ABOUT AI INSTITUTE SATANA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-8 sm:p-12 lg:p-16 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-6 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-cyan-300 text-xs font-bold border border-cyan-400/30">
              Organizer Initiative
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t('aboutTitle')}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {t('aboutText')}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <Building2 className="w-4 h-4" />
              <span>{t('organizerLocation')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: PHOTO GALLERY */}
      <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                Visual Highlights
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight flex items-center gap-2.5">
                <ImageIcon className="w-7 h-7 text-orange-600" />
                <span>
                  {language === 'mr'
                    ? 'स्पर्धा व उपक्रम छायाचित्र दालन'
                    : language === 'hi'
                    ? 'प्रतियोगिता एवं कार्यक्रम फोटो गैलरी'
                    : 'Competition & Activity Photo Gallery'}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
                {language === 'mr'
                  ? 'सटाणा-बागलाण तालुक्यातील AI साक्षरता स्पर्धा, कार्यशाळा व विद्यार्थ्यांच्या संस्मरणीय क्षणांची छायाचित्रे.'
                  : language === 'hi'
                  ? 'सटाणा-बागलाण क्षेत्र में AI साक्षरता स्पर्धा, कार्यशालाएं एवं छात्रों के प्रेरणादायी पलों का संग्रह।'
                  : 'Photographic milestones of workshops, student creativity, school visits, and patron leadership.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/gallery"
                className="px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs flex items-center gap-1.5 transition border border-orange-200"
              >
                <span>{language === 'mr' ? 'सर्व छायाचित्रे पहा' : 'View Full Gallery'} ({galleryItems.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', mr: 'सर्व', hi: 'सभी', en: 'All' },
              { id: 'competition', mr: 'AI स्पर्धा', hi: 'प्रतियोगिता', en: 'Competition' },
              { id: 'events', mr: 'कार्यक्रम', hi: 'कार्यक्रम', en: 'Events' },
              { id: 'workshops', mr: 'कार्यशाळा', hi: 'कार्यशालाएं', en: 'Workshops' },
              { id: 'patron', mr: 'मा. आमदार साहेब', hi: 'मा. विधायक जी', en: 'Patron MLA' },
              { id: 'schools', mr: 'शाळा व विद्यार्थी', hi: 'स्कूल व छात्र', en: 'Schools' },
            ].map((cat) => {
              const isActive = activeGalleryCat === cat.id;
              const count = cat.id === 'all'
                ? galleryItems.length
                : galleryItems.filter((i) => i.category === cat.id).length;
              const label = language === 'mr' ? cat.mr : language === 'hi' ? cat.hi : cat.en;

              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveGalleryCat(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          {galleryItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <ImageIcon className="w-10 h-10 mx-auto stroke-1 opacity-50 mb-2" />
              <p className="text-xs">No gallery photos added yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(activeGalleryCat === 'all'
                ? galleryItems
                : galleryItems.filter((i) => i.category === activeGalleryCat)
              )
                .slice(0, 8)
                .map((item, index) => {
                  const displayTitle = language === 'mr' && item.title_mr ? item.title_mr : language === 'hi' && item.title_hi ? item.title_hi : item.title;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setGalleryLightboxIdx(index)}
                      className="group bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                    >
                      <div className="relative w-full aspect-[16/9] overflow-hidden bg-slate-900 rounded-t-2xl border-b border-slate-100 flex items-center justify-center">
                        {/* High quality landscape photo display */}
                        <img
                          src={item.image_url}
                          alt={displayTitle}
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLElement).setAttribute('src', '/images/satana-competition-banner.jpg');
                          }}
                        />
                        <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute inset-0 z-20 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="p-2.5 bg-white/95 rounded-full text-slate-900 shadow-md">
                            <Maximize2 className="w-4 h-4" />
                          </span>
                        </div>
                        <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-slate-900 shadow-sm border border-slate-200/60">
                          {item.category}
                        </span>
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1.5">
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-2 group-hover:text-orange-600 transition">
                          {displayTitle}
                        </h4>
                        {item.date && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-400">
                            <Calendar className="w-2.5 h-2.5" />
                            <span>{item.date}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION G: PARTICIPATING SCHOOLS DIRECTORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Educational Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
              {t('schoolsDirectoryTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t('schoolsDirectorySubtitle')}
            </p>
          </div>

          {/* Search & Taluka Filter Controls (only visible when registered schools exist) */}
          {schools.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder={t('searchSchoolPlaceholder')}
                  value={schoolSearch}
                  onChange={(e) => setSchoolSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white"
                />
              </div>

              <select
                value={selectedTaluka}
                onChange={(e) => setSelectedTaluka(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white font-medium text-slate-700"
              >
                {talukaList.map((tal) => (
                  <option key={tal} value={tal}>
                    {tal === 'all' ? t('allTalukas') : `${tal} Taluka`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Empty State when no schools registered yet */}
        {schools.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-blue-200 p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
              <SchoolIcon className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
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
                  ? 'सटाणा-बागलाण परिसरातील शाळांची नोंदणी झाल्यावर त्यांची यादी येथे थेट प्रदर्शित केली जाईल. आपल्या शाळेची नोंदणी करण्यासाठी खालील बटनावर क्लिक करा.'
                  : 'Schools across Satana and Baglan will be displayed here as registrations are completed. Click below to register your school.'}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/schools"
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition inline-flex items-center gap-2"
              >
                <SchoolIcon className="w-4 h-4" />
                <span>{language === 'mr' ? 'शाळेची नोंदणी करा' : 'Register Your School'}</span>
              </Link>
              <Link
                href="/register"
                className="px-5 py-3 border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-1.5"
              >
                <span>{language === 'mr' ? 'विद्यार्थी नोंदणी' : 'Student Registration'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Schools Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchools.map((school) => (
                <div
                  key={school.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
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

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug line-clamp-2">
                      {school.school_name}
                    </h3>

                    <div className="text-xs text-slate-500 space-y-1">
                      <p>
                        <span className="font-semibold text-slate-700">Location:</span>{' '}
                        {school.village_or_town}, {school.taluka} Taluka
                      </p>
                      <p>
                        <span className="font-semibold text-slate-700">District:</span> {school.district},{' '}
                        {school.state}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Satana Zone</span>
                    <Link
                      href={`/register?school_id=${school.id}`}
                      className="font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
                    >
                      Enroll Student →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {filteredSchools.length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                <SchoolIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-600">{t('noSchoolsFound')}</p>
              </div>
            )}
          </>
        )}
      </section>

      {/* SECTION H: IMPORTANT DATES TIMELINE */}
      <section className="bg-slate-900 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950 px-3 py-1 rounded-full border border-cyan-800">
              Official Stages
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight">
              {t('scheduleTitle')}
            </h2>
            <p className="text-slate-400 mt-2 text-sm sm:text-base">
              {t('scheduleSubtitle')}
            </p>
            <div className="mt-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {language === 'mr'
                  ? 'स्पर्धेच्या अधिकृत तारखा लवकरच जाहीर केल्या जातील'
                  : language === 'hi'
                  ? 'प्रतियोगिता की आधिकारिक तिथियां जल्द घोषित की जाएंगी'
                  : 'Official competition dates will be announced soon'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-cyan-400 uppercase">Stage 01</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Round 1: General AI Quiz</h3>
              <p className="text-xs text-slate-400">
                Online timed multiple-choice round testing foundational logic & AI comprehension.
              </p>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-cyan-400 uppercase">Stage 02</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Round 1 Results Announced</h3>
              <p className="text-xs text-slate-400">
                Published scores and qualification cutoff list for Round 2 image challenge.
              </p>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-purple-400 uppercase">Stage 03</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Round 2: AI Image Generation</h3>
              <p className="text-xs text-slate-400">
                Creative prompt engineering challenge on rural & agricultural Maharashtra innovation.
              </p>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-purple-400 uppercase">Stage 04</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Round 2 Results Announced</h3>
              <p className="text-xs text-slate-400">
                Jury evaluation and scores for creativity, prompt writing, and responsible AI.
              </p>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-emerald-400 uppercase">Stage 05</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Round 3 Concept Deadline</h3>
              <p className="text-xs text-slate-400">
                Submission of structured AI concept proposals for real community challenges.
              </p>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/80 space-y-3">
              <span className="text-xs font-bold text-amber-400 uppercase">Grand Finale</span>
              <p className="text-base font-bold text-amber-400">
                {language === 'mr' ? 'तारीख लवकरच जाहीर' : language === 'hi' ? 'तिथि जल्द घोषित' : 'To Be Announced'}
              </p>
              <h3 className="text-sm font-bold text-slate-200">Final & Grand Finale</h3>
              <p className="text-xs text-slate-400">
                Finalist presentations before the evaluation jury and certificate awards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION I: ANNOUNCEMENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                Official Bulletins
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2 mt-2">
                <FileText className="w-5 h-5 text-blue-600" />
                {t('announcementsTitle')}
              </h3>
            </div>
            <Link href="/announcements" className="text-xs sm:text-sm font-bold text-blue-600 hover:underline">
              View All Announcements →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 hover:border-blue-200 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 uppercase tracking-wider">
                    {ann.priority}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(ann.published_at).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION J: FAQ (EXPANDABLE ACCORDION) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Got Questions?
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            {t('faqTitle')}
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            {t('faqSubtitle')}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = expandedFaq === index;
            const questionText = language === 'mr' ? faq.q_mr : language === 'hi' ? faq.q_hi : faq.q;
            const answerText = language === 'mr' ? faq.a_mr : language === 'hi' ? faq.a_hi : faq.a;

            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setExpandedFaq(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-800 hover:text-blue-600"
                >
                  <span>{questionText}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-3 leading-relaxed bg-slate-50/50">
                    {answerText}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* OFFICIAL POSTER LIGHTBOX MODAL */}
      {isPosterModalOpen && (
        <div
          onClick={() => setIsPosterModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full max-h-[92vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-slate-700"
          >
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {language === 'mr'
                    ? 'सटाणा आंतरशालेय AI स्पर्धा २०२६–२७ अधिकृत बॅनर'
                    : language === 'hi'
                    ? 'सटाणा इंटरस्कूल AI प्रतियोगिता 2026-27 आधिकारिक बैनर'
                    : 'Satana Interschool AI Competition 2026-27 Official Banner'}
                </h3>
                <p className="text-[11px] text-slate-300">
                  प्रायोजक व मार्गदर्शक: मा. आमदार साहेब | आयोजक: AI Institute Satana
                </p>
              </div>

              <button
                onClick={() => setIsPosterModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Image Container */}
            <div className="overflow-y-auto p-4 flex-1 bg-slate-100 flex items-center justify-center">
              <img
                src="/images/satana-competition-banner-4k.jpg"
                alt="Baglan Skill Development AI Competition Official Banner"
                className="w-full h-auto max-h-[85vh] object-contain rounded-xl shadow-lg border border-slate-200"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 font-medium">
                ग्रामीण भागातील विद्यार्थ्यांना तंत्रज्ञानाशी जोडणारा शैक्षणिक उपक्रम
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPosterModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow"
                >
                  {language === 'mr' ? 'बंद करा' : language === 'hi' ? 'बंद करें' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Homepage Gallery Lightbox Modal */}
      {galleryLightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 select-none animate-in fade-in duration-200"
          onClick={() => setGalleryLightboxIdx(null)}
        >
          <button
            onClick={() => setGalleryLightboxIdx(null)}
            className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              const visible = activeGalleryCat === 'all'
                ? galleryItems
                : galleryItems.filter((i) => i.category === activeGalleryCat);
              setGalleryLightboxIdx((galleryLightboxIdx - 1 + visible.length) % visible.length);
            }}
            className="absolute left-2 sm:left-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition backdrop-blur-sm"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              const visible = activeGalleryCat === 'all'
                ? galleryItems
                : galleryItems.filter((i) => i.category === activeGalleryCat);
              setGalleryLightboxIdx((galleryLightboxIdx + 1) % visible.length);
            }}
            className="absolute right-2 sm:right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition backdrop-blur-sm"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {(() => {
            const visible = activeGalleryCat === 'all'
              ? galleryItems
              : galleryItems.filter((i) => i.category === activeGalleryCat);
            const cur = visible[galleryLightboxIdx];
            if (!cur) return null;
            const displayTitle = language === 'mr' && cur.title_mr ? cur.title_mr : cur.title;
            const displayDesc = language === 'mr' && cur.description_mr ? cur.description_mr : cur.description;

            return (
              <div
                className="max-w-5xl w-full max-h-[92vh] flex flex-col bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex-1 bg-black/60 flex items-center justify-center p-2 sm:p-4 overflow-hidden max-h-[72vh]">
                  <img
                    src={cur.image_url}
                    alt={cur.title}
                    className="max-h-[70vh] w-auto max-w-full object-contain mx-auto"
                  />
                </div>
                <div className="p-4 sm:p-6 bg-slate-900 border-t border-slate-800 text-white space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-600/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold uppercase tracking-wider">
                      {cur.category}
                    </span>
                    {cur.date && <span>{cur.date}</span>}
                  </div>
                  <h3 className="text-base sm:text-xl font-bold">{displayTitle}</h3>
                  {displayDesc && <p className="text-xs sm:text-sm text-slate-300">{displayDesc}</p>}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
