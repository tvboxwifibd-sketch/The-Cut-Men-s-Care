import React, { useState, useMemo } from 'react';
import { Stylist, VisitRecord, Language, UserRole } from '../types';
import { translations, formatCurrency, toBengaliNumber } from '../utils/translations';
import { 
  Users, 
  Star, 
  TrendingUp, 
  UserCheck, 
  Plus, 
  Phone, 
  Award, 
  Scissors, 
  Check, 
  Calendar,
  Shield
} from 'lucide-react';

interface StylistPerformanceViewProps {
  stylists: Stylist[];
  records: VisitRecord[];
  lang: Language;
  onAddStylist: (newStylist: Omit<Stylist, 'id' | 'joinedDate'>) => void;
  onQuickNewVisitWithStylist: (stylistId: string) => void;
  userRole?: UserRole;
}

export const StylistPerformanceView: React.FC<StylistPerformanceViewProps> = ({
  stylists,
  records,
  lang,
  onAddStylist,
  onQuickNewVisitWithStylist,
  userRole = 'manager',
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const isManager = userRole === 'manager';


  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newNameBn, setNewNameBn] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newRoleBn, setNewRoleBn] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // Calculate stylist metrics
  const stylistStats = useMemo(() => {
    return stylists.map((stylist) => {
      const stylistRecords = records.filter((r) => r.stylistId === stylist.id);
      const totalClients = stylistRecords.length;
      const totalRevenue = stylistRecords.reduce((sum, r) => sum + r.amountPaid, 0);
      const avgRating =
        totalClients > 0
          ? (stylistRecords.reduce((sum, r) => sum + r.rating, 0) / totalClients).toFixed(1)
          : '5.0';

      const fiveStarCount = stylistRecords.filter((r) => r.rating === 5).length;
      const fiveStarPercentage = totalClients > 0 ? Math.round((fiveStarCount / totalClients) * 100) : 100;

      return {
        ...stylist,
        totalClients,
        totalRevenue,
        avgRating,
        fiveStarPercentage,
        recentRecords: stylistRecords.slice(0, 3),
      };
    }).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [stylists, records]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameBn.trim()) return;

    onAddStylist({
      nameBn: newNameBn.trim(),
      nameEn: newNameEn.trim() || newNameBn.trim(),
      roleBn: newRoleBn.trim() || 'হেয়ার স্টাইলিস্ট ও বারবার',
      roleEn: 'Hair Stylist & Barber',
      phone: newPhone.trim() || '01XXXXXXXXX',
      avatarBg: 'bg-emerald-600',
      active: true,
    });

    setNewNameBn('');
    setNewNameEn('');
    setNewRoleBn('');
    setNewPhone('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Users className="h-4 w-4" />
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-100">
              {t.stylists.title}
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-neutral-400">
            {t.stylists.subtitle}
          </p>
        </div>

        {isManager && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:border-amber-500/40 hover:text-amber-300 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {t.stylists.addStylist}
          </button>
        )}
      </div>

      {/* Stylist Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stylistStats.map((stylist, index) => {
          return (
            <div
              key={stylist.id}
              className="relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 backdrop-blur-sm hover:border-amber-500/30 transition-all flex flex-col justify-between"
            >
              {/* Top rank crown for top performer */}
              {index === 0 && (
                <div className="absolute right-3 top-3 flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  <Award className="h-3 w-3" />
                  <span>{isBn ? 'শীর্ষ পারফর্মার' : 'Top Performer'}</span>
                </div>
              )}

              <div>
                {/* Profile Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white font-bold text-lg shadow-md ${stylist.avatarBg}`}>
                    {(isBn ? stylist.nameBn : stylist.nameEn).slice(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-neutral-100">
                      {isBn ? stylist.nameBn : stylist.nameEn}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {isBn ? stylist.roleBn : stylist.roleEn}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-500 mt-0.5 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {stylist.phone}
                    </p>
                  </div>
                </div>

                {/* Performance KPI Grid */}
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-neutral-800/80 bg-neutral-950/70 p-3 mb-4 text-center">
                  <div>
                    <span className="text-[11px] text-neutral-400 block">{t.stylists.clientsServed}</span>
                    <span className="font-mono text-base font-bold text-neutral-100 tabular-nums">
                      {isBn ? toBengaliNumber(stylist.totalClients) : stylist.totalClients}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block">{t.stylists.revenueGenerated}</span>
                    <span className="font-mono text-base font-bold text-amber-400 tabular-nums">
                      {formatCurrency(stylist.totalRevenue, lang)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block">{t.stylists.averageScore}</span>
                    <span className="font-mono text-base font-bold text-amber-300 flex items-center justify-center gap-0.5 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {isBn ? toBengaliNumber(stylist.avgRating) : stylist.avgRating}
                    </span>
                  </div>
                </div>

                {/* 5-Star Share Progress */}
                <div className="space-y-1 mb-4">
                  <div className="flex items-center justify-between text-[11px] text-neutral-400">
                    <span>{t.stylists.fiveStarShare}</span>
                    <span className="font-mono text-neutral-200 font-semibold">{stylist.fiveStarPercentage}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                      style={{ width: `${stylist.fiveStarPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Recent Jobs */}
                {stylist.recentRecords.length > 0 && (
                  <div className="border-t border-neutral-800/60 pt-3">
                    <span className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider block mb-1.5">
                      {isBn ? 'সাম্প্রতিক সেবা:' : 'Recent Services:'}
                    </span>
                    <div className="space-y-1.5 text-xs">
                      {stylist.recentRecords.map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-neutral-300">
                          <span className="truncate max-w-[140px] text-neutral-400">{r.clientName}</span>
                          <span className="font-mono text-amber-400 font-medium">{formatCurrency(r.amountPaid, lang)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Entry Action */}
              <div className="mt-4 pt-3 border-t border-neutral-800/80">
                {isManager ? (
                  <button
                    type="button"
                    onClick={() => onQuickNewVisitWithStylist(stylist.id)}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/30 bg-neutral-950 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
                  >
                    <Scissors className="h-3.5 w-3.5 text-amber-400" />
                    {isBn ? `${stylist.nameBn}-এর নামে নতুন বিল` : `New Bill for ${stylist.nameEn}`}
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 py-1.5 text-[11px] text-neutral-400 font-mono">
                    <Shield className="h-3 w-3 text-sky-400" />
                    <span>{isBn ? 'সক্রিয় সার্ভিস প্রোভাইডার' : 'Active Service Provider'}</span>
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Add Stylist Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-neutral-100 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-500" />
              {t.stylists.addStylist}
            </h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  কর্মীর নাম (বাংলায়) <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  value={newNameBn}
                  onChange={(e) => setNewNameBn(e.target.value)}
                  placeholder="যেমন: তারেক হাসান"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  কর্মীর নাম (English)
                </label>
                <input
                  type="text"
                  value={newNameEn}
                  onChange={(e) => setNewNameEn(e.target.value)}
                  placeholder="e.g. Tareq Hasan"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  পদবী বা স্পেশালিটি
                </label>
                <input
                  type="text"
                  value={newRoleBn}
                  onChange={(e) => setNewRoleBn(e.target.value)}
                  placeholder="যেমন: হেয়ার স্টাইলিস্ট ও বারবার"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="০১XXXXXXXXX"
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm font-mono text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-lg border border-neutral-800 px-4 py-2 text-xs font-medium text-neutral-400 hover:text-neutral-200"
                >
                  {t.form.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-400"
                >
                  যোগ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
