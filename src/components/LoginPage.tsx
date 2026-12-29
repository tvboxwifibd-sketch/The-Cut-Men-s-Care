import React, { useState } from 'react';
import { Language, AuthUser } from '../types';
import { translations } from '../utils/translations';
import { 
  Scissors, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  User, 
  Lock, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  Sun,
  Moon,
  KeyRound,
  CheckCircle2,
  Clock,
  Zap,
  Receipt,
  Award
} from 'lucide-react';
import brandLogo from '../assets/images/regenerated_image_1793668986256.jpg';
import { Footer } from './Footer';

export const PRESET_USERS: Record<string, { pass: string; user: AuthUser }> = {
  manager: {
    pass: 'admin123',
    user: {
      id: 'usr-manager-01',
      username: 'manager',
      nameBn: 'আরিফ হোসেন (শাখা ব্যবস্থাপক)',
      nameEn: 'Arif Hossain (Branch Manager)',
      role: 'manager',
      avatarBg: 'bg-amber-600',
    },
  },
  employee: {
    pass: 'staff123',
    user: {
      id: 'usr-employee-01',
      username: 'employee',
      nameBn: 'রনি মিয়া (সেলুন কর্মী)',
      nameEn: 'Roni Mia (Salon Staff)',
      role: 'employee',
      avatarBg: 'bg-emerald-600',
    },
  },
};

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  lang,
  setLang,
  isDark,
  setIsDark,
}) => {
  const t = translations[lang];
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim().toLowerCase();
    const targetAccount = PRESET_USERS[cleanUser];

    if (targetAccount && targetAccount.pass === password) {
      setIsSubmitting(true);
      setTimeout(() => {
        onLogin(targetAccount.user);
      }, 250);
    } else {
      setError(t.auth.invalidCreds);
    }
  };

  const handleQuickLogin = (role: 'manager' | 'employee') => {
    setError(null);
    const target = PRESET_USERS[role];
    if (target) {
      setUsername(role);
      setPassword(target.pass);
      setIsSubmitting(true);
      setTimeout(() => {
        onLogin(target.user);
      }, 150);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-neutral-950 text-neutral-100 overflow-x-hidden selection:bg-amber-500 selection:text-neutral-950">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[32rem] h-[32rem] rounded-full bg-amber-600/10 blur-[100px]" />
        <div className="absolute top-1/3 -right-40 w-[36rem] h-[36rem] rounded-full bg-amber-500/10 blur-[110px]" />
        <div className="absolute -bottom-40 left-1/4 w-[30rem] h-[30rem] rounded-full bg-neutral-800/40 blur-[90px]" />
        {/* Subtle geometric pattern */}
        <div 
          className="absolute inset-0 opacity-[0.035]" 
          style={{ 
            backgroundImage: `radial-gradient(circle at 1px 1px, #d97706 1px, transparent 0)`,
            backgroundSize: '36px 36px' 
          }} 
        />
      </div>

      {/* Top Navigation Bar with Brand and Controls */}
      <header className="relative z-20 w-full px-6 lg:px-12 py-4 flex items-center justify-between border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-full border border-amber-500/50 overflow-hidden shadow-inner p-0.5 bg-neutral-900">
            <img
              src={brandLogo}
              alt="The Cut Logo"
              className="h-full w-full rounded-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base tracking-wide text-amber-400">
                The Cut Men&apos;s Care
              </span>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 hidden sm:inline-block">
                {t.estd}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 hidden md:block">
              {lang === 'bn' 
                ? 'সেলুন ও বারবার শপ · "গোচামারা" রংপুর ফ্ল্যাগশিপ' 
                : 'Salon & Barber Shop · "Gochamara" Rangpur Flagship'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Live operating badge on desktop */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{lang === 'bn' ? 'সকাল ১০টা - রাত ১০টা' : 'Open: 10 AM – 10 PM'}</span>
          </div>

          {/* Language Switcher */}
          <div className="inline-flex rounded-lg border border-neutral-800 bg-neutral-900/90 p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                lang === 'bn'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                lang === 'en'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              EN
            </button>
          </div>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-amber-400 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Full-Desktop Layout */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 lg:py-12 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
          
          {/* Left Column: Brand Hero & Executive Salon Showcase (Full Desktop Presence) */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {/* Salon Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-xs font-semibold text-amber-300 tracking-wide uppercase self-start">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'bn' ? 'প্রিমিয়াম সেলুন অপারেশনাল সিস্টেম' : 'Premier Salon Operating System'}</span>
            </div>

            {/* Main Headline */}
            <div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-100 leading-[1.15]">
                {t.brandName}
              </h1>
              <p className="mt-2 text-xl sm:text-2xl font-semibold bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
                {t.auth.showcaseTagline}
              </p>
              <p className="mt-3 text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
                {lang === 'bn'
                  ? 'দ্রুত বিলিং, অটোমেটিক কর্মী কমিশন হিসাব, ৭ দিনের নিয়মিত ক্লায়েন্ট সনাক্তকরণ ও সার্বিক সেলুন ব্যবস্থাপনা পোর্টাল।'
                  : 'Fast POS billing, automated stylist split calculations, 7-day frequent visitor radar & complete branch management suite.'}
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              {/* Feature 1 */}
              <div className="p-4 rounded-xl border border-neutral-800/90 bg-neutral-900/60 backdrop-blur-md hover:border-amber-500/40 transition-all group">
                <div className="h-9 w-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2.5 group-hover:scale-105 transition-transform">
                  <Receipt className="h-4 w-4" />
                </div>
                <h2 className="text-xs font-bold text-neutral-200 group-hover:text-amber-300 transition-colors">
                  {t.auth.showcaseFeature1Title}
                </h2>
                <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
                  {t.auth.showcaseFeature1Desc}
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-4 rounded-xl border border-neutral-800/90 bg-neutral-900/60 backdrop-blur-md hover:border-amber-500/40 transition-all group">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2.5 group-hover:scale-105 transition-transform">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h2 className="text-xs font-bold text-neutral-200 group-hover:text-emerald-300 transition-colors">
                  {t.auth.showcaseFeature2Title}
                </h2>
                <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
                  {t.auth.showcaseFeature2Desc}
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-4 rounded-xl border border-neutral-800/90 bg-neutral-900/60 backdrop-blur-md hover:border-amber-500/40 transition-all group">
                <div className="h-9 w-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-2.5 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h2 className="text-xs font-bold text-neutral-200 group-hover:text-sky-300 transition-colors">
                  {t.auth.showcaseFeature3Title}
                </h2>
                <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
                  {t.auth.showcaseFeature3Desc}
                </p>
              </div>
            </div>

            {/* Live Operational Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-neutral-800/80 bg-neutral-900/50 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-medium text-neutral-300">
                  {t.auth.statusLive}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 font-mono">
                <Clock className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'সাপ্তাহিক ৭ দিনই খোলা' : '7 Days Open'}</span>
              </div>
            </div>

          </div>

          {/* Right Column: Sign In Portal Box (Generously proportioned for desktop) */}
          <div className="lg:col-span-5 w-full max-w-md lg:max-w-none mx-auto">
            <div className="relative rounded-2xl border border-neutral-800/90 bg-neutral-900/85 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-black/90">
              
              {/* Subtle top amber highlight line */}
              <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-80" />

              {/* Portal Header */}
              <div className="flex items-center gap-3.5 mb-6">
                <div className="relative h-12 w-12 rounded-full border-2 border-amber-500/80 p-0.5 shadow-md shadow-amber-500/20 shrink-0">
                  <img
                    src={brandLogo}
                    alt="The Cut Logo"
                    className="h-full w-full rounded-full object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-neutral-950 shadow-md">
                    <Scissors className="h-3 w-3" />
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-neutral-100">
                    {t.auth.portalTitle}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {t.auth.portalSubtitle}
                  </p>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    {t.auth.username}
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={t.auth.usernamePlaceholder}
                      className="w-full rounded-lg border border-neutral-700/80 bg-neutral-950/80 py-2.5 pl-10 pr-4 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    {t.auth.password}
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-500">
                      <Lock className="h-4 w-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full rounded-lg border border-neutral-700/80 bg-neutral-950/80 py-2.5 pl-10 pr-10 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 py-2.5 px-4 text-sm font-semibold text-neutral-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 active:scale-[0.99] disabled:opacity-70 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>{t.auth.loggingIn}</span>
                  ) : (
                    <>
                      <span>{t.auth.loginButton}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Demo Divider */}
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-800" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                  <span className="bg-neutral-900 px-3 text-neutral-400 font-medium">
                    {t.auth.demoAccountsTitle}
                  </span>
                </div>
              </div>

              {/* Quick Demo Logins for Instant Testing */}
              <div className="space-y-2.5">
                {/* Branch Manager Quick Button */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('manager')}
                  className="w-full group flex items-center justify-between p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/15 hover:border-amber-500/60 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-neutral-100 group-hover:text-amber-300 transition-colors">
                          {t.auth.demoManagerBtn}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono">
                          {t.auth.fullAccess}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        {t.auth.demoManagerDesc}
                      </p>
                    </div>
                  </div>
                  <div className="text-amber-400/60 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </button>

                {/* Employee Quick Button */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('employee')}
                  className="w-full group flex items-center justify-between p-3 rounded-xl border border-sky-500/30 bg-sky-500/5 hover:bg-sky-500/15 hover:border-sky-500/60 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                      <Scissors className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-neutral-100 group-hover:text-sky-300 transition-colors">
                          {t.auth.demoEmployeeBtn}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30 font-mono">
                          {t.auth.readOnly}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        {t.auth.demoEmployeeDesc}
                      </p>
                    </div>
                  </div>
                  <div className="text-sky-400/60 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </button>
              </div>

              {/* Credential Hint Footnote */}
              <div className="mt-5 pt-3.5 border-t border-neutral-800/80 flex items-center justify-center gap-3 text-[11px] text-neutral-400 font-mono">
                <span className="flex items-center gap-1">
                  <KeyRound className="h-3 w-3 text-amber-500/80" />
                  <span>manager / admin123</span>
                </span>
                <span>·</span>
                <span>employee / staff123</span>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Professional Multi-Column Salon Footer with Branch Info, Contact & Social Media */}
      <Footer lang={lang} />
    </div>
  );
};
