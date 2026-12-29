import React, { useState, useMemo } from 'react';
import { VisitRecord, Client, Stylist, ServicePackage, Language, UserRole } from '../types';
import { translations, formatCurrency, formatDateDisplay, toBengaliNumber } from '../utils/translations';
import { 
  Search, 
  Filter, 
  Download, 
  FileSpreadsheet, 
  Receipt, 
  Trash2, 
  Star, 
  Clock, 
  User, 
  Phone, 
  Scissors, 
  TrendingUp, 
  Users, 
  Plus,
  CheckCircle2,
  Calendar,
  Crown,
  Camera,
  Maximize2,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { VipBadge, VipMemberCard } from './VipBadge';

interface ClientDatabaseViewProps {
  records: VisitRecord[];
  clients: Client[];
  stylists: Stylist[];
  packages: ServicePackage[];
  lang: Language;
  onOpenReceipt: (record: VisitRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onQuickNewVisit: (client: Client) => void;
  onOpenExportModal: () => void;
  userRole?: UserRole;
}

export const ClientDatabaseView: React.FC<ClientDatabaseViewProps> = ({
  records,
  clients,
  stylists,
  packages,
  lang,
  onOpenReceipt,
  onDeleteRecord,
  onQuickNewVisit,
  onOpenExportModal,
  userRole = 'manager',
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const isManager = userRole === 'manager';

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStylistFilter, setSelectedStylistFilter] = useState('all');
  const [selectedPackageFilter, setSelectedPackageFilter] = useState('all');
  const [showVipOnly, setShowVipOnly] = useState(false);
  const [selectedClientForHistory, setSelectedClientForHistory] = useState<Client | null>(null);
  const [lightboxRecord, setLightboxRecord] = useState<VisitRecord | null>(null);

  // Fast client lookup map & VIP count
  const clientMap = useMemo(() => new Map(clients.map(c => [c.phone, c])), [clients]);
  const vipClientsCount = useMemo(() => clients.filter(c => c.totalVisits > 10).length, [clients]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (rec.clientIdCode && rec.clientIdCode.toLowerCase().includes(q)) ||
        rec.clientName.toLowerCase().includes(q) ||
        rec.clientPhone.includes(q) ||
        rec.servicesBn.toLowerCase().includes(q) ||
        rec.servicesEn.toLowerCase().includes(q);

      const matchesStylist =
        selectedStylistFilter === 'all' || rec.stylistId === selectedStylistFilter;

      const matchesPackage =
        selectedPackageFilter === 'all' || rec.packageId === selectedPackageFilter;

      const clientObj = clientMap.get(rec.clientPhone);
      const matchesVip = !showVipOnly || (clientObj ? clientObj.totalVisits > 10 : false);

      return matchesSearch && matchesStylist && matchesPackage && matchesVip;
    });
  }, [records, searchQuery, selectedStylistFilter, selectedPackageFilter, showVipOnly, clientMap]);

  // Summary Metrics
  const stats = useMemo(() => {
    const totalClientsCount = clients.length;
    const totalVisitsCount = records.length;
    const totalRevenueSum = records.reduce((sum, r) => sum + r.amountPaid, 0);
    const avgRatingVal = records.length > 0
      ? (records.reduce((sum, r) => sum + r.rating, 0) / records.length).toFixed(1)
      : '5.0';

    return {
      totalClients: totalClientsCount,
      totalVisits: totalVisitsCount,
      totalRevenue: totalRevenueSum,
      avgRating: avgRatingVal,
    };
  }, [clients, records]);

  // Client history records
  const clientVisits = useMemo(() => {
    if (!selectedClientForHistory) return [];
    return records.filter(r => r.clientPhone === selectedClientForHistory.phone);
  }, [records, selectedClientForHistory]);

  return (
    <div className="space-y-6 py-4 sm:py-6">
      
      {/* Top 4 KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Metric 1: Total Clients */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.stats.totalClients}</span>
            <Users className="h-4 w-4 text-amber-500/80" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-neutral-100 tabular-nums">
              {isBn ? toBengaliNumber(stats.totalClients) : stats.totalClients}
            </span>
            <span className="text-xs text-neutral-500">{t.stats.clientsCount}</span>
          </div>
        </div>

        {/* Metric 2: Total Visits */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.stats.totalVisits}</span>
            <Scissors className="h-4 w-4 text-amber-500/80" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-neutral-100 tabular-nums">
              {isBn ? toBengaliNumber(stats.totalVisits) : stats.totalVisits}
            </span>
            <span className="text-xs text-neutral-500">{t.stats.times}</span>
          </div>
        </div>

        {/* Metric 3: Total Revenue */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.stats.totalRevenue}</span>
            <TrendingUp className="h-4 w-4 text-emerald-500/80" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
              {formatCurrency(stats.totalRevenue, lang)}
            </span>
          </div>
        </div>

        {/* Metric 4: Average Satisfaction Rating */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.stats.avgRating}</span>
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-300 tabular-nums">
              {isBn ? toBengaliNumber(stats.avgRating) : stats.avgRating}
            </span>
            <span className="text-xs text-neutral-500">/ ৫.০</span>
          </div>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.table.searchPlaceholder}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-4 py-2 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stylist Filter */}
            <select
              value={selectedStylistFilter}
              onChange={(e) => setSelectedStylistFilter(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 focus:border-amber-500 focus:outline-none"
            >
              <option value="all">{t.table.filterStylist}</option>
              {stylists.map((st) => (
                <option key={st.id} value={st.id}>
                  {isBn ? st.nameBn : st.nameEn}
                </option>
              ))}
            </select>

            {/* Package Filter */}
            <select
              value={selectedPackageFilter}
              onChange={(e) => setSelectedPackageFilter(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 focus:border-amber-500 focus:outline-none"
            >
              <option value="all">{t.table.filterPackage}</option>
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {isBn ? pkg.nameBn : pkg.nameEn}
                </option>
              ))}
            </select>

            {/* VIP Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setShowVipOnly(!showVipOnly)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                showVipOnly
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                  : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-amber-300 hover:border-amber-500/40'
              }`}
            >
              <Crown className={`h-3.5 w-3.5 ${showVipOnly ? 'text-amber-400 fill-amber-400/40' : 'text-neutral-500'}`} />
              <span>{isBn ? 'ভিআইপি ফিল্টার (১০+ ভিজিট)' : 'VIP Only (>10 Visits)'}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                showVipOnly ? 'bg-amber-400 text-neutral-950' : 'bg-neutral-800 text-amber-400'
              }`}>
                {isBn ? toBengaliNumber(vipClientsCount) : vipClientsCount}
              </span>
            </button>

            {/* Google Sheets Export Trigger */}
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isBn ? 'গুগল শিট / CSV' : 'Export Sheets / CSV'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Database Table matching user prompt */}
      <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/40 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400 font-medium">
              <tr>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.date}
                </th>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.clientId}
                </th>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.client}
                </th>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.mobile}
                </th>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.package}
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  {t.table.price}
                </th>
                <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                  {t.table.employee}
                </th>
                <th scope="col" className="px-4 py-3.5 text-center whitespace-nowrap">
                  {t.table.rating}
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  {t.table.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-neutral-500">
                    <p className="text-sm">{t.table.noRecords}</p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => {
                  const clientObj = clients.find(c => c.phone === record.clientPhone);
                  return (
                    <tr 
                    key={record.id} 
                    className="hover:bg-neutral-800/30 transition-colors group"
                  >
                    {/* Date */}
                    <td className="px-4 py-3 font-mono text-neutral-300 whitespace-nowrap tabular-nums">
                      {formatDateDisplay(record.date, lang)}
                    </td>

                    {/* Client ID */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                        {record.clientIdCode || clientObj?.clientIdCode || 'CMC-001'}
                      </span>
                    </td>

                    {/* Client Name, Photo & VIP Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        {/* Photo Thumbnail if available */}
                        {record.photoUrl ? (
                          <button
                            type="button"
                            onClick={() => setLightboxRecord(record)}
                            title={t.table.viewPhoto}
                            className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-amber-500/40 hover:ring-2 hover:ring-amber-400 group cursor-pointer transition-all shadow-xs"
                          >
                            <img
                              src={record.photoUrl}
                              alt={record.clientName}
                              className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-200"
                            />
                            <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Maximize2 className="h-3 w-3 text-amber-300" />
                            </span>
                          </button>
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-neutral-400 font-bold text-xs border border-neutral-700/60">
                            {record.clientName.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (clientObj) setSelectedClientForHistory(clientObj);
                              }}
                              className="font-medium text-neutral-100 hover:text-amber-400 transition-colors text-left"
                            >
                              {record.clientName}
                            </button>
                            {clientObj && clientObj.totalVisits > 10 && (
                              <VipBadge visitCount={clientObj.totalVisits} lang={lang} size="sm" />
                            )}
                          </div>
                          {record.photoUrl && (
                            <button
                              type="button"
                              onClick={() => setLightboxRecord(record)}
                              className="text-[10px] text-amber-400/90 hover:text-amber-300 flex items-center gap-1 mt-0.5"
                            >
                              <Camera className="h-2.5 w-2.5" />
                              <span>{isBn ? 'স্টাইল ফটো' : 'Style Photo'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Phone Number */}
                    <td className="px-4 py-3 font-mono text-neutral-400 whitespace-nowrap tabular-nums">
                      {record.clientPhone}
                    </td>

                      {/* Package / Service */}
                      <td className="px-4 py-3 text-neutral-300 max-w-[200px] truncate" title={isBn ? record.servicesBn : record.servicesEn}>
                        <span className="font-medium text-amber-300">
                          {isBn ? record.packageNameBn : record.packageNameEn}
                        </span>
                        <span className="text-neutral-500 block text-xs truncate">
                          {isBn ? record.servicesBn : record.servicesEn}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 text-right font-mono font-bold text-amber-400 whitespace-nowrap tabular-nums">
                        {formatCurrency(record.amountPaid, lang)}
                      </td>

                      {/* Employee (Stylist) */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-800/80 px-2 py-0.5 text-xs text-neutral-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          {isBn ? record.stylistNameBn : record.stylistNameEn}
                        </span>
                      </td>

                      {/* Rating (1 to 5 Stars) */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-0.5 text-amber-400 font-mono text-xs font-semibold">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{isBn ? toBengaliNumber(record.rating) : record.rating}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Photo in Lightbox */}
                          {record.photoUrl && (
                            <button
                              type="button"
                              onClick={() => setLightboxRecord(record)}
                              title={t.table.viewPhoto}
                              className="rounded-md border border-amber-500/30 bg-amber-500/10 p-1.5 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300 transition-colors cursor-pointer"
                            >
                              <Camera className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* View Receipt */}
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(record)}
                            title={t.table.viewReceipt}
                            className="rounded-md border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-400 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                          </button>

                          {/* Client History Profile */}
                          {clientObj && (
                            <button
                              type="button"
                              onClick={() => setSelectedClientForHistory(clientObj)}
                              title={t.table.clientDetails}
                              className="rounded-md border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-400 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
                            >
                              <User className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* Delete Record - Manager only */}
                          {isManager && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(isBn ? 'আপনি কি নিশ্চিত এই রেকর্ডটি মুছে ফেলতে চান?' : 'Are you sure you want to delete this record?')) {
                                  onDeleteRecord(record.id);
                                }
                              }}
                              title={t.table.delete}
                              className="rounded-md border border-neutral-800 bg-neutral-900 p-1.5 text-neutral-500 hover:border-red-500/40 hover:text-red-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex items-center justify-between border-t border-neutral-800 bg-neutral-950 px-4 py-3 text-xs text-neutral-400">
          <div>
            <span>{t.table.showing} </span>
            <strong className="font-mono text-neutral-200 tabular-nums">
              {isBn ? toBengaliNumber(filteredRecords.length) : filteredRecords.length}
            </strong>
            <span> {t.table.records}</span>
          </div>

          <div className="text-neutral-500">
            {t.brandName} · {t.estd}
          </div>
        </div>
      </div>

      {/* Client Profile / History Modal */}
      {selectedClientForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-neutral-800 pb-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-display text-lg font-bold text-neutral-100 flex items-center gap-2">
                    <User className="h-5 w-5 text-amber-500" />
                    {selectedClientForHistory.name}
                  </h3>
                  {selectedClientForHistory.totalVisits > 10 && (
                    <VipBadge visitCount={selectedClientForHistory.totalVisits} lang={lang} size="sm" />
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded">
                    {selectedClientForHistory.clientIdCode || 'CMC-001'}
                  </span>
                  <p className="font-mono text-xs text-neutral-400">
                    {selectedClientForHistory.phone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClientForHistory(null)}
                className="rounded-md border border-neutral-800 px-2.5 py-1 text-xs text-neutral-400 hover:text-neutral-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* VIP Showcase Banner for > 10 visits */}
            {selectedClientForHistory.totalVisits > 10 && (
              <VipMemberCard client={selectedClientForHistory} lang={lang} />
            )}

            {/* Client quick stats */}
            <div className="grid grid-cols-3 gap-3 my-4">
              <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-3 text-center">
                <span className="text-xs text-neutral-400 block">{t.stats.totalVisits}</span>
                <span className="font-mono text-lg font-bold text-neutral-100">
                  {isBn ? toBengaliNumber(selectedClientForHistory.totalVisits) : selectedClientForHistory.totalVisits}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-3 text-center">
                <span className="text-xs text-neutral-400 block">{t.table.totalSpent}</span>
                <span className="font-mono text-lg font-bold text-amber-400">
                  {formatCurrency(selectedClientForHistory.totalSpent, lang)}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 p-3 text-center">
                <span className="text-xs text-neutral-400 block">{isBn ? 'সর্বশেষ ভিজিট' : 'Last Visit'}</span>
                <span className="font-mono text-xs font-semibold text-neutral-200">
                  {formatDateDisplay(selectedClientForHistory.lastVisit, lang)}
                </span>
              </div>
            </div>

            {/* Haircut Lookbook Gallery (Photos from client's visits) */}
            {clientVisits.some(v => v.photoUrl) && (
              <div className="mb-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="font-medium text-xs text-amber-400 flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-amber-500" />
                    <span>{t.table.lookbookTitle}</span>
                  </h4>
                  <span className="text-[11px] text-neutral-400 font-mono">
                    {clientVisits.filter(v => v.photoUrl).length} {isBn ? 'টি ছবি' : 'photos'}
                  </span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {clientVisits.filter(v => v.photoUrl).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setLightboxRecord(v)}
                      title={t.table.viewPhoto}
                      className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-800 hover:border-amber-500/60 transition-all cursor-pointer"
                    >
                      <img
                        src={v.photoUrl}
                        alt={v.clientName}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-1 text-[9px] text-neutral-300 font-mono">
                        <span className="truncate">{formatDateDisplay(v.date, lang)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Visit history list */}
            <h4 className="font-medium text-xs text-neutral-300 mb-2 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              {t.table.history} ({isBn ? toBengaliNumber(clientVisits.length) : clientVisits.length})
            </h4>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {clientVisits.map((v) => (
                <div key={v.id} className="flex items-center justify-between rounded-lg border border-neutral-800/80 bg-neutral-900/40 p-2.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    {v.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setLightboxRecord(v)}
                        className="h-8 w-8 shrink-0 overflow-hidden rounded-md border border-neutral-700/80 hover:border-amber-400 transition-colors"
                        title={t.table.viewPhoto}
                      >
                        <img src={v.photoUrl} alt="" className="h-full w-full object-cover" />
                      </button>
                    )}
                    <div>
                      <span className="font-medium text-neutral-200">
                        {isBn ? v.packageNameBn : v.packageNameEn}
                      </span>
                      <div className="flex items-center gap-2 text-neutral-400 text-[11px] mt-0.5">
                        <span>{formatDateDisplay(v.date, lang)}</span>
                        <span>·</span>
                        <span>{isBn ? v.stylistNameBn : v.stylistNameEn}</span>
                        <span>·</span>
                        <span className="text-amber-400 font-mono">{v.rating}★</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-400">
                      {formatCurrency(v.amountPaid, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClientForHistory(null);
                        onOpenReceipt(v);
                      }}
                      className="rounded border border-neutral-800 p-1 text-neutral-400 hover:text-amber-400"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA to start new visit */}
            <div className="mt-5 flex items-center justify-between border-t border-neutral-800 pt-3">
              <button
                type="button"
                onClick={() => setSelectedClientForHistory(null)}
                className="text-xs text-neutral-400 hover:text-neutral-200"
              >
                {t.receipt.closeBtn}
              </button>

              {isManager && (
                <button
                  type="button"
                  onClick={() => {
                    const client = selectedClientForHistory;
                    setSelectedClientForHistory(null);
                    if (client) onQuickNewVisit(client);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-400 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.table.newVisitForClient}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-amber-500/30 bg-neutral-950 p-5 shadow-2xl">
            {/* Lightbox Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                  <Camera className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-neutral-100">
                    {lightboxRecord.clientName} · {isBn ? 'হেয়ারকাট স্ন্যাপশট' : 'Haircut Snapshot'}
                  </h3>
                  <p className="text-[11px] font-mono text-neutral-400">
                    {formatDateDisplay(lightboxRecord.date, lang)} ({lightboxRecord.time})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxRecord(null)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* High-Resolution Image Container */}
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl border border-neutral-800 bg-black shadow-inner flex items-center justify-center">
              {lightboxRecord.photoUrl && (
                <img
                  src={lightboxRecord.photoUrl}
                  alt={lightboxRecord.clientName}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* Service & Stylist Meta Pills */}
            <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-neutral-800/80 bg-neutral-900/60 p-2.5">
                <span className="text-[10px] text-neutral-500 block uppercase tracking-wider font-semibold">
                  {t.table.package}
                </span>
                <span className="font-medium text-amber-300 truncate block mt-0.5">
                  {isBn ? lightboxRecord.packageNameBn : lightboxRecord.packageNameEn}
                </span>
                <span className="text-[11px] text-neutral-400 truncate block">
                  {isBn ? lightboxRecord.servicesBn : lightboxRecord.servicesEn}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-800/80 bg-neutral-900/60 p-2.5">
                <span className="text-[10px] text-neutral-500 block uppercase tracking-wider font-semibold">
                  {t.table.employee} & {t.table.rating}
                </span>
                <span className="font-medium text-neutral-200 block mt-0.5">
                  {isBn ? lightboxRecord.stylistNameBn : lightboxRecord.stylistNameEn}
                </span>
                <div className="flex items-center gap-1 text-amber-400 font-mono text-xs mt-0.5">
                  <Star className="h-3 w-3 fill-amber-400" />
                  <span>{lightboxRecord.rating}/5</span>
                  <span className="text-neutral-500 ml-1">· {formatCurrency(lightboxRecord.amountPaid, lang)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-between border-t border-neutral-800/80 pt-3">
              <button
                type="button"
                onClick={() => setLightboxRecord(null)}
                className="rounded-lg border border-neutral-800 px-3 py-1.5 text-xs text-neutral-400 hover:text-white cursor-pointer"
              >
                {t.receipt.closeBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  const rec = lightboxRecord;
                  setLightboxRecord(null);
                  onOpenReceipt(rec);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>{t.table.viewReceipt}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
