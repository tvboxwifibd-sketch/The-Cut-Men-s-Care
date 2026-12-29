import React, { useState, useMemo } from 'react';
import { VisitRecord, ServicePackage, Stylist, Language, UserRole } from '../types';
import { translations, formatCurrency, formatDateDisplay, toBengaliNumber } from '../utils/translations';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';
import { 
  TrendingUp, 
  Sparkles, 
  Calendar, 
  DollarSign, 
  Users, 
  Award, 
  Clock, 
  Scissors,
  CheckCircle2,
  Target,
  Edit2,
  Check,
  Flame,
  Zap,
  Info,
  UserPlus,
  UserCheck,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Layers,
  Shield
} from 'lucide-react';

interface DashboardViewProps {
  records: VisitRecord[];
  packages: ServicePackage[];
  stylists: Stylist[];
  lang: Language;
  onQuickNewEntry?: () => void;
  userRole?: UserRole;
}

type TimeframeOption = 'all' | 'last30' | 'last7';

// Palette for charts
const PACKAGE_COLORS: Record<string, string> = {
  'pkg-a': '#f59e0b', // Amber/Gold
  'pkg-b': '#10b981', // Emerald
  'pkg-c': '#ec4899', // Pink / Groom special
  'pkg-custom': '#6366f1', // Indigo
};
const FALLBACK_COLORS = ['#3b82f6', '#8b5cf6', '#14b8a6', '#f97316'];

const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];

// Salon Operating Hours: 10:00 AM to 10:00 PM (12 hourly slots)
const OPERATING_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const HEATMAP_DAYS = [
  { dayIndex: 5, labelBn: 'শুক্রবার', shortBn: 'শুক্র', labelEn: 'Friday', shortEn: 'Fri' },
  { dayIndex: 6, labelBn: 'শনিবার', shortBn: 'শনি', labelEn: 'Saturday', shortEn: 'Sat' },
  { dayIndex: 0, labelBn: 'রবিবার', shortBn: 'রবি', labelEn: 'Sunday', shortEn: 'Sun' },
  { dayIndex: 1, labelBn: 'সোমবার', shortBn: 'সোম', labelEn: 'Monday', shortEn: 'Mon' },
  { dayIndex: 2, labelBn: 'মঙ্গলবার', shortBn: 'মঙ্গল', labelEn: 'Tuesday', shortEn: 'Tue' },
  { dayIndex: 3, labelBn: 'বুধবার', shortBn: 'বুধ', labelEn: 'Wednesday', shortEn: 'Wed' },
  { dayIndex: 4, labelBn: 'বৃহস্পতিবার', shortBn: 'বৃহঃ', labelEn: 'Thursday', shortEn: 'Thu' },
];

export interface HeatmapSlotInfo {
  dayIndex: number;
  dayLabel: string;
  hour: number;
  timeRange: string;
  count: number;
  revenue: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  packages,
  stylists,
  lang,
  onQuickNewEntry,
  userRole = 'manager',
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const isManager = userRole === 'manager';


  const [timeframe, setTimeframe] = useState<TimeframeOption>('all');

  // --- Executive Monthly Overview States & Calculations ---
  const availableMonths = useMemo(() => {
    const monthsSet = new Set<string>();
    const currentCalendarMonth = new Date().toISOString().slice(0, 7);
    monthsSet.add(currentCalendarMonth);
    records.forEach((r) => {
      if (r.date && r.date.length >= 7) {
        monthsSet.add(r.date.slice(0, 7));
      }
    });
    return Array.from(monthsSet).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const currentCalendarMonth = new Date().toISOString().slice(0, 7);
    const hasCurrentMonth = records.some((r) => r.date.startsWith(currentCalendarMonth));
    if (hasCurrentMonth) return currentCalendarMonth;
    if (records.length > 0) {
      const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
      return sorted[0].date.slice(0, 7);
    }
    return currentCalendarMonth;
  });

  const formatMonthYear = (monthKey: string) => {
    const [yearStr, monthStr] = monthKey.split('-');
    const mIdx = parseInt(monthStr, 10) - 1;
    const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthNamesBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const monthName = isBn ? (monthNamesBn[mIdx] || monthStr) : (monthNamesEn[mIdx] || monthStr);
    const yearDisplay = isBn ? toBengaliNumber(yearStr) : yearStr;
    return `${monthName} ${yearDisplay}`;
  };

  const monthlyOverviewStats = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const currentRecords = records.filter((r) => r.date.startsWith(selectedMonth));
    const prevRecords = records.filter((r) => r.date.startsWith(prevMonthKey));

    // Revenue
    const currentRevenue = currentRecords.reduce((sum, r) => sum + r.amountPaid, 0);
    const prevRevenue = prevRecords.reduce((sum, r) => sum + r.amountPaid, 0);

    let revGrowthPct: number | null = null;
    if (prevRevenue > 0) {
      revGrowthPct = Math.round(((currentRevenue - prevRevenue) / prevRevenue) * 100);
    } else if (currentRevenue > 0 && prevRecords.length > 0) {
      revGrowthPct = 100;
    }

    // Visits
    const currentVisits = currentRecords.length;
    const prevVisits = prevRecords.length;
    let visitsGrowthPct: number | null = null;
    if (prevVisits > 0) {
      visitsGrowthPct = Math.round(((currentVisits - prevVisits) / prevVisits) * 100);
    } else if (currentVisits > 0 && prevRecords.length > 0) {
      visitsGrowthPct = 100;
    }

    // Active Clients (Unique by phone number)
    const activeClientsMap = new Map<string, VisitRecord>();
    currentRecords.forEach((r) => {
      activeClientsMap.set(r.clientPhone, r);
    });
    const activeClientsCount = activeClientsMap.size;

    // First visit for every client across the entire database
    const clientFirstVisitDate = new Map<string, string>();
    records.forEach((r) => {
      const existing = clientFirstVisitDate.get(r.clientPhone);
      if (!existing || r.date < existing) {
        clientFirstVisitDate.set(r.clientPhone, r.date);
      }
    });

    let newClientsCount = 0;
    activeClientsMap.forEach((_, phone) => {
      const firstDate = clientFirstVisitDate.get(phone);
      if (firstDate && firstDate.startsWith(selectedMonth)) {
        newClientsCount += 1;
      }
    });
    const returningClientsCount = Math.max(0, activeClientsCount - newClientsCount);
    const retentionRate = activeClientsCount > 0 ? Math.round((returningClientsCount / activeClientsCount) * 100) : 0;
    const avgSpendPerClient = activeClientsCount > 0 ? Math.round(currentRevenue / activeClientsCount) : 0;

    return {
      monthKey: selectedMonth,
      monthLabel: formatMonthYear(selectedMonth),
      prevMonthKey,
      prevMonthLabel: formatMonthYear(prevMonthKey),
      currentRevenue,
      prevRevenue,
      revGrowthPct,
      currentVisits,
      prevVisits,
      visitsGrowthPct,
      activeClientsCount,
      newClientsCount,
      returningClientsCount,
      retentionRate,
      avgSpendPerClient,
    };
  }, [records, selectedMonth, isBn]);

  // Aggregate All-Time Monthly Revenue Trend for Recharts Bar Chart
  const monthlyTrendData = useMemo(() => {
    const monthMap: Record<
      string,
      {
        monthKey: string;
        totalRevenue: number;
        totalVisits: number;
      }
    > = {};

    records.forEach((r) => {
      if (r.date && r.date.length >= 7) {
        const monthKey = r.date.slice(0, 7);
        if (!monthMap[monthKey]) {
          monthMap[monthKey] = {
            monthKey,
            totalRevenue: 0,
            totalVisits: 0,
          };
        }
        monthMap[monthKey].totalRevenue += r.amountPaid;
        monthMap[monthKey].totalVisits += 1;
      }
    });

    const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthNamesBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
    const monthNamesEnFull = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthNamesBnFull = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

    const sortedKeys = Object.keys(monthMap).sort((a, b) => a.localeCompare(b));

    return sortedKeys.map((key, idx) => {
      const item = monthMap[key];
      const [yearStr, monthStr] = key.split('-');
      const mIdx = parseInt(monthStr, 10) - 1;

      const displayMonth = isBn
        ? `${monthNamesBn[mIdx] || monthStr} '${toBengaliNumber(yearStr.slice(2))}`
        : `${monthNamesEn[mIdx] || monthStr} '${yearStr.slice(2)}`;

      const fullMonthLabel = isBn
        ? `${monthNamesBnFull[mIdx] || monthStr} ${toBengaliNumber(yearStr)}`
        : `${monthNamesEnFull[mIdx] || monthStr} ${yearStr}`;

      const avgTicket = item.totalVisits > 0 ? Math.round(item.totalRevenue / item.totalVisits) : 0;

      let momGrowth: number | null = null;
      if (idx > 0) {
        const prevRevenue = monthMap[sortedKeys[idx - 1]].totalRevenue;
        if (prevRevenue > 0) {
          momGrowth = Math.round(((item.totalRevenue - prevRevenue) / prevRevenue) * 100);
        }
      }

      return {
        monthKey: key,
        displayMonth,
        fullMonthLabel,
        totalRevenue: item.totalRevenue,
        totalVisits: item.totalVisits,
        avgTicket,
        momGrowth,
      };
    });
  }, [records, isBn]);

  const peakMonthlyRevenueItem = useMemo(() => {
    if (monthlyTrendData.length === 0) return null;
    let peak = monthlyTrendData[0];
    monthlyTrendData.forEach((item) => {
      if (item.totalRevenue > peak.totalRevenue) {
        peak = item;
      }
    });
    return peak;
  }, [monthlyTrendData]);

  // Service Popularity Chart Interaction & View States
  const [serviceMetricMode, setServiceMetricMode] = useState<'count' | 'revenue'>('count');
  const [serviceChartStyle, setServiceChartStyle] = useState<'donut' | 'pie'>('donut');
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  // Daily Revenue Target State
  const [dailyTarget, setDailyTarget] = useState<number>(() => {
    const saved = localStorage.getItem('the_cut_daily_target');
    return saved ? Number(saved) : 5000;
  });

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [targetDate, setTargetDate] = useState<string>(() => {
    // Default to today if records exist for today, else latest record date or today
    const hasToday = records.some((r) => r.date === new Date().toISOString().slice(0, 10));
    if (hasToday) return new Date().toISOString().slice(0, 10);
    if (records.length > 0) {
      const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
      return sorted[0].date;
    }
    return new Date().toISOString().slice(0, 10);
  });

  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [tempTargetInput, setTempTargetInput] = useState<number>(dailyTarget);

  const handleSaveTarget = (val: number) => {
    if (val > 0) {
      setDailyTarget(val);
      localStorage.setItem('the_cut_daily_target', String(val));
    }
    setIsEditingTarget(false);
  };

  // Target date calculations
  const targetDayRecords = useMemo(() => {
    return records.filter((r) => r.date === targetDate);
  }, [records, targetDate]);

  const targetDayRevenue = useMemo(() => {
    return targetDayRecords.reduce((sum, r) => sum + r.amountPaid, 0);
  }, [targetDayRecords]);

  const progressPercentage = useMemo(() => {
    if (dailyTarget <= 0) return 0;
    return Math.round((targetDayRevenue / dailyTarget) * 100);
  }, [targetDayRevenue, dailyTarget]);

  const isGoalAchieved = targetDayRevenue >= dailyTarget && dailyTarget > 0;
  const remainingGap = Math.max(0, dailyTarget - targetDayRevenue);
  const surplusEarned = Math.max(0, targetDayRevenue - dailyTarget);

  // Filter records based on selected timeframe
  const filteredRecords = useMemo(() => {
    if (timeframe === 'all') return records;

    const now = new Date();
    const daysToSubtract = timeframe === 'last7' ? 7 : 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - daysToSubtract);
    const cutoffStr = cutoffDate.toISOString().slice(0, 10);

    return records.filter((r) => r.date >= cutoffStr);
  }, [records, timeframe]);

  // Heatmap Slot Inspector State
  const [selectedSlot, setSelectedSlot] = useState<HeatmapSlotInfo | null>(null);

  // Helper for human-readable time range (e.g. 10:00 AM - 11:00 AM)
  const formatSlotTimeRange = (hour: number) => {
    const startPeriod = hour >= 12 ? 'PM' : 'AM';
    const startH = hour > 12 ? hour - 12 : hour;
    const endHRaw = hour + 1;
    const endPeriod = endHRaw >= 12 ? 'PM' : 'AM';
    const endH = endHRaw > 12 ? endHRaw - 12 : endHRaw;
    
    if (isBn) {
      return `${toBengaliNumber(startH)}:০০ ${startPeriod} – ${toBengaliNumber(endH)}:০০ ${endPeriod}`;
    }
    return `${startH}:00 ${startPeriod} – ${endH}:00 ${endPeriod}`;
  };

  // 2D Heatmap Matrix: [dayIndex-hour] -> HeatmapSlotInfo
  const heatmapMatrix = useMemo(() => {
    const grid: Record<string, HeatmapSlotInfo> = {};

    HEATMAP_DAYS.forEach((d) => {
      OPERATING_HOURS.forEach((h) => {
        const key = `${d.dayIndex}-${h}`;
        grid[key] = {
          dayIndex: d.dayIndex,
          dayLabel: isBn ? d.labelBn : d.labelEn,
          hour: h,
          timeRange: formatSlotTimeRange(h),
          count: 0,
          revenue: 0,
        };
      });
    });

    // Populate from filteredRecords
    filteredRecords.forEach((r) => {
      const dateObj = new Date(r.date);
      const dayIdx = dateObj.getDay();
      
      let hour = 14;
      if (r.time && r.time.includes(':')) {
        const parsed = parseInt(r.time.split(':')[0], 10);
        if (!isNaN(parsed)) hour = parsed;
      }
      if (hour < 10) hour = 10;
      if (hour > 21) hour = 21;

      const key = `${dayIdx}-${hour}`;
      if (grid[key]) {
        grid[key].count += 1;
        grid[key].revenue += r.amountPaid;
      }
    });

    return grid;
  }, [filteredRecords, isBn]);

  // Find Peak Slot in the Matrix
  const peakSlot = useMemo(() => {
    let best: HeatmapSlotInfo | null = null;
    Object.values(heatmapMatrix).forEach((slot) => {
      if (!best || slot.count > best.count) {
        best = slot;
      }
    });
    return best;
  }, [heatmapMatrix]);

  // 1. KPI Calculations
  const kpis = useMemo(() => {
    const totalRev = filteredRecords.reduce((sum, r) => sum + r.amountPaid, 0);
    const totalVisits = filteredRecords.length;
    const avgTicket = totalVisits > 0 ? Math.round(totalRev / totalVisits) : 0;

    // Service counts
    const packageCounts: Record<string, { count: number; nameBn: string; nameEn: string; revenue: number }> = {};
    filteredRecords.forEach((r) => {
      if (!packageCounts[r.packageId]) {
        packageCounts[r.packageId] = {
          count: 0,
          nameBn: r.packageNameBn,
          nameEn: r.packageNameEn,
          revenue: 0,
        };
      }
      packageCounts[r.packageId].count += 1;
      packageCounts[r.packageId].revenue += r.amountPaid;
    });

    let topPkg = { name: isBn ? 'কোনো ডাটা নেই' : 'No data', count: 0, share: 0 };
    Object.entries(packageCounts).forEach(([_, data]) => {
      if (data.count > topPkg.count) {
        topPkg = {
          name: isBn ? data.nameBn : data.nameEn,
          count: data.count,
          share: totalVisits > 0 ? Math.round((data.count / totalVisits) * 100) : 0,
        };
      }
    });

    // Day of week counts
    const dayCounts = [0, 0, 0, 0, 0, 0, 0];
    filteredRecords.forEach((r) => {
      const dayIdx = new Date(r.date).getDay();
      if (!isNaN(dayIdx)) {
        dayCounts[dayIdx] += 1;
      }
    });

    let peakDayIdx = 5; // default Friday
    let maxDayCount = -1;
    dayCounts.forEach((count, idx) => {
      if (count > maxDayCount) {
        maxDayCount = count;
        peakDayIdx = idx;
      }
    });

    const peakDayName = isBn ? DAY_NAMES_BN[peakDayIdx] : DAY_NAMES_EN[peakDayIdx];

    return {
      totalRevenue: totalRev,
      totalVisits,
      avgTicket,
      topPackage: topPkg,
      peakDay: peakDayName,
      peakDayCount: maxDayCount > 0 ? maxDayCount : totalVisits,
    };
  }, [filteredRecords, isBn]);

  // 2. Timeline / Monthly Revenue Trend Data
  const revenueTrendData = useMemo(() => {
    if (filteredRecords.length === 0) return [];

    // Group by date or month depending on timeframe
    if (timeframe === 'last7' || timeframe === 'last30') {
      const dateMap: Record<string, { date: string; displayDate: string; revenue: number; visits: number }> = {};
      filteredRecords.forEach((r) => {
        if (!dateMap[r.date]) {
          const parts = r.date.split('-');
          const shortDate = `${parts[2]}/${parts[1]}`;
          dateMap[r.date] = {
            date: r.date,
            displayDate: isBn ? toBengaliNumber(shortDate) : shortDate,
            revenue: 0,
            visits: 0,
          };
        }
        dateMap[r.date].revenue += r.amountPaid;
        dateMap[r.date].visits += 1;
      });

      return Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));
    }

    // Default "All Time" - Group by Month
    const monthMap: Record<string, { date: string; displayDate: string; revenue: number; visits: number }> = {};
    filteredRecords.forEach((r) => {
      const monthKey = r.date.slice(0, 7); // YYYY-MM
      if (!monthMap[monthKey]) {
        const [year, month] = monthKey.split('-');
        const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthNamesBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
        const mIdx = parseInt(month, 10) - 1;
        const displayLabel = isBn
          ? `${monthNamesBn[mIdx] || month} '${toBengaliNumber(year.slice(2))}`
          : `${monthNamesEn[mIdx] || month} '${year.slice(2)}`;

        monthMap[monthKey] = {
          date: monthKey,
          displayDate: displayLabel,
          revenue: 0,
          visits: 0,
        };
      }
      monthMap[monthKey].revenue += r.amountPaid;
      monthMap[monthKey].visits += 1;
    });

    return Object.values(monthMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredRecords, timeframe, isBn]);

  // 3. Service Popularity Donut / Pie Data
  const servicePopularity = useMemo(() => {
    const pkgMap: Record<string, { id: string; name: string; count: number; revenue: number; color: string }> = {};
    let totalVisits = 0;
    let totalRevenue = 0;

    filteredRecords.forEach((r) => {
      const pkgId = r.packageId;
      if (!pkgMap[pkgId]) {
        const name = isBn ? r.packageNameBn : r.packageNameEn;
        const color = PACKAGE_COLORS[pkgId] || FALLBACK_COLORS[Object.keys(pkgMap).length % FALLBACK_COLORS.length];
        pkgMap[pkgId] = {
          id: pkgId,
          name,
          count: 0,
          revenue: 0,
          color,
        };
      }
      pkgMap[pkgId].count += 1;
      pkgMap[pkgId].revenue += r.amountPaid;
      totalVisits += 1;
      totalRevenue += r.amountPaid;
    });

    const items = Object.values(pkgMap).map((item) => ({
      ...item,
      countShare: totalVisits > 0 ? Math.round((item.count / totalVisits) * 100) : 0,
      revenueShare: totalRevenue > 0 ? Math.round((item.revenue / totalRevenue) * 100) : 0,
    })).sort((a, b) => (serviceMetricMode === 'revenue' ? b.revenue - a.revenue : b.count - a.count));

    return {
      items,
      totalVisits,
      totalRevenue,
    };
  }, [filteredRecords, isBn, serviceMetricMode]);

  const servicePopularityData = servicePopularity.items;

  // 4. Day of Week Footfall Data
  const dayOfWeekData = useMemo(() => {
    const days = [
      { day: isBn ? 'রবি' : 'Sun', visits: 0, revenue: 0 },
      { day: isBn ? 'সোম' : 'Mon', visits: 0, revenue: 0 },
      { day: isBn ? 'মঙ্গল' : 'Tue', visits: 0, revenue: 0 },
      { day: isBn ? 'বুধ' : 'Wed', visits: 0, revenue: 0 },
      { day: isBn ? 'বৃহস্পতি' : 'Thu', visits: 0, revenue: 0 },
      { day: isBn ? 'শুক্র' : 'Fri', visits: 0, revenue: 0 },
      { day: isBn ? 'শনি' : 'Sat', visits: 0, revenue: 0 },
    ];

    filteredRecords.forEach((r) => {
      const dayIdx = new Date(r.date).getDay();
      if (!isNaN(dayIdx) && days[dayIdx]) {
        days[dayIdx].visits += 1;
        days[dayIdx].revenue += r.amountPaid;
      }
    });

    return days;
  }, [filteredRecords, isBn]);

  // 5. New vs. Returning Clients Monthly Retention Data
  const { monthlyRetentionData, retentionKPIs } = useMemo(() => {
    // Determine the first visit date for every client across the entire database
    const clientFirstVisitDate = new Map<string, string>();
    const sortedAll = [...records].sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
    sortedAll.forEach((r) => {
      if (!clientFirstVisitDate.has(r.clientPhone)) {
        clientFirstVisitDate.set(r.clientPhone, r.date);
      }
    });

    const monthMap: Record<string, {
      monthKey: string;
      displayMonth: string;
      newClients: number;
      returningClients: number;
      newRevenue: number;
      returningRevenue: number;
      totalVisits: number;
    }> = {};

    let totalNewInPeriod = 0;
    let totalReturningInPeriod = 0;
    let totalReturningRevenue = 0;
    let totalPeriodRevenue = 0;

    filteredRecords.forEach((r) => {
      const monthKey = r.date.slice(0, 7); // YYYY-MM
      if (!monthMap[monthKey]) {
        const [year, month] = monthKey.split('-');
        const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthNamesBn = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
        const mIdx = parseInt(month, 10) - 1;
        const displayLabel = isBn
          ? `${monthNamesBn[mIdx] || month} '${toBengaliNumber(year.slice(2))}`
          : `${monthNamesEn[mIdx] || month} '${year.slice(2)}`;

        monthMap[monthKey] = {
          monthKey,
          displayMonth: displayLabel,
          newClients: 0,
          returningClients: 0,
          newRevenue: 0,
          returningRevenue: 0,
          totalVisits: 0,
        };
      }

      const isFirstVisit = r.date === clientFirstVisitDate.get(r.clientPhone);
      monthMap[monthKey].totalVisits += 1;
      totalPeriodRevenue += r.amountPaid;

      if (isFirstVisit) {
        monthMap[monthKey].newClients += 1;
        monthMap[monthKey].newRevenue += r.amountPaid;
        totalNewInPeriod += 1;
      } else {
        monthMap[monthKey].returningClients += 1;
        monthMap[monthKey].returningRevenue += r.amountPaid;
        totalReturningInPeriod += 1;
        totalReturningRevenue += r.amountPaid;
      }
    });

    const data = Object.values(monthMap).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
    const totalVisitsCount = totalNewInPeriod + totalReturningInPeriod;
    const retentionRate = totalVisitsCount > 0 ? Math.round((totalReturningInPeriod / totalVisitsCount) * 100) : 0;
    const repeatRevenueShare = totalPeriodRevenue > 0 ? Math.round((totalReturningRevenue / totalPeriodRevenue) * 100) : 0;

    return {
      monthlyRetentionData: data,
      retentionKPIs: {
        totalNew: totalNewInPeriod,
        totalReturning: totalReturningInPeriod,
        retentionRate,
        repeatRevenueShare,
      },
    };
  }, [records, filteredRecords, isBn]);

  // Retention Stacked Bar Tooltip
  const RetentionTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = data.newClients + data.returningClients;
      const newPct = total > 0 ? Math.round((data.newClients / total) * 100) : 0;
      const retPct = total > 0 ? Math.round((data.returningClients / total) * 100) : 0;

      return (
        <div className="rounded-xl border border-neutral-800 bg-neutral-950/95 p-3.5 shadow-2xl backdrop-blur-md text-xs space-y-2 min-w-[210px]">
          <p className="font-semibold text-neutral-100 border-b border-neutral-800 pb-1.5 flex items-center justify-between">
            <span>{data.displayMonth || label}</span>
            <span className="font-mono text-neutral-400 font-normal">
              {isBn ? toBengaliNumber(total) : total} {t.dashboard.retention.totalFootfall}
            </span>
          </p>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t.dashboard.retention.newClients}:
              </span>
              <span className="font-mono text-neutral-100 font-bold">
                {isBn ? toBengaliNumber(data.newClients) : data.newClients} ({newPct}%)
              </span>
            </div>
            <p className="text-[11px] font-mono text-neutral-400 pl-3.5">
              {formatCurrency(data.newRevenue, lang)}
            </p>

            <div className="flex items-center justify-between pt-1 border-t border-neutral-800/60">
              <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {t.dashboard.retention.returningClients}:
              </span>
              <span className="font-mono text-neutral-100 font-bold">
                {isBn ? toBengaliNumber(data.returningClients) : data.returningClients} ({retPct}%)
              </span>
            </div>
            <p className="text-[11px] font-mono text-neutral-400 pl-3.5">
              {formatCurrency(data.returningRevenue, lang)}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  // Recharts Monthly Revenue Trend Custom Tooltip
  const MonthlyTrendTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload;
    if (!data) return null;

    return (
      <div className="rounded-xl border border-neutral-700/80 bg-neutral-900/95 p-3.5 shadow-2xl backdrop-blur-md min-w-[210px] text-xs space-y-2">
        <div className="flex items-center justify-between pb-1.5 border-b border-neutral-800">
          <span className="font-display font-bold text-neutral-100 text-sm">
            {data.fullMonthLabel}
          </span>
          {data.monthKey === selectedMonth && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {t.dashboard.monthlyOverview.selectedMonthBadge}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-neutral-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {t.dashboard.monthlyOverview.barTooltipRevenue}:
            </span>
            <span className="font-mono font-bold text-amber-400 tabular-nums text-sm">
              {formatCurrency(data.totalRevenue, lang)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-neutral-400 flex items-center gap-1.5">
              <Scissors className="h-3 w-3 text-emerald-400" />
              {t.dashboard.monthlyOverview.barTooltipVisits}:
            </span>
            <span className="font-mono font-semibold text-neutral-200 tabular-nums">
              {isBn ? toBengaliNumber(data.totalVisits) : data.totalVisits} {isBn ? 'বার' : 'visits'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-neutral-400 flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-sky-400" />
              {t.dashboard.monthlyOverview.barTooltipAvgTicket}:
            </span>
            <span className="font-mono font-semibold text-neutral-200 tabular-nums">
              {formatCurrency(data.avgTicket, lang)}
            </span>
          </div>

          {data.momGrowth !== null && (
            <div className="flex items-center justify-between pt-1 border-t border-neutral-800/80 text-[11px]">
              <span className="text-neutral-400">
                {t.dashboard.monthlyOverview.barTooltipMom}:
              </span>
              <span className={`font-mono font-bold flex items-center gap-0.5 ${
                data.momGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {data.momGrowth >= 0 ? '+' : ''}{isBn ? toBengaliNumber(data.momGrowth) : data.momGrowth}%
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-1.5 border-t border-neutral-800/60 text-[10px] text-neutral-500 text-center font-mono">
          {t.dashboard.monthlyOverview.clickToInspect}
        </div>
      </div>
    );
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-xl border border-neutral-800 bg-neutral-950/95 p-3 shadow-xl backdrop-blur-md text-xs space-y-1">
          <p className="font-semibold text-neutral-200 border-b border-neutral-800 pb-1">
            {data.displayDate || data.name || label}
          </p>
          {data.revenue !== undefined && (
            <p className="font-mono text-amber-400 font-bold">
              {t.dashboard.charts.revenue}: {formatCurrency(data.revenue, lang)}
            </p>
          )}
          {data.visits !== undefined && (
            <p className="text-neutral-400">
              {t.dashboard.charts.visits}: <strong className="font-mono text-neutral-200">{isBn ? toBengaliNumber(data.visits) : data.visits}</strong> {t.dashboard.charts.clients}
            </p>
          )}
          {data.count !== undefined && (
            <p className="text-neutral-400">
              {t.dashboard.charts.visits}: <strong className="font-mono text-neutral-200">{isBn ? toBengaliNumber(data.count) : data.count}</strong>
            </p>
          )}
          {(data.countShare !== undefined || data.revenueShare !== undefined) && (
            <p className="text-[11px] font-mono text-emerald-400 pt-0.5 border-t border-neutral-800/60">
              {t.dashboard.charts.share}: <strong className="font-bold">{serviceMetricMode === 'count' ? data.countShare : data.revenueShare}%</strong>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 py-4 sm:py-6">
      
      {/* Dashboard Top Header & Timeframe Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <TrendingUp className="h-4 w-4" />
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-100">
              {t.dashboard.title}
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-neutral-400">
            {t.dashboard.subtitle}
          </p>
        </div>

        {/* Timeframe Segmented Control */}
        <div className="flex items-center gap-1 rounded-xl border border-neutral-800 bg-neutral-900/90 p-1 self-start sm:self-auto text-xs">
          <button
            type="button"
            onClick={() => setTimeframe('all')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              timeframe === 'all'
                ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.dashboard.timeframe.all}
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('last30')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              timeframe === 'last30'
                ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.dashboard.timeframe.last30}
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('last7')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              timeframe === 'last7'
                ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.dashboard.timeframe.last7}
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 1. Executive Monthly Business Overview Summary Cards (NEW) */}
      {/* ============================================================ */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CalendarDays className="h-3.5 w-3.5" />
            </span>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-neutral-200">
                {t.dashboard.monthlyOverview.title}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {t.dashboard.monthlyOverview.subtitle}
              </p>
            </div>
          </div>

          {/* Month Selector Dropdown */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="dashboard-month-select" className="text-xs text-neutral-400 whitespace-nowrap">
              {t.dashboard.monthlyOverview.selectMonth}
            </label>
            <select
              id="dashboard-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-neutral-800 bg-neutral-900/90 px-3 py-1.5 text-xs font-mono font-medium text-amber-400 focus:border-amber-500 focus:outline-none cursor-pointer"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m} className="bg-neutral-900 text-neutral-200">
                  {formatMonthYear(m)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3 Executive Marquee KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Total Monthly Revenue */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-5 backdrop-blur-sm relative overflow-hidden transition-all hover:border-amber-500/40 group flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 shadow-sm">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-300">
                      {t.dashboard.monthlyOverview.monthlyRevenue}
                    </h3>
                    <p className="text-[11px] text-neutral-500 font-mono">
                      {monthlyOverviewStats.monthLabel}
                    </p>
                  </div>
                </div>

                {/* MoM Growth Badge */}
                {monthlyOverviewStats.revGrowthPct !== null ? (
                  monthlyOverviewStats.revGrowthPct > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 text-xs font-mono font-bold text-emerald-400 shadow-xs">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      +{isBn ? toBengaliNumber(monthlyOverviewStats.revGrowthPct) : monthlyOverviewStats.revGrowthPct}%
                    </span>
                  ) : monthlyOverviewStats.revGrowthPct < 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-1 text-xs font-mono font-bold text-rose-400 shadow-xs">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      {isBn ? toBengaliNumber(monthlyOverviewStats.revGrowthPct) : monthlyOverviewStats.revGrowthPct}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-lg bg-neutral-800 px-2 py-1 text-xs font-mono text-neutral-400">
                      0%
                    </span>
                  )
                ) : (
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {t.dashboard.monthlyOverview.noPrevData}
                  </span>
                )}
              </div>

              {/* Primary Value */}
              <div>
                <span className="font-mono text-2xl sm:text-3xl lg:text-4xl font-bold text-amber-400 tabular-nums tracking-tight">
                  {formatCurrency(monthlyOverviewStats.currentRevenue, lang)}
                </span>
              </div>
            </div>

            {/* Context Footer */}
            <div className="pt-3 mt-3 border-t border-neutral-800/80 flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">
                {monthlyOverviewStats.prevRevenue > 0
                  ? `${isBn ? 'পূর্বের মাস' : 'Last Month'}: ${formatCurrency(monthlyOverviewStats.prevRevenue, lang)}`
                  : t.dashboard.monthlyOverview.noPrevData}
              </span>
              <span className="text-amber-400/90 font-mono font-medium">
                {t.dashboard.monthlyOverview.avgSpendPerClient.replace(
                  '{amt}',
                  formatCurrency(monthlyOverviewStats.avgSpendPerClient, lang)
                )}
              </span>
            </div>
          </div>

          {/* Card 2: Total Monthly Visits */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-5 backdrop-blur-sm relative overflow-hidden transition-all hover:border-emerald-500/40 group flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 shadow-sm">
                    <Scissors className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-300">
                      {t.dashboard.monthlyOverview.monthlyVisits}
                    </h3>
                    <p className="text-[11px] text-neutral-500 font-mono">
                      {monthlyOverviewStats.monthLabel}
                    </p>
                  </div>
                </div>

                {/* MoM Visits Growth Badge */}
                {monthlyOverviewStats.visitsGrowthPct !== null ? (
                  monthlyOverviewStats.visitsGrowthPct > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 text-xs font-mono font-bold text-emerald-400 shadow-xs">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      +{isBn ? toBengaliNumber(monthlyOverviewStats.visitsGrowthPct) : monthlyOverviewStats.visitsGrowthPct}%
                    </span>
                  ) : monthlyOverviewStats.visitsGrowthPct < 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 border border-rose-500/30 px-2 py-1 text-xs font-mono font-bold text-rose-400 shadow-xs">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      {isBn ? toBengaliNumber(monthlyOverviewStats.visitsGrowthPct) : monthlyOverviewStats.visitsGrowthPct}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-lg bg-neutral-800 px-2 py-1 text-xs font-mono text-neutral-400">
                      0%
                    </span>
                  )
                ) : (
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {t.dashboard.monthlyOverview.noPrevData}
                  </span>
                )}
              </div>

              {/* Primary Value */}
              <div>
                <span className="font-mono text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-100 tabular-nums tracking-tight">
                  {isBn ? toBengaliNumber(monthlyOverviewStats.currentVisits) : monthlyOverviewStats.currentVisits}
                </span>
                <span className="ml-2 text-xs text-neutral-400 font-normal">
                  {t.dashboard.charts.visits}
                </span>
              </div>
            </div>

            {/* Context Footer */}
            <div className="pt-3 mt-3 border-t border-neutral-800/80 flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">
                {monthlyOverviewStats.prevVisits > 0
                  ? `${isBn ? 'পূর্বের মাস' : 'Last Month'}: ${isBn ? toBengaliNumber(monthlyOverviewStats.prevVisits) : monthlyOverviewStats.prevVisits} ${t.dashboard.charts.visits}`
                  : t.dashboard.monthlyOverview.noPrevData}
              </span>
              <span className="text-emerald-400/90 font-mono font-medium">
                {isBn
                  ? `মোট গ্রাহক সেবা: ${toBengaliNumber(monthlyOverviewStats.currentVisits)} বার`
                  : `Total serviced: ${monthlyOverviewStats.currentVisits} appointments`}
              </span>
            </div>
          </div>

          {/* Card 3: Active Unique Clients */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-5 backdrop-blur-sm relative overflow-hidden transition-all hover:border-purple-500/40 group flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 border border-purple-500/25 text-purple-400 shadow-sm">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-300">
                      {t.dashboard.monthlyOverview.activeClients}
                    </h3>
                    <p className="text-[11px] text-neutral-500 font-mono">
                      {monthlyOverviewStats.monthLabel}
                    </p>
                  </div>
                </div>

                {/* Retention Share Badge */}
                <span className="inline-flex items-center gap-1 rounded-lg bg-purple-500/15 border border-purple-500/30 px-2 py-1 text-xs font-mono font-bold text-purple-300 shadow-xs">
                  {isBn ? toBengaliNumber(monthlyOverviewStats.retentionRate) : monthlyOverviewStats.retentionRate}% {isBn ? 'লয়াল' : 'Loyal'}
                </span>
              </div>

              {/* Primary Value */}
              <div>
                <span className="font-mono text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-100 tabular-nums tracking-tight">
                  {isBn ? toBengaliNumber(monthlyOverviewStats.activeClientsCount) : monthlyOverviewStats.activeClientsCount}
                </span>
                <span className="ml-2 text-xs text-neutral-400 font-normal">
                  {t.dashboard.charts.clients}
                </span>
              </div>
            </div>

            {/* Demographics Split Footer */}
            <div className="pt-3 mt-3 border-t border-neutral-800/80 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5 text-neutral-300">
                <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                <span>
                  {isBn
                    ? `${toBengaliNumber(monthlyOverviewStats.returningClientsCount)} নিয়মিত`
                    : `${monthlyOverviewStats.returningClientsCount} Returning`}
                </span>
                <span className="text-neutral-600">·</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span>
                  {isBn
                    ? `${toBengaliNumber(monthlyOverviewStats.newClientsCount)} নতুন`
                    : `${monthlyOverviewStats.newClientsCount} New`}
                </span>
              </div>

              <span className="text-purple-400 font-mono font-medium">
                {t.dashboard.monthlyOverview.retentionShare.replace(
                  '{pct}',
                  String(isBn ? toBengaliNumber(monthlyOverviewStats.retentionRate) : monthlyOverviewStats.retentionRate)
                )}
              </span>
            </div>
          </div>

        </div>

        {/* ============================================================ */}
        {/* Monthly Revenue Trend Bar Chart (Recharts) */}
        {/* ============================================================ */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-6 backdrop-blur-sm relative overflow-hidden transition-all hover:border-amber-500/30">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 pb-3 border-b border-neutral-800/80">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 shadow-sm shrink-0">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-neutral-100 flex items-center gap-2">
                  <span>{t.dashboard.monthlyOverview.trendTitle}</span>
                </h3>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  {t.dashboard.monthlyOverview.trendSubtitle}
                </p>
              </div>
            </div>

            {/* Peak Month & Summary Statistics */}
            {peakMonthlyRevenueItem && (
              <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-mono">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-950/80">
                  <span className="text-neutral-400">{isBn ? 'সর্বোচ্চ আয়:' : 'Peak Revenue:'}</span>
                  <span className="font-bold text-amber-400">{peakMonthlyRevenueItem.displayMonth}</span>
                  <span className="text-neutral-500">·</span>
                  <span className="text-neutral-200">{formatCurrency(peakMonthlyRevenueItem.totalRevenue, lang)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Recharts Bar Chart Viewport */}
          <div className="h-64 sm:h-72 w-full pt-1">
            {monthlyTrendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-neutral-500">
                {t.table.noRecords}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyTrendData}
                  margin={{ top: 15, right: 10, left: -15, bottom: 5 }}
                >
                  <defs>
                    {/* Gold Bar Gradient (Standard) */}
                    <linearGradient id="goldBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#b45309" stopOpacity={0.7} />
                    </linearGradient>
                    {/* Gold Bar Gradient (Selected / Active) */}
                    <linearGradient id="goldBarGradActive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fef08a" stopOpacity={1} />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.95} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  
                  <XAxis 
                    dataKey="displayMonth" 
                    stroke="#737373" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={{ stroke: '#262626' }}
                  />
                  
                  <YAxis 
                    stroke="#737373" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `৳${isBn ? toBengaliNumber(val) : val}`}
                  />
                  
                  <Tooltip 
                    content={<MonthlyTrendTooltip />} 
                    cursor={{ fill: 'rgba(245, 158, 11, 0.05)', radius: 6 }}
                  />
                  
                  <Bar
                    dataKey="totalRevenue"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={52}
                    className="cursor-pointer"
                    onClick={(entry: any) => {
                      const key = entry?.monthKey || entry?.payload?.monthKey;
                      if (key) {
                        setSelectedMonth(key);
                      }
                    }}
                  >
                    {monthlyTrendData.map((entry) => {
                      const isSelected = entry.monthKey === selectedMonth;
                      return (
                        <Cell
                          key={`bar-month-${entry.monthKey}`}
                          fill={isSelected ? 'url(#goldBarGradActive)' : 'url(#goldBarGrad)'}
                          stroke={isSelected ? '#f59e0b' : 'transparent'}
                          strokeWidth={isSelected ? 2 : 0}
                          className="transition-all duration-200"
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Interactive footer note and navigation prompt */}
          <div className="mt-3 pt-3 border-t border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-neutral-400">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>{t.dashboard.monthlyOverview.clickToInspect}</span>
            </span>
            <div className="flex items-center gap-3 font-mono">
              <span className="text-neutral-500">
                {isBn ? 'মোট ট্র্যাকিং:' : 'Tracked Months:'}{' '}
                <strong className="text-neutral-200">
                  {isBn ? toBengaliNumber(monthlyTrendData.length) : monthlyTrendData.length}
                </strong>
              </span>
              <span className="text-neutral-600">·</span>
              <span className="text-amber-400 font-semibold">
                {selectedMonth} ({isBn ? 'সক্রিয়' : 'Active'})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Revenue Target & Goal Progress Bar Card */}
      <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-all ${
        isGoalAchieved
          ? 'border-amber-500/60 bg-gradient-to-br from-neutral-900/95 via-neutral-900/90 to-amber-950/40 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/40'
          : 'border-neutral-800 bg-neutral-900/70'
      }`}>
        {/* Top Header of Goal Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/80 pb-3.5 mb-4">
          <div className="flex items-center gap-2.5">
            <span className={`flex h-8 w-8 items-center justify-center rounded-xl border text-sm ${
              isGoalAchieved 
                ? 'border-amber-500/60 bg-amber-500/20 text-amber-300' 
                : 'border-neutral-800 bg-neutral-950 text-amber-400'
            }`}>
              <Target className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold text-neutral-100">
                  {t.dashboard.target.title}
                </h3>
                {isGoalAchieved && (
                  <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-neutral-950 shadow-sm animate-pulse">
                    <Sparkles className="h-3 w-3" />
                    <span>100%+ {isBn ? 'অর্জিত!' : 'Achieved!'}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                {t.dashboard.target.selectDate}: <strong className="font-mono text-neutral-200">{formatDateDisplay(targetDate, lang)}</strong>
                {targetDate === todayStr && (
                  <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/30">
                    {t.dashboard.target.today}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Date Picker & Edit Goal Button */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Today Button */}
            {targetDate !== todayStr && (
              <button
                type="button"
                onClick={() => setTargetDate(todayStr)}
                className="rounded-lg border border-neutral-800 bg-neutral-950 px-2.5 py-1.5 text-xs text-amber-400 hover:border-amber-500/40 transition-colors"
              >
                {t.dashboard.target.today}
              </button>
            )}

            {/* Date Input */}
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-2.5 py-1.5 text-xs font-mono text-neutral-200 focus:border-amber-500 focus:outline-none"
            />

            {/* Toggle Edit Target Modal/Row */}
            <button
              type="button"
              onClick={() => {
                setTempTargetInput(dailyTarget);
                setIsEditingTarget(!isEditingTarget);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-amber-500/40 hover:text-amber-400 transition-colors"
            >
              <Edit2 className="h-3 w-3" />
              <span>{isEditingTarget ? t.dashboard.target.cancel : t.dashboard.target.editTarget}</span>
            </button>
          </div>
        </div>

        {/* Inline Target Settings Form (when editing) */}
        {isEditingTarget && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-neutral-950/90 p-4 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <span className="text-xs font-medium text-neutral-300">
                {t.dashboard.target.targetLabel} ({isBn ? 'টাকা' : 'BDT'}):
              </span>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-2.5 top-2 font-display font-bold text-amber-400">৳</span>
                  <input
                    type="number"
                    min="500"
                    step="500"
                    value={tempTargetInput}
                    onChange={(e) => setTempTargetInput(Number(e.target.value))}
                    className="w-32 rounded-lg border border-amber-500 bg-neutral-900 pl-7 pr-2.5 py-1.5 text-sm font-mono font-bold text-amber-300 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSaveTarget(tempTargetInput)}
                  className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-neutral-950 hover:bg-amber-400 shadow-sm transition-all"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{t.dashboard.target.saveTarget}</span>
                </button>
              </div>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-800 text-xs">
              <span className="text-neutral-500">{t.dashboard.target.quickPresets}</span>
              {[3000, 5000, 8000, 10000, 15000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTempTargetInput(preset);
                    handleSaveTarget(preset);
                  }}
                  className={`rounded-md border px-2.5 py-1 font-mono transition-colors ${
                    dailyTarget === preset
                      ? 'border-amber-500 bg-amber-500/20 text-amber-300 font-bold'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  {formatCurrency(preset, lang)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Progress Metrics Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-2.5">
          <div>
            <span className="text-xs text-neutral-400 block mb-0.5">
              {t.dashboard.target.earnedLabel} / {t.dashboard.target.targetLabel}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
                {formatCurrency(targetDayRevenue, lang)}
              </span>
              <span className="font-mono text-base text-neutral-500 tabular-nums">
                / {formatCurrency(dailyTarget, lang)}
              </span>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
            <span className="text-xs text-neutral-400 sm:mb-0.5">
              {t.dashboard.target.progress}
            </span>
            <div className="flex items-center gap-2">
              <span className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${
                isGoalAchieved ? 'text-amber-300 drop-shadow-sm' : 'text-neutral-100'
              }`}>
                {isBn ? toBengaliNumber(progressPercentage) : progressPercentage}%
              </span>
            </div>
          </div>
        </div>

        {/* The Progress Bar Container */}
        <div className="relative h-4 w-full rounded-full bg-neutral-950 p-0.5 border border-neutral-800/80 overflow-hidden shadow-inner mb-3">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out relative ${
              isGoalAchieved
                ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 shadow-md shadow-amber-500/40'
                : 'bg-gradient-to-r from-amber-600 to-amber-500'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progressPercentage))}%` }}
          >
            {/* Subtle light shimmer animation */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[pulse_2s_infinite]" />
          </div>
        </div>

        {/* Status & Encouragement Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs">
          {isGoalAchieved ? (
            <div className="flex items-center gap-2 text-amber-300 font-medium">
              <Award className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                {t.dashboard.target.surplusMsg.replace('{surplus}', formatCurrency(surplusEarned, lang))}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-neutral-300">
              <Clock className="h-4 w-4 text-amber-500 shrink-0" />
              <span>
                {t.dashboard.target.needMoreMsg.replace('{gap}', formatCurrency(remainingGap, lang))}
              </span>
            </div>
          )}

          <div className="text-neutral-500 text-[11px] self-end sm:self-auto font-mono">
            {targetDayRecords.length} {t.dashboard.charts.visits}
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* KPI 1: Period Revenue */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.dashboard.kpi.filteredRevenue}</span>
            <DollarSign className="h-4 w-4 text-amber-500/80" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
              {formatCurrency(kpis.totalRevenue, lang)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">
            {isBn ? `${toBengaliNumber(kpis.totalVisits)} টি সেবায় মোট সংগ্রহ` : `Across ${kpis.totalVisits} completed services`}
          </p>
        </div>

        {/* KPI 2: Average Ticket Size */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.dashboard.kpi.avgTicket}</span>
            <TrendingUp className="h-4 w-4 text-emerald-500/80" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-neutral-100 tabular-nums">
              {formatCurrency(kpis.avgTicket, lang)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">
            {isBn ? 'গ্রাহক প্রতি গড় খরচ' : 'Average spend per client visit'}
          </p>
        </div>

        {/* KPI 3: Top Package */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.dashboard.kpi.topPackage}</span>
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <div className="font-display text-lg sm:text-xl font-bold text-neutral-100 truncate">
            {kpis.topPackage.name}
          </div>
          <p className="mt-1 text-[11px] text-amber-400/90 font-medium">
            {isBn ? `${toBengaliNumber(kpis.topPackage.share)}% গ্রাহকের পছন্দ` : `${kpis.topPackage.share}% of total bookings`}
          </p>
        </div>

        {/* KPI 4: Peak Rush Day */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>{t.dashboard.kpi.peakDay}</span>
            <Calendar className="h-4 w-4 text-purple-400" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-neutral-100">
            {kpis.peakDay}
          </div>
          <p className="mt-1 text-[11px] text-neutral-500">
            {isBn ? 'সর্বোচ্চ গ্রাহক ভিজিটের দিন' : 'Highest customer footfall day'}
          </p>
        </div>

      </div>

      {/* Primary Charts Split: Revenue Trajectory (Left) + Service Popularity Donut (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Monthly / Timeline Revenue Trend AreaChart */}
        <div className="lg:col-span-2 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-neutral-100 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {t.dashboard.charts.revenueTrend}
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                {t.dashboard.charts.revenueDesc}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
              {formatCurrency(kpis.totalRevenue, lang)}
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            {revenueTrendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-neutral-500">
                {t.table.noRecords}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="goldRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="#737373" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={{ stroke: '#262626' }}
                  />
                  <YAxis 
                    stroke="#737373" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `৳${val}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#goldRevenueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right 1 Col: Service Popularity Interactive Pie/Donut Chart */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="mb-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <div>
                <h2 className="font-display text-base font-bold text-neutral-100 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {t.dashboard.charts.servicePopularity}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {t.dashboard.charts.serviceDesc}
                </p>
              </div>

              {/* View & Metric Controls */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                {/* Metric toggle: Count vs Revenue */}
                <div className="flex items-center rounded-lg border border-neutral-800 bg-neutral-950 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setServiceMetricMode('count')}
                    className={`rounded-md px-2 py-1 font-medium transition-all ${
                      serviceMetricMode === 'count'
                        ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {t.dashboard.charts.byCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceMetricMode('revenue')}
                    className={`rounded-md px-2 py-1 font-medium transition-all ${
                      serviceMetricMode === 'revenue'
                        ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {t.dashboard.charts.byRevenue}
                  </button>
                </div>

                {/* Style toggle: Donut vs Pie */}
                <button
                  type="button"
                  onClick={() => setServiceChartStyle(serviceChartStyle === 'donut' ? 'pie' : 'donut')}
                  className="rounded-lg border border-neutral-800 bg-neutral-950 px-2 py-1 text-[11px] font-mono text-neutral-400 hover:text-amber-400 hover:border-amber-500/30 transition-colors"
                  title={serviceChartStyle === 'donut' ? 'Switch to Solid Pie' : 'Switch to Donut'}
                >
                  {serviceChartStyle === 'donut' ? '○ Donut' : '● Pie'}
                </button>
              </div>
            </div>

            {/* Pie / Donut Chart */}
            <div className="h-52 w-full relative">
              {servicePopularityData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-neutral-500">
                  {t.table.noRecords}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie
                      data={servicePopularityData}
                      dataKey={serviceMetricMode === 'count' ? 'count' : 'revenue'}
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={serviceChartStyle === 'donut' ? 52 : 0}
                      outerRadius={78}
                      paddingAngle={serviceChartStyle === 'donut' ? 3 : 1}
                      onMouseEnter={(_, index) => setActivePieIndex(index)}
                      onMouseLeave={() => setActivePieIndex(null)}
                    >
                      {servicePopularityData.map((entry, index) => {
                        const isHovered = activePieIndex === index;
                        return (
                          <Cell
                            key={`cell-${entry.id || index}`}
                            fill={entry.color}
                            stroke={isHovered ? '#ffffff' : '#0B0F17'}
                            strokeWidth={isHovered ? 2.5 : 1.5}
                            opacity={activePieIndex === null || isHovered ? 1 : 0.55}
                            className="transition-all duration-200 cursor-pointer"
                          />
                        );
                      })}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              )}

              {/* Center Dynamic Label (Visible in Donut view) */}
              {serviceChartStyle === 'donut' && servicePopularityData.length > 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
                  {activePieIndex !== null && servicePopularityData[activePieIndex] ? (
                    <>
                      <span className="text-[10px] text-neutral-300 font-medium truncate max-w-[100px]">
                        {servicePopularityData[activePieIndex].name}
                      </span>
                      <span className="font-mono text-base font-bold text-amber-400 tabular-nums">
                        {serviceMetricMode === 'count'
                          ? (isBn
                              ? `${toBengaliNumber(servicePopularityData[activePieIndex].count)} সেবা`
                              : `${servicePopularityData[activePieIndex].count} visits`)
                          : formatCurrency(servicePopularityData[activePieIndex].revenue, lang)}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                        {serviceMetricMode === 'count'
                          ? `${servicePopularityData[activePieIndex].countShare}%`
                          : `${servicePopularityData[activePieIndex].revenueShare}%`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-mono text-xl font-bold text-neutral-100 tabular-nums">
                        {serviceMetricMode === 'count'
                          ? (isBn ? toBengaliNumber(servicePopularity.totalVisits) : servicePopularity.totalVisits)
                          : formatCurrency(servicePopularity.totalRevenue, lang)}
                      </span>
                      <span className="text-[10px] text-neutral-400 uppercase tracking-wider">
                        {serviceMetricMode === 'count' ? t.dashboard.charts.visits : t.dashboard.charts.revenue}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Legend with Dual Metrics */}
          <div className="space-y-1.5 pt-3 border-t border-neutral-800/80">
            {servicePopularityData.map((item, index) => {
              const isSelected = activePieIndex === index;
              const displayPct = serviceMetricMode === 'count' ? item.countShare : item.revenueShare;

              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActivePieIndex(index)}
                  onMouseLeave={() => setActivePieIndex(null)}
                  className={`flex items-center justify-between text-xs py-1 px-1.5 rounded-lg transition-colors cursor-pointer ${
                    isSelected ? 'bg-neutral-800/90 text-neutral-100' : 'hover:bg-neutral-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0 transition-transform"
                      style={{
                        backgroundColor: item.color,
                        transform: isSelected ? 'scale(1.25)' : 'scale(1)',
                      }}
                    />
                    <span className="text-neutral-300 truncate max-w-[130px] font-medium">
                      {item.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-neutral-400">
                      {isBn ? toBengaliNumber(item.count) : item.count} {isBn ? 'টি' : ''}
                    </span>
                    <span className="text-neutral-500">·</span>
                    <span className="text-neutral-300">
                      {formatCurrency(item.revenue, lang)}
                    </span>
                    <span className="text-amber-400 font-bold ml-1 min-w-[34px] text-right">
                      {isBn ? toBengaliNumber(displayPct) : displayPct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Secondary Row: Daily Footfall BarChart & Stylist Contribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Footfall by Day of Week BarChart (2 Cols) */}
        <div className="lg:col-span-2 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-neutral-100 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-purple-500" />
              {t.dashboard.charts.dayDistribution}
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              {t.dashboard.charts.dayDesc}
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayOfWeekData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="#737373" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#262626' }}
                />
                <YAxis 
                  stroke="#737373" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="visits" 
                  fill="#f59e0b" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stylist Revenue Contribution Quick Card (1 Col) */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-neutral-100 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                {t.dashboard.charts.stylistContribution}
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                {isBn ? 'কর্মীদের উপার্জিত মোট বিল' : 'Revenue generated per stylist'}
              </p>
            </div>

            <div className="space-y-3">
              {stylists.map((st) => {
                const stRecords = filteredRecords.filter((r) => r.stylistId === st.id);
                const stRevenue = stRecords.reduce((sum, r) => sum + r.amountPaid, 0);
                const pct = kpis.totalRevenue > 0 ? Math.round((stRevenue / kpis.totalRevenue) * 100) : 0;

                return (
                  <div key={st.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${st.avatarBg}`}>
                          {(isBn ? st.nameBn : st.nameEn).slice(0, 1)}
                        </div>
                        <span className="font-medium text-neutral-200">
                          {isBn ? st.nameBn : st.nameEn}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-amber-400">
                          {formatCurrency(stRevenue, lang)}
                        </span>
                        <span className="text-neutral-500 text-[11px]">({pct}%)</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-neutral-800">
            <button
              type="button"
              onClick={onQuickNewEntry}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 py-2 text-xs font-semibold text-neutral-200 transition-colors"
            >
              <Scissors className="h-3.5 w-3.5 text-amber-400" />
              <span>{isBn ? '+ নতুন বিল তৈরি করুন' : '+ Create New Bill'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* ============================================================ */}
      {/* New vs. Returning Clients Monthly Ratio Stacked Bar Chart */}
      {/* ============================================================ */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm space-y-4">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                <Users className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-neutral-100">
                {t.dashboard.retention.title}
              </h2>
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              {t.dashboard.retention.subtitle}
            </p>
          </div>

          {/* Clean Segment Badges / Legend */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-emerald-300 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{t.dashboard.retention.newClients}</span>
            </span>
            <span className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/40 px-2.5 py-1 text-amber-300 font-medium">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>{t.dashboard.retention.returningClients}</span>
            </span>
          </div>
        </div>

        {/* 3 Loyalty & Retention Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Metric 1: Retention Rate */}
          <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-neutral-400 block">
                {t.dashboard.retention.retentionRate}
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-amber-400 tabular-nums">
                {isBn ? toBengaliNumber(retentionKPIs.retentionRate) : retentionKPIs.retentionRate}%
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>

          {/* Metric 2: Repeat Customer Revenue Share */}
          <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-neutral-400 block">
                {t.dashboard.retention.repeatRevenue}
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-neutral-100 tabular-nums">
                {isBn ? toBengaliNumber(retentionKPIs.repeatRevenueShare) : retentionKPIs.repeatRevenueShare}%
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>

          {/* Metric 3: New Customers Acquired */}
          <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-neutral-400 block">
                {t.dashboard.retention.newAcquisition}
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">
                +{isBn ? toBengaliNumber(retentionKPIs.totalNew) : retentionKPIs.totalNew}
              </span>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <UserPlus className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* The Recharts Stacked Bar Chart */}
        <div className="h-64 w-full pt-2">
          {monthlyRetentionData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-neutral-500">
              {t.table.noRecords}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRetentionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="displayMonth" 
                  stroke="#737373" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#262626' }}
                />
                <YAxis 
                  stroke="#737373" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  allowDecimals={false}
                />
                <Tooltip content={<RetentionTooltip />} />
                <Bar 
                  dataKey="returningClients" 
                  stackId="a" 
                  fill="#f59e0b" 
                  name={t.dashboard.retention.returningClients} 
                  maxBarSize={44}
                />
                <Bar 
                  dataKey="newClients" 
                  stackId="a" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  name={t.dashboard.retention.newClients} 
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Footer Hint */}
        <p className="text-[11px] text-neutral-500 text-center sm:text-left pt-1">
          {t.dashboard.retention.chartDesc}
        </p>
      </div>

      {/* ============================================================ */}
      {/* Peak Hours Heatmap & Staff Scheduling Section */}
      {/* ============================================================ */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm space-y-5">
        
        {/* Heatmap Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Flame className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-neutral-100">
                {t.dashboard.heatmap.title}
              </h2>
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              {t.dashboard.heatmap.subtitle}
            </p>
          </div>

          {/* Intensity Scale Legend */}
          <div className="flex flex-wrap items-center gap-2 text-xs bg-neutral-950/80 border border-neutral-800 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            <span className="text-neutral-500 text-[11px]">{t.dashboard.heatmap.intensityScale}</span>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-neutral-950 border border-neutral-800" title={t.dashboard.heatmap.legendLow} />
              <span className="text-[10px] text-neutral-500">{t.dashboard.heatmap.legendLow}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-amber-950/40 border border-amber-900/50" title={t.dashboard.heatmap.legendLight} />
              <span className="text-[10px] text-amber-500/80">{t.dashboard.heatmap.legendLight}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-amber-700/60 border border-amber-500/70" title={t.dashboard.heatmap.legendMedium} />
              <span className="text-[10px] text-amber-400">{t.dashboard.heatmap.legendMedium}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-gradient-to-r from-amber-500 to-amber-600 border border-amber-300" title={t.dashboard.heatmap.legendPeak} />
              <span className="text-[10px] text-amber-300 font-bold">{t.dashboard.heatmap.legendPeak}</span>
            </div>
          </div>
        </div>

        {/* Selected Slot Quick Inspector Banner */}
        {selectedSlot && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-950/20 px-4 py-2.5 text-xs text-neutral-200">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-400" />
              <span className="font-semibold text-amber-300">{selectedSlot.dayLabel}</span>
              <span className="text-neutral-500">·</span>
              <span className="font-mono text-neutral-300">{selectedSlot.timeRange}</span>
            </div>
            <div className="flex items-center gap-4">
              <span>
                {t.dashboard.charts.visits}: <strong className="font-mono text-amber-400 text-sm">{isBn ? toBengaliNumber(selectedSlot.count) : selectedSlot.count}</strong> {t.dashboard.charts.clients}
              </span>
              <span>
                {t.dashboard.heatmap.slotRevenue}: <strong className="font-mono text-amber-300 text-sm">{formatCurrency(selectedSlot.revenue, lang)}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="text-neutral-500 hover:text-neutral-200 text-xs ml-1"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* 2D Heatmap Matrix Table */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[700px]">
            {/* Hours Header Row */}
            <div className="grid grid-cols-13 gap-1 mb-1 text-center">
              <div className="text-[11px] font-semibold text-neutral-500 py-1 text-left pl-1">
                {isBn ? 'বার / সময়' : 'Day / Hr'}
              </div>
              {OPERATING_HOURS.map((hour) => {
                const period = hour >= 12 ? 'PM' : 'AM';
                const displayH = hour > 12 ? hour - 12 : hour;
                return (
                  <div key={hour} className="text-[10px] font-mono text-neutral-400 py-1">
                    {displayH}{period}
                  </div>
                );
              })}
            </div>

            {/* Matrix Rows: 7 Days of the Week */}
            <div className="space-y-1">
              {HEATMAP_DAYS.map((day) => {
                return (
                  <div key={day.dayIndex} className="grid grid-cols-13 gap-1 items-center">
                    {/* Day Label Column */}
                    <div className="text-xs font-medium text-neutral-300 truncate pr-1">
                      <span className="sm:hidden">{isBn ? day.shortBn : day.shortEn}</span>
                      <span className="hidden sm:inline">{isBn ? day.labelBn : day.labelEn}</span>
                    </div>

                    {/* 12 Hourly Heatmap Cells */}
                    {OPERATING_HOURS.map((hour) => {
                      const key = `${day.dayIndex}-${hour}`;
                      const slot = heatmapMatrix[key];
                      const count = slot?.count || 0;

                      // Determine cell intensity styling
                      let cellClass = 'bg-neutral-950/70 border-neutral-800/60 text-neutral-600 hover:border-neutral-600';
                      if (count >= 5) {
                        cellClass = 'bg-gradient-to-br from-amber-500 to-amber-600 border-amber-300 text-neutral-950 font-bold shadow-md shadow-amber-500/25 ring-1 ring-amber-400 hover:scale-105';
                      } else if (count >= 3) {
                        cellClass = 'bg-amber-700/60 border-amber-500/70 text-amber-100 font-semibold shadow-xs hover:border-amber-400 hover:scale-105';
                      } else if (count >= 1) {
                        cellClass = 'bg-amber-950/40 border-amber-800/50 text-amber-300/90 hover:border-amber-500/60 hover:scale-105';
                      }

                      const isSelected = selectedSlot?.dayIndex === day.dayIndex && selectedSlot?.hour === hour;

                      return (
                        <button
                          key={hour}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          onMouseEnter={() => setSelectedSlot(slot)}
                          title={`${day.labelEn} ${slot.timeRange}: ${count} clients, ${formatCurrency(slot.revenue, lang)}`}
                          className={`h-9 rounded-lg border text-xs font-mono flex items-center justify-center transition-all cursor-pointer relative group ${cellClass} ${
                            isSelected ? 'ring-2 ring-white scale-105 z-10' : ''
                          }`}
                        >
                          <span className="tabular-nums">
                            {count > 0 ? (isBn ? toBengaliNumber(count) : count) : '·'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Automated Staff Scheduling Recommendations Section */}
        <div className="border-t border-neutral-800/80 pt-5 space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-sm font-bold text-neutral-200">
              {t.dashboard.heatmap.recommendationsTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. Peak Rush Shift Card */}
            <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-red-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  {t.dashboard.heatmap.peakShift}
                </span>
                <span className="font-mono text-[11px] font-bold text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/40">
                  ৩ জন কর্মী
                </span>
              </div>
              <p className="font-mono text-xs font-medium text-neutral-200">
                {t.dashboard.heatmap.peakShiftTime}
              </p>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                {t.dashboard.heatmap.peakShiftRoster}
              </p>
            </div>

            {/* 2. Moderate Shift Card */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-amber-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  {t.dashboard.heatmap.moderateShift}
                </span>
                <span className="font-mono text-[11px] font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/40">
                  ২ জন কর্মী
                </span>
              </div>
              <p className="font-mono text-xs font-medium text-neutral-200">
                {t.dashboard.heatmap.moderateShiftTime}
              </p>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                {t.dashboard.heatmap.moderateShiftRoster}
              </p>
            </div>

            {/* 3. Quiet Break Window Card */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-emerald-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {t.dashboard.heatmap.quietShift}
                </span>
                <span className="font-mono text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                  ১ জন কাউন্টারে
                </span>
              </div>
              <p className="font-mono text-xs font-medium text-neutral-200">
                {t.dashboard.heatmap.quietShiftTime}
              </p>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                {t.dashboard.heatmap.quietShiftRoster}
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
