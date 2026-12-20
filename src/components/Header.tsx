'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import {
  Menu,
  X,
  Globe,
  ChevronDown,
  User,
  LogOut,
  Sparkles,
  LayoutDashboard,
  Award,
  FileText,
  School as SchoolIcon,
  ShieldAlert,
  BrainCircuit,
  Search,
  HelpCircle,
  MapPin,
  Volume2,
  Contrast,
  Monitor,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { Language, UserRole } from '@/types';

export const Header: React.FC = () => {
  const { language, setLanguage, t, fontSize, setFontSize } = useLanguage();
  const { user, logout, loginAs } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isRoundsDropdownOpen, setIsRoundsDropdownOpen] = useState(false);
  const [isRulesDropdownOpen, setIsRulesDropdownOpen] = useState(false);
  const [isMlaDropdownOpen, setIsMlaDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerSearch.trim()) {
      router.push(`/schools?q=${encodeURIComponent(headerSearch.trim())}`);
    }
  };

  const navLinks = [
    { href: '/', label: t('home') },
    {
      href: '/competition',
      label: language === 'mr' ? 'स्पर्धेबद्दल व टप्पे' : language === 'hi' ? 'प्रतियोगिता एवं चरण' : 'About & Competition Rounds',
      hasDropdown: true,
      subItems: [
        {
          href: '/about',
          label: language === 'mr' ? 'स्पर्धेबद्दल व आयोजक माहिती' : language === 'hi' ? 'प्रतियोगिता परिचय व आयोजक' : 'About Competition & Organizer',
        },
        {
          href: '/competition',
          label: language === 'mr' ? 'सर्व ३ टप्पे सविस्तर आढावा' : language === 'hi' ? 'सभी 3 चरण अवलोकन' : 'All 3 Rounds Overview',
        },
        {
          href: '/competition/round-1',
          label: language === 'mr' ? 'टप्पा १: सामान्य AI क्विझ (ऑनलाइन)' : language === 'hi' ? 'चरण 1: सामान्य AI क्विज (ऑनलाइन)' : 'Round 1: General AI Quiz (Online)',
        },
        {
          href: '/competition/round-2',
          label: language === 'mr' ? 'टप्पा २: AI इमेज जनरेशन (ऑफलाइन)' : language === 'hi' ? 'चरण 2: AI इमेज जनरेशन (ऑफलाइन)' : 'Round 2: AI Image Generation (Offline)',
        },
        {
          href: '/competition/round-3',
          label: language === 'mr' ? 'टप्पा ३: सर्जनशील संकल्पना (फिनाले)' : language === 'hi' ? 'चरण 3: रचनात्मक दृष्टिकोण (फिनाले)' : 'Round 3: Creative Mindset (Finale)',
        },
      ],
    },
    { href: '/schools', label: t('schools') },
    {
      href: '/competition-rules',
      label: language === 'mr' ? 'नियम व धोरणे' : language === 'hi' ? 'नियम एवं नीतियां' : 'Rules & Guidelines',
      hasDropdown: true,
      subItems: [
        { href: '/competition-rules', label: 'Official Competition Rules' },
        { href: '/privacy-policy', label: 'Child Privacy Policy (DPDP Act)' },
        { href: '/guardian-consent', label: 'Guardian Consent Form' },
        { href: '/terms-and-conditions', label: 'Terms & Conditions' },
      ],
    },
    {
      href: '/about',
      label: language === 'mr' ? 'आमदार साहेब उपक्रम 🔴' : language === 'hi' ? 'विधायक जी विशेष पहल 🔴' : 'MLA Initiative 🔴',
      hasDropdown: true,
      subItems: [
        { href: '/#mla-initiatives', label: language === 'mr' ? 'त्यांनी केलेले विकास कामे' : language === 'hi' ? 'किए गए विकास कार्य' : 'Development Works' },
        { href: '/#mla-initiatives', label: language === 'mr' ? 'शासकीय व जनहित योजना' : language === 'hi' ? 'जनहितकारी योजनाएं' : 'Welfare Schemes (योजना)' },
        { href: '/#mla-initiatives', label: language === 'mr' ? 'नवीन व आगामी प्रकल्प' : language === 'hi' ? 'नवीन परियोजनाएं' : 'New Projects (नवीन प्रकल्प)' },
        { href: '/about', label: language === 'mr' ? 'मार्गदर्शक: मा. आमदार साहेब' : language === 'hi' ? 'मार्गदर्शक: मा. विधायक जी' : 'About Patron MLA' },
      ],
    },
    { href: '/announcements', label: t('announcements') },
    { href: '/gallery', label: t('gallery') },
    { href: '/faq', label: t('faq') },
    { href: '/contact', label: t('contact') },
  ];

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'student':
        return '/student/dashboard';
      case 'coordinator':
        return '/school/dashboard';
      case 'judge':
        return '/judge/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/student/dashboard';
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <span className="px-2 py-0.5 text-xs font-semibold bg-rose-100 text-rose-800 rounded-full border border-rose-200">Admin</span>;
      case 'judge':
        return <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-800 rounded-full border border-purple-200">Judge</span>;
      case 'coordinator':
        return <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded-full border border-amber-200">Coordinator</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full border border-blue-200">Student</span>;
    }
  };

  return (
    <>
      {/* TIER 1: TOP ACCESSIBILITY & REGIONAL UTILITY BAR (EXACT SKILL INDIA DIGITAL HUB STYLE) */}
      <div className="bg-slate-950 text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Identity & Flag Indicator */}
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
              <span className="text-sm">🇮🇳</span>
              <span>{language === 'mr' ? 'सटाणा, नाशिक जिल्हा' : language === 'hi' ? 'सटाणा, नाशिक जिला' : 'Satana, Nashik District'}</span>
              <span className="text-slate-500 font-normal">|</span>
              <span className="text-slate-400 font-normal text-[11px] hidden sm:inline">Maharashtra, India</span>
            </span>
          </div>

          {/* Accessibility Controls, Location & Language */}
          <div className="flex items-center gap-2 sm:gap-3 text-[11px]">
            <a href="#main-content" className="text-slate-400 hover:text-white transition hidden md:inline">
              Skip To Main Content
            </a>

            <span className="text-slate-700 hidden md:inline">|</span>

            {/* Location Dropdown */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                className="flex items-center gap-1 text-slate-300 hover:text-white transition"
              >
                <MapPin className="w-3 h-3 text-amber-400" />
                <span>Location: Satana (Baglan)</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {isLocationDropdownOpen && (
                <div
                  className="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50 text-slate-800"
                  onMouseLeave={() => setIsLocationDropdownOpen(false)}
                >
                  <Link href="/schools?taluka=Baglan" className="block px-3 py-1.5 hover:bg-slate-50 text-xs font-medium">
                    Satana / Baglan Taluka
                  </Link>
                  <Link href="/schools?taluka=Kalwan" className="block px-3 py-1.5 hover:bg-slate-50 text-xs font-medium">
                    Kalwan Taluka
                  </Link>
                  <Link href="/schools?taluka=Malegaon" className="block px-3 py-1.5 hover:bg-slate-50 text-xs font-medium">
                    Malegaon Taluka
                  </Link>
                  <Link href="/schools?taluka=Deola" className="block px-3 py-1.5 hover:bg-slate-50 text-xs font-medium">
                    Deola Taluka
                  </Link>
                </div>
              )}
            </div>

            <span className="text-slate-700 hidden sm:inline">|</span>

            {/* Screen Reader Aid */}
            <span className="hidden lg:flex items-center gap-1 text-slate-400 hover:text-slate-200 cursor-pointer">
              <Volume2 className="w-3 h-3" />
              <span>Screen Reader</span>
            </span>

            {/* Font Resize Accessibility */}
            <div className="flex items-center gap-1 border-x border-slate-700 px-2">
              <button
                onClick={() => setFontSize('normal')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  fontSize === 'normal' ? 'bg-orange-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                }`}
                title="Normal Font Size"
              >
                A
              </button>
              <button
                onClick={() => setFontSize('large')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  fontSize === 'large' ? 'bg-orange-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                }`}
                title="Large Font Size"
              >
                A+
              </button>
            </div>

            {/* Language Picker */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {language === 'mr' ? 'मराठी' : language === 'hi' ? 'हिन्दी' : 'English'}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isLangDropdownOpen && (
                <div
                  className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50 text-slate-800"
                  onMouseLeave={() => setIsLangDropdownOpen(false)}
                >
                  <button
                    onClick={() => {
                      setLanguage('mr');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 flex items-center justify-between ${
                      language === 'mr' ? 'font-bold text-orange-600 bg-orange-50/50' : ''
                    }`}
                  >
                    मराठी {language === 'mr' && '✓'}
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('hi');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 flex items-center justify-between ${
                      language === 'hi' ? 'font-bold text-orange-600 bg-orange-50/50' : ''
                    }`}
                  >
                    हिन्दी {language === 'hi' && '✓'}
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('en');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 flex items-center justify-between ${
                      language === 'en' ? 'font-bold text-orange-600 bg-orange-50/50' : ''
                    }`}
                  >
                    English {language === 'en' && '✓'}
                  </button>
                </div>
              )}
            </div>

            {/* Quick Role Switcher */}
            <button
              onClick={() => setIsRoleModalOpen(true)}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-orange-950 hover:bg-orange-900 text-orange-200 border border-orange-700/60 text-[10px] font-bold transition"
              title="Test portal as Student, Coordinator, Judge, or Admin"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span className="hidden sm:inline">Role Tester</span>
            </button>
          </div>
        </div>
      </div>

      {/* TIER 2: MAIN INSTITUTIONAL BRANDING & SEARCH BAR HEADER (WHITE, BOX SHADOW) */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Dual Institutional Branding */}
            <Link href="/" className="flex items-center gap-3 shrink-0 group">
              <img
                src="/images/ai-institute-logo-clean.png"
                alt="AI Institute Satana - Learn Earn Grow"
                className="h-14 sm:h-16 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />

              {/* Vertical divider and secondary title */}
              <div className="hidden xl:flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-tight">
                    सटाणा आंतरशालेय AI स्पर्धा
                  </span>
                  <span className="text-[10px] text-orange-600 font-bold">
                    Standards 8, 9 & 10
                  </span>
                </div>
              </div>
            </Link>

            {/* Central Universal Search Bar (Matching Skill India Digital Hub Search Centre) */}
            <form onSubmit={handleHeaderSearch} className="hidden md:flex flex-1 max-w-md mx-2">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder={
                    language === 'mr'
                      ? 'फेऱ्या, शाळा, नियम व मार्गदर्शक तत्त्वे शोधा...'
                      : language === 'hi'
                      ? 'प्रतियोगिता चरण, स्कूल, नियम खोजें...'
                      : 'Search Competition Rounds, Schools, Guidelines...'
                  }
                  value={headerSearch}
                  onChange={(e) => setHeaderSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 bg-slate-50/60 transition shadow-inner"
                />
              </div>
            </form>

            {/* Right CTAs (Matching FAQ, REGISTER, LOGIN in Screenshot) */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* FAQ Icon Button */}
              <Link
                href="/faq"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition"
                title="FAQ & Helpdesk"
              >
                <HelpCircle className="w-4 h-4" />
              </Link>

              {/* REGISTER (Vibrant Solid Orange) */}
              <Link
                href="/register"
                className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black text-xs sm:text-xs uppercase tracking-wider transition shadow-md shadow-orange-500/25 flex items-center gap-1"
              >
                <span>REGISTER</span>
              </Link>

              {/* LOGIN (Outlined Orange Button) */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 transition text-xs font-bold"
                  >
                    <span>{user.full_name.split(' ')[0]}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {isUserDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 z-50"
                      onMouseLeave={() => setIsUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-500 font-medium">Logged in as</p>
                        <p className="text-sm font-bold text-slate-900 truncate">{user.full_name}</p>
                        <div className="mt-1">{getRoleBadge(user.role)}</div>
                      </div>

                      <Link
                        href={getDashboardLink()}
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-700 font-semibold"
                      >
                        <LayoutDashboard className="w-4 h-4 text-orange-600" />
                        {t('dashboard')}
                      </Link>

                      <button
                        onClick={() => {
                          logout();
                          setIsUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 font-medium border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-4 sm:px-5 py-2 rounded-xl border-2 border-orange-600 text-orange-600 hover:bg-orange-50 font-bold text-xs uppercase tracking-wider transition"
                >
                  <span>LOGIN</span>
                </Link>
              )}

              {/* Mobile Menu Trigger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* TIER 3: SUB-NAVIGATION RIBBON (HORIZONTAL MENU ROW WITH DROPDOWNS) */}
        <div className="border-t border-slate-100 bg-slate-50/70 hidden lg:block">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-1 py-1.5 text-xs">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.href}
                      className="relative group"
                    >
                      <button
                        className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center gap-1 ${
                          isActive
                            ? 'text-orange-600 bg-orange-50 font-bold'
                            : 'text-slate-700 hover:text-orange-600 hover:bg-white'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ChevronDown className="w-3 h-3 text-slate-400 group-hover:rotate-180 transition" />
                      </button>

                      <div className="absolute left-0 mt-0.5 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 hidden group-hover:block animate-in fade-in duration-150">
                        {link.subItems?.map((sub, idx) => (
                          <Link
                            key={idx}
                            href={sub.href}
                            className="block px-4 py-2 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-700 font-medium"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      isActive
                        ? 'text-orange-600 bg-orange-50 font-bold'
                        : 'text-slate-700 hover:text-orange-600 hover:bg-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-xl space-y-3">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-base font-medium ${
                    pathname === link.href ? 'text-blue-600 bg-blue-50 font-bold' : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              {user ? (
                <>
                  <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
                      <div className="mt-1">{getRoleBadge(user.role)}</div>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1"
                    >
                      <LogOut className="w-4 h-4" /> {t('logout')}
                    </button>
                  </div>
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full py-2.5 text-center text-sm font-bold text-white bg-blue-600 rounded-xl"
                  >
                    Go to {t('dashboard')}
                  </Link>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 text-center text-sm font-bold text-orange-700 bg-orange-50 border border-orange-300 rounded-xl"
                  >
                    {language === 'mr' ? 'लॉगिन' : language === 'hi' ? 'लॉगिन' : 'Login'}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 text-center text-sm font-semibold text-white bg-blue-600 rounded-xl shadow"
                  >
                    {t('registerNow')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Role Switcher Modal / QA Testing Assistant */}
      {isRoleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setIsRoleModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Portal Persona Tester</h3>
                <p className="text-xs text-slate-500">Test the entire system as any of the 4 verified roles</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  loginAs('student');
                  setIsRoleModalOpen(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start justify-between transition ${
                  user?.role === 'student'
                    ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                    : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">1. Student Persona</p>
                  <p className="text-xs text-slate-500 font-medium">Tanmay Ahire (Std 10, MVP High School Satana)</p>
                  <p className="text-[11px] text-blue-600 mt-1 font-semibold">Test: Quiz, Image upload, Concept submit, Certs</p>
                </div>
                <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-md font-bold">Std 10</span>
              </button>

              <button
                onClick={() => {
                  loginAs('coordinator');
                  setIsRoleModalOpen(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start justify-between transition ${
                  user?.role === 'coordinator'
                    ? 'border-amber-600 bg-amber-50/50 ring-2 ring-amber-600/20'
                    : 'border-slate-200 hover:border-amber-300 hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">2. School Coordinator Persona</p>
                  <p className="text-xs text-slate-500 font-medium">Prof. Ramesh Patil (MVP High School Satana)</p>
                  <p className="text-[11px] text-amber-600 mt-1 font-semibold">Test: School student tracking, approval status, reports</p>
                </div>
                <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-md font-bold">School</span>
              </button>

              <button
                onClick={() => {
                  loginAs('judge');
                  setIsRoleModalOpen(false);
                }}
                className={`w-full p-3.5 rounded-xl border text-left flex items-start justify-between transition ${
                  user?.role === 'judge'
                    ? 'border-purple-600 bg-purple-50/50 ring-2 ring-purple-600/20'
                    : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">3. Judge / Evaluator Persona</p>
                  <p className="text-xs text-slate-500 font-medium">Dr. Sunita Deshmukh (AI Evaluator)</p>
                  <p className="text-[11px] text-purple-600 mt-1 font-semibold">Test: Score prompt artwork, AI concept rubric</p>
                </div>
                <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-md font-bold">Judge</span>
              </button>

              <Link
                href="/login"
                onClick={() => setIsRoleModalOpen(false)}
                className="w-full p-3.5 rounded-xl border border-dashed border-rose-300 text-left flex items-start justify-between hover:bg-rose-50/50 transition"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">4. Competition Administrator</p>
                  <p className="text-xs text-slate-500 font-medium">Requires Email & Password Login</p>
                  <p className="text-[11px] text-rose-600 mt-1 font-semibold">🔒 Protected — Go to Admin Login page</p>
                </div>
                <span className="px-2 py-0.5 text-xs bg-rose-100 text-rose-700 rounded-md font-bold">Login Required</span>
              </Link>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              {user && (
                <button
                  onClick={() => {
                    logout();
                    setIsRoleModalOpen(false);
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log out to Public View
                </button>
              )}
              <button
                onClick={() => setIsRoleModalOpen(false)}
                className="ml-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
