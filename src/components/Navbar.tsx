import React from 'react';
import { Language, AuthUser } from '../types';
import { translations } from '../utils/translations';
import { Scissors, Sun, Moon, Plus, Database, Sparkles, Users, FileSpreadsheet, TrendingUp, LogOut, ShieldCheck, Eye, Home } from 'lucide-react';
import brandLogo from '../assets/images/regenerated_image_1793668986256.jpg';

interface NavbarProps {
  activeTab: 'dashboard' | 'entry' | 'database' | 'packages' | 'stylists' | 'reports';
  setActiveTab: (tab: 'dashboard' | 'entry' | 'database' | 'packages' | 'stylists' | 'reports') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  onOpenNewEntry: () => void;
  currentUser: AuthUser | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  lang,
  setLang,
  isDark,
  setIsDark,
  onOpenNewEntry,
  currentUser,
  onLogout,
}) => {
  const t = translations[lang];
  const isManager = currentUser?.role === 'manager';


  return (
    <header className="sticky top-0 z-40 w-full border-b border-amber-500/25 bg-neutral-950/90 backdrop-blur-xl shadow-xl shadow-amber-950/20 relative transition-all">
      {/* Top Ambient Gold Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent pointer-events-none" />

      {/* Main Header Container - Spacious Luxury Height */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:py-5 sm:px-6 lg:px-8">
        
        {/* Zone 1: Scaled Brand Mark & Logo */}
        <div 
          onClick={() => setActiveTab('dashboard')} 
          className="flex cursor-pointer items-center gap-3.5 select-none shrink-0 group"
        >
          <div className="relative h-13 w-13 sm:h-15 sm:w-15 p-0.5 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-600 to-amber-800 shadow-lg shadow-amber-500/20 group-hover:shadow-amber-400/40 group-hover:scale-105 transition-all">
            <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-neutral-900 border border-amber-400/30">
              <img
                src={brandLogo}
                alt="The Cut Men's Care"
                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-amber-600/20 text-amber-400 backdrop-blur-[0.5px]">
                <Scissors className="h-6 w-6 text-amber-300 drop-shadow-md" />
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent group-hover:from-white group-hover:to-amber-300 transition-colors whitespace-nowrap drop-shadow-sm">
                The Cut Men&apos;s Care
              </span>
              <Sparkles className="h-4 w-4 text-amber-400 animate-pulse hidden sm:inline" />
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-[13px] text-neutral-300 font-medium pt-0.5">
              <span className="tracking-wide text-neutral-200">{t.tagline}</span>
              <span aria-hidden="true" className="text-amber-400 font-bold">·</span>
              <span className="font-mono text-amber-400 font-semibold tracking-wider text-[11px] sm:text-xs bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">{t.estd}</span>
            </div>
          </div>
        </div>

        {/* Zone 2: Navigation Links (Luxury Single-Line) */}
        <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2">
          {/* Home Tab */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
            }`}
          >
            <Home className="h-4 w-4 text-amber-400/90" />
            <span>{t.nav.dashboard}</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'database'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
            }`}
          >
            <Database className="h-4 w-4 text-amber-400/90" />
            <span>{t.nav.database}</span>
          </button>


          {/* Our Package For You Tab */}
          <button
            onClick={() => setActiveTab('packages')}
            className={`flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'packages'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-400/90" />
            <span>{t.nav.packages}</span>
          </button>
        </nav>

        {/* Zone 3: Actions, Language, Theme & Logout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">

          {/* 24K Gold Flagship Action Button */}
          {isManager && (
            <button
              onClick={onOpenNewEntry}
              className="relative group overflow-hidden flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-200 hover:via-amber-300 hover:to-amber-500 px-4 py-2 text-xs font-extrabold text-neutral-950 shadow-lg shadow-amber-500/35 hover:shadow-amber-400/60 hover:shadow-xl ring-2 ring-amber-300/50 border border-amber-200/80 active:scale-95 transition-all duration-300 whitespace-nowrap cursor-pointer select-none"
            >
              {/* Shimmer light sweep animation */}
              <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out pointer-events-none" />
              
              <div className="relative flex items-center justify-center h-5 w-5 rounded-lg bg-neutral-950/15 text-neutral-950 border border-neutral-950/20 group-hover:rotate-90 transition-transform duration-300">
                <Plus className="h-3.5 w-3.5 stroke-[3]" />
              </div>

              <span className="relative tracking-wide drop-shadow-xs">
                <span className="hidden sm:inline">{t.header.quickEntry}</span>
                <span className="sm:hidden">{t.nav.newEntry}</span>
              </span>

              <Sparkles className="relative h-3.5 w-3.5 text-neutral-900 animate-pulse hidden sm:inline" />
            </button>
          )}

          {/* Language Toggle */}
          <div className="flex items-center p-0.5 rounded-xl border border-neutral-800 bg-neutral-900/90 text-xs shadow-inner">
            <button
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                lang === 'bn'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              বাং
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                lang === 'en'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              EN
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            title={isDark ? t.header.lightMode : t.header.darkMode}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900/80 text-neutral-400 hover:text-amber-400 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            title={t.auth.logout}
            className="flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900/90 hover:bg-rose-500/15 hover:border-rose-500/40 hover:text-rose-300 px-3 py-2 text-xs font-semibold text-neutral-300 transition-colors cursor-pointer shadow-sm"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden md:inline">{t.auth.logout}</span>
          </button>

        </div>

      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="flex lg:hidden overflow-x-auto border-t border-neutral-800/80 bg-neutral-950/80 px-2 py-1.5 gap-1 text-xs items-center">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md whitespace-nowrap cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-amber-500/20 text-amber-300 font-medium' : 'text-neutral-400'
          }`}
        >
          <Home className="h-3.5 w-3.5 text-amber-400" />
          <span>{t.nav.dashboard}</span>
        </button>
        <button
          onClick={() => setActiveTab('database')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md whitespace-nowrap ${
            activeTab === 'database' ? 'bg-amber-500/20 text-amber-300 font-medium' : 'text-neutral-400'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          {t.nav.database}
        </button>
        <button
          onClick={() => setActiveTab('packages')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md whitespace-nowrap ${
            activeTab === 'packages' ? 'bg-amber-500/20 text-amber-300 font-medium' : 'text-neutral-400'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.nav.packages}</span>
        </button>
      </div>
    </header>
  );
};
