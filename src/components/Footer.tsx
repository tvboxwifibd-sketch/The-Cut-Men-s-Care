import React, { useState } from 'react';
import { 
  Scissors, 
  MapPin, 
  Phone, 
  Clock, 
  ExternalLink, 
  Check, 
  Copy, 
  Sparkles,
  Navigation,
  Users,
  FileSpreadsheet,
  ShieldCheck,
  Eye
} from 'lucide-react';
import { Language, AuthUser } from '../types';

interface FooterProps {
  lang: Language;
  activeTab?: 'dashboard' | 'entry' | 'database' | 'packages' | 'stylists' | 'reports';
  setActiveTab?: (tab: 'dashboard' | 'entry' | 'database' | 'packages' | 'stylists' | 'reports') => void;
  currentUser?: AuthUser | null;
}

export const Footer: React.FC<FooterProps> = ({ 
  lang, 
  activeTab, 
  setActiveTab, 
  currentUser 
}) => {
  const isManager = currentUser?.role === 'manager';
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = (number: string) => {
    navigator.clipboard.writeText(number);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const branchAddressEn = "Gochamara, Rangpur Flagship, Rangpur";
  const branchAddressBn = "গোচামারা, রংপুর ফ্ল্যাগশিপ, রংপুর";
  const phoneHotline = "+880 1712-345678";
  const whatsappNumber = "+880 1812-345678";
  const googleMapsUrl = "https://maps.google.com/?q=Gochamara+Rangpur+The+Cut+Mens+Care";

  const socialLinks = [
    {
      name: 'Facebook',
      label: 'fb.com/thecutmenscare',
      url: 'https://facebook.com',
      color: 'hover:text-blue-400 hover:border-blue-500/40 hover:bg-blue-500/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      )
    },
    {
      name: 'Instagram',
      label: '@thecut.menscare',
      url: 'https://instagram.com',
      color: 'hover:text-pink-400 hover:border-pink-500/40 hover:bg-pink-500/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      )
    },
    {
      name: 'WhatsApp',
      label: 'Direct Chat & VIP Booking',
      url: `https://wa.me/8801812345678?text=Hello%20The%20Cut%20Men's%20Care`,
      color: 'hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
      )
    },
    {
      name: 'YouTube',
      label: 'Grooming Masterclasses',
      url: 'https://youtube.com',
      color: 'hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      )
    },
    {
      name: 'Google Maps',
      label: 'Find & Navigate',
      url: googleMapsUrl,
      color: 'hover:text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/10',
      icon: <Navigation className="w-4 h-4" />
    }
  ];

  return (
    <footer className="border-t border-neutral-800/90 bg-neutral-950 text-neutral-400 text-xs">
      {/* Top Multi-Column Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Column 1: Brand & Executive Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-700/30 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-md shadow-amber-950/40">
                <Scissors className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-neutral-100 tracking-tight flex items-center gap-1.5">
                  <span>The Cut Men&apos;s Care</span>
                  <Sparkles className="h-3 w-3 text-amber-400" />
                </h3>
                <p className="text-[10px] uppercase font-mono tracking-widest text-amber-400/90">
                  ESTD. 2026 · SALON &amp; BARBER SHOP
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed">
              {lang === 'bn'
                ? 'প্রিমিয়াম জেন্টস গ্রুমিং, অত্যাধুনিক হেয়ারকাট ও সুসংগঠিত সেলুন ও ক্লায়েন্ট ডাটাবেজ ম্যানেজমেন্ট সিস্টেম।'
                : 'Premier men’s grooming, bespoke barbering, and comprehensive salon operational suite.'}
            </p>

            {/* Operating Live Status */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{lang === 'bn' ? 'সেলুন বর্তমানে খোলা রয়েছে (Open Now)' : 'Salon Active & Accepting Clients'}</span>
            </div>
          </div>

          {/* Column 2: Branch Location & Working Hours */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'bn' ? 'শাখা ও কাজের সময়সূচী' : 'Branch & Timings'}</span>
            </h4>

            {/* Address */}
            <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80 space-y-1.5">
              <div className="text-[11px] font-semibold text-neutral-200">
                {lang === 'bn' ? '"গোচামারা" রংপুর ফ্ল্যাগশিপ শাখা' : '"Gochamara" Rangpur Flagship Branch'}
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                {lang === 'bn' ? branchAddressBn : branchAddressEn}
              </p>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-medium pt-1 transition-colors group cursor-pointer"
              >
                <span>{lang === 'bn' ? 'গুগল ম্যাপে লোকেশন দেখুন' : 'Get Directions on Map'}</span>
                <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>

            {/* Hours */}
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center gap-1.5 text-neutral-300">
                <Clock className="h-3.5 w-3.5 text-amber-400/80 shrink-0" />
                <span className="font-medium">{lang === 'bn' ? 'শনিবার - বৃহস্পতিবার:' : 'Sat - Thu:'}</span>
                <span className="text-neutral-400">10:00 AM - 10:30 PM</span>
              </div>
              <div className="flex items-center gap-1.5 text-neutral-300 pl-5">
                <span className="font-medium">{lang === 'bn' ? 'শুক্রবার (জুম্মা বাদ):' : 'Friday:'}</span>
                <span className="text-neutral-400">02:00 PM - 10:30 PM</span>
              </div>
            </div>
          </div>

          {/* Column 3: Contact & Direct Assistance */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'bn' ? 'যোগাযোগ ও বুকিং হটলাইন' : 'Contact & Booking'}</span>
            </h4>

            {/* Phone Hotline Card */}
            <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800/80 space-y-2">
              <div className="text-[11px] text-neutral-400">
                {lang === 'bn' ? 'সরাসরি কল করুন:' : 'Front Desk Hotline:'}
              </div>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`tel:${phoneHotline}`}
                  className="font-mono text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
                >
                  {phoneHotline}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyPhone(phoneHotline)}
                  title={lang === 'bn' ? 'নম্বর কপি করুন' : 'Copy Number'}
                  className="p-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  {copiedPhone ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* WhatsApp Quick Chat */}
            <a
              href={`https://wa.me/8801812345678?text=Hello%20The%20Cut%20Men's%20Care`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-500/50 text-emerald-400 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-md bg-emerald-500/20 text-emerald-300">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-neutral-100 group-hover:text-emerald-300 transition-colors">
                    WhatsApp Chat
                  </div>
                  <div className="text-[10px] text-neutral-400 font-mono">
                    {whatsappNumber}
                  </div>
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-emerald-400/70 group-hover:text-emerald-300 group-hover:translate-x-0.5 transition-all" />
            </a>
          </div>

          {/* Column 4: Social Media & Digital Presence */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-200">
              {lang === 'bn' ? 'সোশ্যাল মিডিয়া ও সংযোগ' : 'Social Channels'}
            </h4>
            <p className="text-[11px] text-neutral-400">
              {lang === 'bn' 
                ? 'আমাদের সাম্প্রতিক হেয়ারকাট পোর্টফোলিও, গ্রুমিং টিপস ও স্পেশাল অফার ফলো করুন:' 
                : 'Follow our latest haircuts, grooming masterclasses, and executive styling updates:'}
            </p>

            {/* Social Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 p-2 rounded-lg border border-neutral-800 bg-neutral-900/60 text-neutral-300 transition-all ${item.color} cursor-pointer group`}
                  title={item.name}
                >
                  <span className="shrink-0 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </span>
                  <span className="text-[11px] font-medium truncate">
                    {item.name}
                  </span>
                </a>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Moved Management Portals: Staff Performance, Reports & User Role Badge */}
      {setActiveTab && (
        <div className="border-t border-neutral-900 bg-neutral-950/95 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
              <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">
                {lang === 'bn' ? 'অপারেশনাল পোর্টাল:' : 'Operational Portals:'}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveTab('stylists')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    activeTab === 'stylists'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-sm'
                      : 'border-neutral-800 bg-neutral-900/80 text-neutral-300 hover:text-amber-300 hover:border-amber-500/40'
                  }`}
                >
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  <span>{lang === 'bn' ? 'কর্মী পারফরম্যান্স' : 'Staff Performance'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reports')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    activeTab === 'reports'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-sm'
                      : 'border-neutral-800 bg-neutral-900/80 text-neutral-300 hover:text-amber-300 hover:border-amber-500/40'
                  }`}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-amber-400" />
                  <span>{lang === 'bn' ? 'রিপোর্ট ও এক্সপোর্ট' : 'Reports & Export'}</span>
                </button>
              </div>
            </div>

            {/* User Role Badge in Footer */}
            {currentUser && (
              <div 
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs shadow-sm ${
                  isManager 
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300' 
                    : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                }`}
                title={isManager ? (lang === 'bn' ? 'সম্পূর্ণ নিয়ন্ত্রণ' : 'Full Access') : (lang === 'bn' ? 'শুধুমাত্র দর্শন' : 'Read Only')}
              >
                <div className="flex items-center justify-center">
                  {isManager ? (
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-sky-400" />
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-neutral-100">
                    {lang === 'bn' ? currentUser.nameBn : currentUser.nameEn}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                    isManager ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40' : 'bg-sky-500/25 text-sky-200 border border-sky-500/40'
                  }`}>
                    {isManager ? (lang === 'bn' ? 'শাখা ব্যবস্থাপক' : 'Branch Manager') : (lang === 'bn' ? 'কর্মী' : 'Employee')}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Sub-footer / Legal / Developer Credit & Versioning */}
      <div 
        className="border-t border-[#53ba5e] bg-neutral-950/80 px-4 sm:px-6 lg:px-8 py-4"
        style={{ borderColor: '#53ba5e' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          
          {/* Brand & Developer Attribution */}
          <div className="flex items-center gap-2 flex-wrap justify-center md:justify-start">
            <span className="font-display font-semibold text-amber-400">The Cut Men&apos;s Care</span>
            <span>·</span>
            <span className="text-neutral-300 font-medium">Web Dev By Mahamudul Hasan</span>
            <span>·</span>
            <span className="font-mono text-amber-500/80">ESTD. 2026</span>
          </div>

          {/* Versioning & System Title in requested #e90303 color */}
          <div className="text-[11px] font-medium text-[#e90303]" style={{ color: '#e90303' }}>
            {lang === 'bn' 
              ? 'স্মার্ট সেলুন ও ক্লায়েন্ট ডাটাবেজ ম্যানেজমেন্ট---- v1.0.1.2' 
              : 'Smart Salon & Client Database Management---- v1.0.1.2'}
          </div>

        </div>
      </div>
    </footer>
  );
};
