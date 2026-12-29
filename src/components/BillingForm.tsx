import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ServicePackage, Stylist, VisitRecord, Client, Language, UserRole } from '../types';
import { translations, formatCurrency, toBengaliNumber } from '../utils/translations';
import { getNextClientId } from '../data/initialData';
import { 
  User, 
  Phone, 
  Calendar, 
  Clock, 
  Check, 
  Star, 
  Scissors, 
  Sparkles, 
  Printer, 
  RotateCcw,
  UserCheck,
  AlertCircle,
  Unlink,
  CreditCard,
  Percent,
  Search,
  X,
  Flame,
  Zap,
  ShieldAlert,
  Camera,
  Upload,
  Image as ImageIcon,
  Trash2,
  RefreshCw
} from 'lucide-react';

interface BillingFormProps {
  packages: ServicePackage[];
  stylists: Stylist[];
  clients: Client[];
  lang: Language;
  onSaveRecord: (record: Omit<VisitRecord, 'id' | 'createdAt'>, printAfter: boolean) => void;
  preselectedClient?: Client | null;
  onClearPreselected?: () => void;
  userRole?: UserRole;
}

const STYLE_PRESETS = [
  {
    id: 'fade',
    nameKey: 'fade' as const,
    url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pompadour',
    nameKey: 'pompadour' as const,
    url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'scissor',
    nameKey: 'scissor' as const,
    url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'crop',
    nameKey: 'crop' as const,
    url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
  },
];

export const BillingForm: React.FC<BillingFormProps> = ({
  packages,
  stylists,
  clients,
  lang,
  onSaveRecord,
  preselectedClient,
  onClearPreselected,
  userRole = 'manager',
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const isManager = userRole === 'manager';

  // Form State
  const [clientIdCode, setClientIdCode] = useState<string>(() => getNextClientId(clients));
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [visitTime, setVisitTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  
  const [selectedPackageId, setSelectedPackageId] = useState<string>(packages[0]?.id || 'pkg-a');
  const [customServiceName, setCustomServiceName] = useState('');
  const [basePrice, setBasePrice] = useState<number>(packages[0]?.price || 500);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [discountMode, setDiscountMode] = useState<'none' | 'percent' | 'fixed'>('none');
  const [amountPaid, setAmountPaid] = useState<number>(packages[0]?.price || 500);
  
  const [selectedStylistId, setSelectedStylistId] = useState<string>(stylists[0]?.id || 'stylist-roni');
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState('');

  // Haircut & Style Photo State
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [isCapturingWebcam, setIsCapturingWebcam] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [matchedClient, setMatchedClient] = useState<Client | null>(null);
  const [validationError, setValidationError] = useState('');
  const [successToast, setSuccessToast] = useState(false);

  // Compress image before storage to keep localStorage light & snappy
  const compressImage = (fileOrBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 800;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(fileOrBlob);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setPhotoUrl(compressed);
      setCameraError('');
    } catch {
      setValidationError(isBn ? 'ছবি লোড করতে সমস্যা হয়েছে' : 'Failed to process image');
    }
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCapturingWebcam(false);
  };

  const startWebcam = async () => {
    setCameraError('');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        mobileCameraInputRef.current?.click();
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCapturingWebcam(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 150);
    } catch {
      setCameraError(isBn ? 'ওয়েবক্যাম চালু করা যায়নি। নিচের আপলোড বা মোবাইল ক্যামেরা ব্যবহার করুন।' : 'Webcam unavailable. Please use file or mobile capture.');
      mobileCameraInputRef.current?.click();
    }
  };

  const captureWebcamSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      setPhotoUrl(dataUrl);
    }
    stopCameraStream();
  };

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  // If a preselected client was passed from database view
  useEffect(() => {
    if (preselectedClient) {
      setClientName(preselectedClient.name);
      setClientPhone(preselectedClient.phone);
      setClientIdCode(preselectedClient.clientIdCode || getNextClientId(clients));
      setMatchedClient(preselectedClient);
      if (onClearPreselected) onClearPreselected();
    }
  }, [preselectedClient, onClearPreselected, clients]);

  // Handle phone auto-lookup for returning clients
  const handlePhoneChange = (val: string) => {
    setClientPhone(val);
    const cleaned = val.trim();
    if (cleaned.length >= 6) {
      const found = clients.find(c => c.phone.replace(/[\s-]/g, '') === cleaned.replace(/[\s-]/g, ''));
      if (found) {
        setMatchedClient(found);
        if (found.clientIdCode) setClientIdCode(found.clientIdCode);
        if (!clientName) {
          setClientName(found.name);
        }
      }
    }
  };

  // Handle Client ID change (with auto-linking if existing client matches)
  const handleClientIdChange = (val: string) => {
    const upperVal = val.toUpperCase();
    setClientIdCode(upperVal);
    const cleaned = upperVal.trim();
    if (cleaned) {
      const found = clients.find(c => c.clientIdCode?.toUpperCase() === cleaned);
      if (found) {
        setMatchedClient(found);
        setClientName(found.name);
        setClientPhone(found.phone);
      }
    }
  };

  // --- Client Search & Autocomplete State & Logic ---
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Filter clients based on search query (Name, Client ID, or Phone)
  const clientSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return clients.filter((c) => {
      const matchName = c.name.toLowerCase().includes(q);
      const matchId = (c.clientIdCode || '').toLowerCase().includes(q);
      const matchPhone = c.phone.replace(/[\s-]/g, '').includes(q.replace(/[\s-]/g, ''));
      return matchName || matchId || matchPhone;
    }).slice(0, 8);
  }, [clients, searchQuery]);

  // Helper to determine if a client visited within the last 7 days relative to visitDate
  const getRecentVisitInfo = (lastVisitStr?: string, refDateStr?: string) => {
    if (!lastVisitStr) return null;
    try {
      const refDate = refDateStr ? new Date(refDateStr) : new Date();
      const lastDate = new Date(lastVisitStr);
      // Normalize dates to local midnight for accurate day-difference calculation
      const refMidnight = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()).getTime();
      const lastMidnight = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate()).getTime();
      const diffMs = refMidnight - lastMidnight;
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      // Highlight if visited within last 7 days (0 to 7 days inclusive)
      if (diffDays >= 0 && diffDays <= 7) {
        let relativeLabel = '';
        if (diffDays === 0) {
          relativeLabel = t.form.visitedToday;
        } else if (diffDays === 1) {
          relativeLabel = t.form.visitedYesterday;
        } else {
          relativeLabel = t.form.visitedDaysAgo.replace('{days}', isBn ? toBengaliNumber(diffDays) : String(diffDays));
        }

        const tagLabel = diffDays === 0 
          ? (isBn ? 'আজকে' : 'Today')
          : diffDays === 1 
            ? (isBn ? 'গতকাল' : '1d')
            : `${isBn ? toBengaliNumber(diffDays) : diffDays}${isBn ? ' দিন' : 'd'}`;

        return {
          isRecent: true,
          diffDays,
          relativeLabel,
          tagLabel,
        };
      }
    } catch {
      // ignore parse errors
    }
    return null;
  };

  const matchedClientRecentVisit = useMemo(() => {
    return matchedClient ? getRecentVisitInfo(matchedClient.lastVisit, visitDate) : null;
  }, [matchedClient, visitDate, t, isBn]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Client Selection from Search Dropdown
  const handleSelectClient = (client: Client) => {
    setMatchedClient(client);
    setClientName(client.name);
    setClientPhone(client.phone);
    setClientIdCode(client.clientIdCode || getNextClientId(clients));
    setSearchQuery('');
    setIsSearchOpen(false);
    setHighlightedIndex(-1);
  };

  // Keyboard navigation for search dropdown
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isSearchOpen || clientSearchResults.length === 0) {
      if (e.key === 'ArrowDown' && clientSearchResults.length > 0) {
        setIsSearchOpen(true);
        setHighlightedIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < clientSearchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : clientSearchResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && clientSearchResults[highlightedIndex]) {
        handleSelectClient(clientSearchResults[highlightedIndex]);
      } else if (clientSearchResults.length > 0) {
        handleSelectClient(clientSearchResults[0]);
      }
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setHighlightedIndex(-1);
    }
  };

  // Manual disconnect button handler
  const handleDisconnectClient = () => {
    setMatchedClient(null);
    setClientName('');
    setClientPhone('');
    setClientIdCode(getNextClientId(clients));
    setSearchQuery('');
    setIsSearchOpen(false);
    setHighlightedIndex(-1);
  };

  // Update amount when package changes
  const handlePackageSelect = (pkgId: string) => {
    setSelectedPackageId(pkgId);
    const pkg = packages.find(p => p.id === pkgId);
    if (pkg) {
      setBasePrice(pkg.price);
      let newDiscount = 0;
      if (discountMode === 'percent' && discountPercent > 0) {
        newDiscount = Math.round((pkg.price * discountPercent) / 100);
      } else if (discountMode === 'fixed' && discountAmount > 0) {
        newDiscount = Math.min(pkg.price, discountAmount);
      }
      setDiscountAmount(newDiscount);
      setAmountPaid(Math.max(0, pkg.price - newDiscount));
    }
  };

  // Apply Percentage Discount preset (e.g. 10%, 20%)
  const handleApplyPercentDiscount = (percent: number) => {
    if (discountMode === 'percent' && discountPercent === percent) {
      handleClearDiscount();
      return;
    }
    setDiscountMode('percent');
    setDiscountPercent(percent);
    const calculated = Math.round((basePrice * percent) / 100);
    setDiscountAmount(calculated);
    setAmountPaid(Math.max(0, basePrice - calculated));
  };

  // Apply Fixed Discount preset (e.g. 50 tk, 100 tk)
  const handleApplyFixedDiscount = (fixedVal: number) => {
    if (discountMode === 'fixed' && discountAmount === fixedVal) {
      handleClearDiscount();
      return;
    }
    setDiscountMode('fixed');
    setDiscountPercent(0);
    const valid = Math.min(basePrice, fixedVal);
    setDiscountAmount(valid);
    setAmountPaid(Math.max(0, basePrice - valid));
  };

  // Clear Discount
  const handleClearDiscount = () => {
    setDiscountMode('none');
    setDiscountPercent(0);
    setDiscountAmount(0);
    setAmountPaid(basePrice);
  };

  // Manual Discount Amount Input
  const handleManualDiscountChange = (val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    setDiscountMode(safeVal > 0 ? 'fixed' : 'none');
    setDiscountPercent(0);
    setDiscountAmount(safeVal);
    setAmountPaid(Math.max(0, basePrice - safeVal));
  };

  const handleReset = () => {
    setClientName('');
    setClientPhone('');
    setClientIdCode(getNextClientId(clients));
    setMatchedClient(null);
    setSelectedPackageId(packages[0]?.id || 'pkg-a');
    setCustomServiceName('');
    setBasePrice(packages[0]?.price || 500);
    setDiscountAmount(0);
    setDiscountPercent(0);
    setDiscountMode('none');
    setAmountPaid(packages[0]?.price || 500);
    setSelectedStylistId(stylists[0]?.id || 'stylist-roni');
    setRating(5);
    setNotes('');
    setPhotoUrl('');
    stopCameraStream();
    setValidationError('');
  };

  const handleSubmit = (printAfter: boolean) => {
    if (!isManager) {
      setValidationError(t.auth.readOnlyNotice);
      return;
    }

    if (!clientName.trim() || !clientPhone.trim() || !selectedStylistId) {
      setValidationError(t.form.requiredAlert);
      return;
    }
    setValidationError('');

    const currentPkg = packages.find(p => p.id === selectedPackageId) || packages[0];
    const currentStylist = stylists.find(s => s.id === selectedStylistId) || stylists[0];

    const finalServiceBn = currentPkg.isCustom && customServiceName.trim()
      ? `${currentPkg.nameBn} (${customServiceName.trim()})`
      : currentPkg.descriptionBn;

    const finalServiceEn = currentPkg.isCustom && customServiceName.trim()
      ? `${currentPkg.nameEn} (${customServiceName.trim()})`
      : currentPkg.descriptionEn;

    const finalClientId = clientIdCode.trim().toUpperCase() || getNextClientId(clients);

    const newRecord: Omit<VisitRecord, 'id' | 'createdAt'> = {
      clientId: matchedClient?.id || `client-${Date.now()}`,
      clientIdCode: finalClientId,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      date: visitDate,
      time: visitTime,
      packageId: currentPkg.id,
      packageNameBn: currentPkg.nameBn,
      packageNameEn: currentPkg.nameEn,
      servicesBn: finalServiceBn,
      servicesEn: finalServiceEn,
      subtotal: basePrice,
      discount: discountAmount,
      amountPaid: Number(amountPaid) || 0,
      stylistId: currentStylist.id,
      stylistNameBn: currentStylist.nameBn,
      stylistNameEn: currentStylist.nameEn,
      rating,
      notes: notes.trim(),
      photoUrl: photoUrl || undefined,
    };

    onSaveRecord(newRecord, printAfter);
    setSuccessToast(true);
    setTimeout(() => {
      setSuccessToast(false);
      handleReset();
    }, 1800);
  };

  const currentSelectedPkg = packages.find(p => p.id === selectedPackageId) || packages[0];

  return (
    <div className="mx-auto max-w-4xl py-4 sm:py-6">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Scissors className="h-4 w-4" />
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-100">
              {t.form.title}
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-neutral-400">
            {t.form.subtitle}
          </p>
        </div>

        {/* Quick Returning Client Demo Pickers */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-neutral-500 hidden sm:inline">দ্রুত পূরণ:</span>
          <button
            type="button"
            onClick={() => {
              const found = clients.find(c => c.phone === '01712345678') || clients[0];
              if (found) handleSelectClient(found);
            }}
            className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1 text-neutral-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
          >
            আরিফ রহমান (CMC-001)
          </button>
          <button
            type="button"
            onClick={() => {
              const found = clients.find(c => c.phone === '01987654321') || clients[1];
              if (found) handleSelectClient(found);
            }}
            className="rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1 text-neutral-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
          >
            সাউদা ইসলাম (CMC-002)
          </button>
        </div>
      </div>

      {/* Read-Only Notice for Employees */}
      {!isManager && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-sky-500/30 bg-sky-950/40 p-4 text-xs sm:text-sm text-sky-200 shadow-md">
          <ShieldAlert className="h-5 w-5 shrink-0 text-sky-400 mt-0.5" />
          <div>
            <p className="font-semibold text-sky-300">
              {isBn ? 'শুধুমাত্র দর্শন মোড (Employee Read-Only)' : 'Employee Read-Only Mode'}
            </p>
            <p className="mt-0.5 text-sky-300/80 text-xs">
              {t.auth.readOnlyNotice}
            </p>
          </div>
        </div>
      )}

      {/* Validation Alert */}
      {validationError && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-950/40 p-3 text-xs sm:text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Success Banner */}
      {successToast && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-emerald-500/40 bg-emerald-950/50 p-3 text-xs sm:text-sm text-emerald-300 shadow-lg shadow-emerald-950/40">
          <Check className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{t.form.successAlert}</span>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(false); }} className="space-y-6">
        
        {/* ============================================================ */}
        {/* SECTION 1: ক্লায়েন্ট ডাটাবেজ (Client Database) */}
        {/* ============================================================ */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-800/80 pb-3">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-amber-400">
              <User className="h-4 w-4 text-amber-500" />
              {t.form.section1Title}
            </h2>
            {matchedClient && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-0.5 rounded-full">
                <UserCheck className="h-3.5 w-3.5" />
                {t.form.returningClient} <strong className="font-mono">{isBn ? toBengaliNumber(matchedClient.totalVisits) : matchedClient.totalVisits}</strong> {t.stats.times}
              </span>
            )}
          </div>

          {/* Prominent Client Search Bar */}
          <div ref={searchContainerRef} className="relative mb-5">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="client-search-input" className="flex items-center gap-1.5 text-xs font-semibold text-neutral-200">
                <Search className="h-3.5 w-3.5 text-amber-400" />
                <span>{t.form.clientSearchLabel}</span>
              </label>
              <span className="hidden sm:inline text-[11px] text-neutral-400">
                {t.form.searchHint}
              </span>
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-4 w-4 text-neutral-400" />
              </div>
              <input
                id="client-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                  setHighlightedIndex(-1);
                }}
                onFocus={() => {
                  if (searchQuery.trim().length > 0) {
                    setIsSearchOpen(true);
                  }
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.form.clientSearchPlaceholder}
                autoComplete="off"
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950/80 pl-9 pr-9 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:bg-neutral-950 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                    setHighlightedIndex(-1);
                  }}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-200"
                  title="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Auto-complete Dropdown */}
            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 z-40 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-neutral-700 bg-neutral-900 shadow-2xl backdrop-blur-md">
                {clientSearchResults.length > 0 ? (
                  <>
                    <div className="border-b border-neutral-800/80 bg-neutral-950/80 px-3.5 py-1.5 text-[11px] font-medium text-neutral-400 flex items-center justify-between">
                      <span>{t.form.searchFoundCount.replace('{count}', isBn ? toBengaliNumber(clientSearchResults.length) : String(clientSearchResults.length))}</span>
                      <span className="text-[10px] text-neutral-500 hidden sm:inline">↑↓ কীবোর্ড বা ক্লিক করে সিলেক্ট করুন</span>
                    </div>
                    <div className="divide-y divide-neutral-800/60">
                      {clientSearchResults.map((client, idx) => {
                        const isHighlighted = highlightedIndex === idx;
                        const isSelected = matchedClient?.id === client.id || matchedClient?.phone === client.phone;
                        const recentInfo = getRecentVisitInfo(client.lastVisit, visitDate);
                        return (
                          <button
                            key={client.id}
                            type="button"
                            onClick={() => handleSelectClient(client)}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                              isHighlighted ? 'bg-amber-500/15 text-white' : 'hover:bg-neutral-800/60 text-neutral-200'
                            } ${isSelected ? 'border-l-2 border-amber-500 bg-amber-500/10' : ''}`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded shrink-0">
                                {client.clientIdCode || 'ID'}
                              </span>
                              <div className="truncate">
                                <div className="flex items-center gap-2 truncate">
                                  <p className="text-sm font-semibold text-neutral-100 truncate">{client.name}</p>
                                  {recentInfo?.isRecent && (
                                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-amber-300 bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 rounded shrink-0 shadow-2xs">
                                      <Flame className="h-3 w-3 text-amber-400 fill-amber-400/40" />
                                      <span>{recentInfo.tagLabel}</span>
                                    </span>
                                  )}
                                </div>
                                <p className="font-mono text-xs text-neutral-400">{client.phone}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs text-neutral-300">
                                <span className="font-mono font-medium text-amber-300">{isBn ? toBengaliNumber(client.totalVisits) : client.totalVisits}</span> {t.stats.times}
                              </div>
                              <div className="font-mono text-[11px] font-medium text-neutral-400">
                                {formatCurrency(client.totalSpent, lang)}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="p-4 text-center">
                    <p className="text-xs text-neutral-400">{t.form.noClientFound}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Linked Client Banner with prominent Manual Disconnect Button & Frequent Visitor Nudge */}
          {matchedClient && (
            <div className={`mb-5 rounded-xl border p-4 shadow-sm transition-all ${
              matchedClientRecentVisit?.isRecent
                ? 'border-amber-500/50 bg-gradient-to-br from-amber-950/40 via-neutral-900/90 to-amber-950/20 shadow-amber-950/20'
                : 'border-amber-500/30 bg-amber-950/30'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    matchedClientRecentVisit?.isRecent
                      ? 'bg-amber-500/25 text-amber-300 ring-2 ring-amber-500/30'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {matchedClientRecentVisit?.isRecent ? (
                      <Flame className="h-4 w-4 fill-amber-400/40 text-amber-400" />
                    ) : (
                      <UserCheck className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-neutral-400">{t.form.clientLinked}</span>
                      <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded">
                        {matchedClient.clientIdCode || clientIdCode}
                      </span>
                      <span className="text-xs font-bold text-neutral-100">{matchedClient.name}</span>
                      <span className="font-mono text-xs text-neutral-400">({matchedClient.phone})</span>

                      {/* Glowing Frequent Visitor Badge */}
                      {matchedClientRecentVisit?.isRecent && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500/25 via-emerald-500/20 to-amber-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 border border-amber-400/50 shadow-xs shadow-amber-500/30 animate-pulse">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400"></span>
                          </span>
                          <Flame className="h-3 w-3 text-amber-400 fill-amber-400/50" />
                          <span>{t.form.frequentVisitorBadge}</span>
                          <span className="text-amber-500/60">·</span>
                          <span className="font-mono">{matchedClientRecentVisit.relativeLabel}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-neutral-400 mt-1">
                      {t.form.returningClient} <strong className="font-mono text-amber-300">{isBn ? toBengaliNumber(matchedClient.totalVisits) : matchedClient.totalVisits}</strong> {t.stats.times} · {t.table.totalSpent}: <span className="font-mono font-semibold text-amber-400">{formatCurrency(matchedClient.totalSpent, lang)}</span>
                    </p>
                  </div>
                </div>

                {/* Prominent Manual Disconnect Button */}
                <button
                  type="button"
                  onClick={handleDisconnectClient}
                  title={t.form.disconnectTooltip}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/50 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-900/60 hover:text-white hover:border-red-400 transition-all shadow-xs shrink-0 self-start sm:self-center"
                >
                  <Unlink className="h-3.5 w-3.5 text-red-400" />
                  <span>{t.form.disconnectClient}</span>
                </button>
              </div>

              {/* Friendly Hospitality Greeting & Care Nudge for Frequent Visitor */}
              {matchedClientRecentVisit?.isRecent && (
                <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-500/25 bg-amber-950/40 px-3 py-2 text-xs text-amber-200/95">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <p className="leading-relaxed">
                    {t.form.frequentVisitorGreeting.replace('{days}', isBn ? toBengaliNumber(matchedClientRecentVisit.diffDays) : String(matchedClientRecentVisit.diffDays))}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Client ID */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-neutral-300">
                  {t.form.clientId}
                </label>
                <button
                  type="button"
                  onClick={() => setClientIdCode(getNextClientId(clients))}
                  className="text-[10px] text-amber-400 hover:text-amber-300 hover:underline"
                  title="Generate next available client ID"
                >
                  +{getNextClientId(clients)}
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={clientIdCode}
                  onChange={(e) => handleClientIdChange(e.target.value)}
                  placeholder={t.form.clientIdPlaceholder}
                  className="w-full rounded-lg border border-amber-500/30 bg-neutral-950 px-3 py-2.5 font-mono text-sm font-semibold tracking-wider text-amber-300 placeholder-neutral-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <p className="mt-1 text-[10px] text-neutral-500">
                {t.form.clientIdHelp}
              </p>
            </div>

            {/* Client Name */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                {t.form.clientName} <span className="text-amber-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={t.form.clientNamePlaceholder}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-sm text-neutral-100 placeholder-neutral-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  required
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                {t.form.phoneNumber} <span className="text-amber-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder={t.form.phonePlaceholder}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-sm font-mono text-neutral-100 placeholder-neutral-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  required
                />
                <Phone className="absolute right-3 top-3 h-4 w-4 text-neutral-600" />
              </div>
            </div>

            {/* Visit Date & Time */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  {t.form.visitDate}
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-2 py-2.5 text-xs font-mono text-neutral-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  {t.form.visitTime}
                </label>
                <div className="relative">
                  <input
                    type="time"
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-2 py-2.5 text-xs font-mono text-neutral-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION 2: প্যাকেজ এবং মূল্য (Package & Price) */}
        {/* ============================================================ */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-800/80 pb-3">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-amber-400">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {t.form.section2Title}
            </h2>
            <span className="text-xs text-neutral-400">{t.form.packageHelp}</span>
          </div>

          {/* Package Selection Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-4">
            {packages.map((pkg) => {
              const isSelected = selectedPackageId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  onClick={() => handlePackageSelect(pkg.id)}
                  className={`relative cursor-pointer rounded-xl border p-3.5 transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 shadow-md shadow-amber-500/10 ring-1 ring-amber-500/40'
                      : 'border-neutral-800 bg-neutral-950/70 hover:border-neutral-700 hover:bg-neutral-950'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="font-display font-semibold text-sm text-neutral-100">
                      {isBn ? pkg.nameBn : pkg.nameEn}
                    </span>
                    <span className="font-mono text-sm font-bold text-amber-400">
                      {formatCurrency(pkg.price, lang)}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-neutral-400 line-clamp-2">
                    {isBn ? pkg.descriptionBn : pkg.descriptionEn}
                  </p>

                  {/* Active selection dot */}
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-neutral-800/60 text-[11px]">
                    <span className="text-neutral-500">
                      {pkg.isCustom ? (isBn ? 'কাস্টম মূল্য' : 'Customizable') : (isBn ? 'স্থায়ী প্যাকেজ' : 'Fixed Package')}
                    </span>
                    {isSelected && (
                      <span className="flex items-center gap-1 text-amber-400 font-medium">
                        <Check className="h-3 w-3" /> {isBn ? 'নির্বাচিত' : 'Selected'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Included Services Details list for chosen package */}
          {currentSelectedPkg && (
            <div className="mb-4 rounded-lg border border-neutral-800/80 bg-neutral-950/80 p-3 text-xs text-neutral-300">
              <span className="font-medium text-amber-400 mr-2">{t.packages.includedServices}</span>
              <span className="text-neutral-300">
                {(isBn ? currentSelectedPkg.servicesBn : currentSelectedPkg.servicesEn).join(' · ')}
              </span>
            </div>
          )}

          {/* Custom service description if custom chosen */}
          {currentSelectedPkg.isCustom && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                {t.form.customServiceDetails}
              </label>
              <input
                type="text"
                value={customServiceName}
                onChange={(e) => setCustomServiceName(e.target.value)}
                placeholder={t.form.customPlaceholder}
                className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-neutral-100 placeholder-neutral-600 focus:border-amber-500 focus:outline-none"
              />
            </div>
          )}

          {/* ============================================================ */}
          {/* Transparent Pricing & Discount Breakdown System */}
          {/* ============================================================ */}
          <div className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-neutral-900/95 via-neutral-900/80 to-amber-950/20 p-4 sm:p-5 space-y-4">
            
            {/* Header / Explanation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800/80 pb-3">
              <div>
                <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                  <Percent className="h-4 w-4 text-amber-400" />
                  <span>{isBn ? 'প্যাকেজ মূল্য ও ছাড়ের হিসাব' : 'Pricing & Discount Breakdown'}</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {t.form.discountExplanation}
                </p>
              </div>

              {discountAmount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-mono font-bold text-emerald-400 self-start sm:self-auto">
                  <Sparkles className="h-3.5 w-3.5" />
                  {formatCurrency(discountAmount, lang)} {isBn ? 'ছাড় প্রযোজ্য' : 'Saved'}
                </span>
              )}
            </div>

            {/* 3-Tier Breakdown Ledger */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Step 1: Base Price */}
              <div className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
                  <span>{t.form.basePrice}</span>
                  <span className="text-[10px] font-mono text-neutral-500">১ম ধাপ</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-xl sm:text-2xl font-bold text-neutral-200 tabular-nums">
                    {formatCurrency(basePrice, lang)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-neutral-500 truncate">
                  {isBn ? currentSelectedPkg.nameBn : currentSelectedPkg.nameEn}
                </p>
              </div>

              {/* Step 2: Discount Applied */}
              <div className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all ${
                discountAmount > 0
                  ? 'border-emerald-500/40 bg-emerald-950/20 shadow-sm'
                  : 'border-neutral-800 bg-neutral-950/70'
              }`}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className={discountAmount > 0 ? 'text-emerald-400 font-semibold' : 'text-neutral-400'}>
                    {t.form.discountLabel}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">২য় ধাপ (-)</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${
                    discountAmount > 0 ? 'text-emerald-400' : 'text-neutral-400'
                  }`}>
                    - {formatCurrency(discountAmount, lang)}
                  </span>
                </div>
                <div className="mt-1 text-[11px] flex items-center justify-between">
                  <span className="text-neutral-500 font-mono">
                    {discountAmount > 0
                      ? (isBn ? `${toBengaliNumber(Math.round((discountAmount / (basePrice || 1)) * 100))}% ছাড়` : `${Math.round((discountAmount / (basePrice || 1)) * 100)}% off`)
                      : t.form.noDiscount}
                  </span>
                  {discountAmount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearDiscount}
                      className="text-[10px] text-neutral-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title={t.form.noDiscount}
                    >
                      {isBn ? 'মুছুন ✕' : 'Clear ✕'}
                    </button>
                  )}
                </div>
              </div>

              {/* Step 3: Final Net Total Bill */}
              <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 p-3.5 flex flex-col justify-between ring-1 ring-amber-500/30 shadow-md shadow-amber-500/5">
                <div className="flex items-center justify-between text-xs text-amber-300 font-semibold mb-1">
                  <span>{t.form.netTotal}</span>
                  <span className="text-[10px] font-mono text-amber-500">চূড়ান্ত (=)</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
                    {formatCurrency(amountPaid, lang)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-amber-400/80 font-mono font-medium truncate">
                  {formatCurrency(basePrice, lang)} - {formatCurrency(discountAmount, lang)} = {formatCurrency(amountPaid, lang)}
                </p>
              </div>

            </div>

            {/* Quick Discount Preset Buttons (10%, 20%, ৳50, ৳100, Clear) */}
            <div className="pt-2 border-t border-neutral-800/80 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 text-xs text-neutral-300">
                  <Percent className="h-3.5 w-3.5 text-amber-400" />
                  <span className="font-semibold">{t.form.discountPresets}</span>
                </div>

                {/* Preset Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* 10% Button */}
                  <button
                    type="button"
                    onClick={() => handleApplyPercentDiscount(10)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-all cursor-pointer ${
                      discountMode === 'percent' && discountPercent === 10
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500 shadow-sm'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-emerald-500/50 hover:text-emerald-300'
                    }`}
                  >
                    ১০% {isBn ? 'ছাড়' : 'Off'}
                  </button>

                  {/* 20% Button */}
                  <button
                    type="button"
                    onClick={() => handleApplyPercentDiscount(20)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-all cursor-pointer ${
                      discountMode === 'percent' && discountPercent === 20
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500 shadow-sm'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-emerald-500/50 hover:text-emerald-300'
                    }`}
                  >
                    ২০% {isBn ? 'ছাড়' : 'Off'}
                  </button>

                  {/* ৳50 Button */}
                  <button
                    type="button"
                    onClick={() => handleApplyFixedDiscount(50)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-all cursor-pointer ${
                      discountMode === 'fixed' && discountAmount === 50
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500 shadow-sm'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-emerald-500/50 hover:text-emerald-300'
                    }`}
                  >
                    -৳৫০
                  </button>

                  {/* ৳100 Button */}
                  <button
                    type="button"
                    onClick={() => handleApplyFixedDiscount(100)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-all cursor-pointer ${
                      discountMode === 'fixed' && discountAmount === 100
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500 shadow-sm'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-emerald-500/50 hover:text-emerald-300'
                    }`}
                  >
                    -৳১০০
                  </button>

                  {/* Clear / No Discount Button */}
                  {discountAmount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearDiscount}
                      className="rounded-lg border border-neutral-800 bg-neutral-950 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-rose-500/40 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      {t.form.noDiscount}
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Discount Input Option */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs text-neutral-400">
                <span className="text-[11px] text-neutral-500">
                  {isBn
                    ? 'অন্য কোনো নির্দিষ্ট অঙ্কের ছাড় দিতে চাইলে এখানে লিখুন:'
                    : 'Or enter custom discount amount in BDT:'}
                </span>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1.5 font-display text-neutral-500 text-xs">৳</span>
                    <input
                      type="number"
                      min="0"
                      max={basePrice}
                      step="10"
                      value={discountAmount || ''}
                      placeholder="0"
                      onChange={(e) => handleManualDiscountChange(Number(e.target.value))}
                      className="w-24 rounded-lg border border-neutral-800 bg-neutral-950 pl-6 pr-2 py-1 text-xs font-mono text-neutral-200 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleClearDiscount}
                    title={isBn ? 'রিসেট ছাড়' : 'Reset discount'}
                    className="rounded-lg border border-neutral-800 bg-neutral-950 px-2 py-1 text-neutral-400 hover:text-amber-400 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION 3: দায়িত্বরত কর্মী (Employee Performance) */}
        {/* ============================================================ */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-800/80 pb-3">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-amber-400">
              <Star className="h-4 w-4 text-amber-500" />
              {t.form.section3Title}
            </h2>
            <span className="text-xs text-neutral-400">রনি, আকাশ বা সুমন</span>
          </div>

          {/* Assigned Stylist Selector */}
          <div className="mb-5">
            <label className="block text-xs font-medium text-neutral-300 mb-2">
              {t.form.selectStylist} <span className="text-amber-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {stylists.map((stylist) => {
                const isSelected = selectedStylistId === stylist.id;
                return (
                  <div
                    key={stylist.id}
                    onClick={() => setSelectedStylistId(stylist.id)}
                    className={`flex items-center gap-3 cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                        : 'border-neutral-800 bg-neutral-950/70 hover:border-neutral-700'
                    }`}
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-bold text-sm ${stylist.avatarBg}`}>
                      {(isBn ? stylist.nameBn : stylist.nameEn).slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-neutral-100 truncate">
                          {isBn ? stylist.nameBn : stylist.nameEn}
                        </span>
                        {isSelected && <Check className="h-4 w-4 text-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {isBn ? stylist.roleBn : stylist.roleEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Service Rating (Linear Scale: 1 to 5) */}
          <div className="mb-5 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-200">
                  {t.form.serviceRating}
                </label>
                <p className="text-[11px] text-neutral-400">
                  {t.form.ratingDescription}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
                <span className="font-mono text-base font-bold">{isBn ? toBengaliNumber(rating) : rating} / ৫</span>
                <span className="text-neutral-500">·</span>
                <span className="text-neutral-300">
                  {t.form.ratingLabels[rating as keyof typeof t.form.ratingLabels]}
                </span>
              </div>
            </div>

            {/* 1 - 5 Star Interactive Button Scale */}
            <div className="flex items-center gap-2 sm:gap-4 justify-between sm:justify-start">
              {[1, 2, 3, 4, 5].map((starNum) => {
                const isActive = starNum <= rating;
                return (
                  <button
                    key={starNum}
                    type="button"
                    onClick={() => setRating(starNum)}
                    className={`flex flex-col items-center justify-center rounded-xl p-2.5 sm:px-4 sm:py-3 border transition-all ${
                      rating === starNum
                        ? 'border-amber-500 bg-amber-500/20 text-amber-300 shadow-md shadow-amber-500/20 scale-105'
                        : isActive
                        ? 'border-amber-500/40 bg-neutral-900 text-amber-400'
                        : 'border-neutral-800 bg-neutral-900/50 text-neutral-600 hover:text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <Star className={`h-6 w-6 sm:h-7 sm:w-7 ${isActive ? 'fill-amber-400 text-amber-400' : 'text-neutral-600'}`} />
                    <span className="mt-1 font-mono text-xs font-bold">
                      {isBn ? toBengaliNumber(starNum) : starNum}★
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">
              {t.form.notes}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.form.notesPlaceholder}
              className="w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-sm text-neutral-100 placeholder-neutral-600 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* SECTION 4: হেয়ারকাট ও স্টাইলিং ছবি (Haircut & Style Photo) */}
        {/* ============================================================ */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-6 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-800/80 pb-3">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-amber-400">
              <Camera className="h-4 w-4 text-amber-500" />
              {t.form.section4Title}
            </h2>
            <span className="text-xs text-neutral-400">
              {photoUrl ? (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> {t.form.photoSelected}
                </span>
              ) : (
                isBn ? 'ঐচ্ছিক · ক্যামেরা বা গ্যালারি' : 'Optional · Camera or Gallery'
              )}
            </span>
          </div>

          {/* Hidden File & Camera Input Handlers */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <input
            ref={mobileCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileUpload}
          />

          {/* Live Webcam Modal / Overlay if active */}
          {isCapturingWebcam && (
            <div className="mb-5 rounded-xl border border-amber-500/40 bg-neutral-950 p-4 relative shadow-2xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-800">
                <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <Camera className="h-4 w-4 text-amber-400 animate-pulse" />
                  {isBn ? 'লাইভ ক্যামেরা ভিউফাইন্ডার' : 'Live Camera Viewfinder'}
                </span>
                <button
                  type="button"
                  onClick={stopCameraStream}
                  className="rounded-lg p-1 text-neutral-400 hover:text-white hover:bg-neutral-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-video max-h-72 w-full overflow-hidden rounded-lg bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={captureWebcamSnapshot}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2.5 text-xs font-bold text-neutral-950 shadow-lg shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 active:scale-95 transition-all cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  {isBn ? 'ছবি স্ন্যাপশট নিন' : 'Take Snapshot'}
                </button>
                <button
                  type="button"
                  onClick={stopCameraStream}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs text-neutral-300 hover:text-white"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* Attached Photo Preview */}
          {photoUrl ? (
            <div className="mb-5 rounded-xl border border-amber-500/30 bg-neutral-950/80 p-4">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-amber-500/40 bg-neutral-900 shadow-md group">
                  <img
                    src={photoUrl}
                    alt="Haircut style preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[10px] text-white font-medium bg-black/60 px-2 py-0.5 rounded">
                      {isBn ? 'প্রিভিউ' : 'Preview'}
                    </span>
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                      <Check className="h-3 w-3" />
                      {t.form.photoSelected}
                    </span>
                    <span className="text-xs text-neutral-400 font-mono">
                      (JPEG · Auto-Compressed)
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300">
                    {t.form.photoCompressedNote}
                  </p>
                  
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-amber-500/50 hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3 text-amber-400" />
                      <span>{t.form.retakePhoto}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/60 hover:text-red-200 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3 text-red-400" />
                      <span>{t.form.removePhoto}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Upload & Snapshot Action Cards */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option A: Direct Camera Snapshot */}
                <button
                  type="button"
                  onClick={startWebcam}
                  className="group relative flex items-center gap-3.5 rounded-xl border border-neutral-800 bg-neutral-950/80 p-4 text-left hover:border-amber-500/50 hover:bg-neutral-900 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500/20 transition-colors">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-neutral-100 group-hover:text-amber-300 transition-colors">
                      {t.form.takePhotoCamera}
                    </h4>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {isBn ? 'ক্যামেরা চালু করে হেয়ারকাটের ছবি তুলুন' : 'Live webcam or smartphone camera'}
                    </p>
                  </div>
                </button>

                {/* Option B: Gallery File Upload */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative flex items-center gap-3.5 rounded-xl border border-neutral-800 bg-neutral-950/80 p-4 text-left hover:border-amber-500/50 hover:bg-neutral-900 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500/20 transition-colors">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-neutral-100 group-hover:text-amber-300 transition-colors">
                      {t.form.uploadFromGallery}
                    </h4>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {isBn ? 'ডিভাইসের গ্যালারি বা ফোল্ডার থেকে ফাইল বেছে নিন' : 'PNG, JPG, WEBP from your device'}
                    </p>
                  </div>
                </button>
              </div>

              {cameraError && (
                <p className="text-xs text-amber-400 bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5">
                  {cameraError}
                </p>
              )}

              {/* Option C: Quick Style Presets for Fast Billing */}
              <div className="pt-2">
                <label className="block text-xs font-medium text-neutral-400 mb-2">
                  {t.form.quickStylePresets}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {STYLE_PRESETS.map((preset) => {
                    const presetLabel = t.form.stylePresets[preset.nameKey];
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPhotoUrl(preset.url)}
                        className="group flex flex-col items-center rounded-xl border border-neutral-800 bg-neutral-950/70 p-2 hover:border-amber-500/50 hover:bg-neutral-900 transition-all cursor-pointer"
                      >
                        <div className="h-16 w-full overflow-hidden rounded-lg bg-neutral-900 mb-2 border border-neutral-800/80 group-hover:border-amber-500/30">
                          <img
                            src={preset.url}
                            alt={presetLabel}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-neutral-300 group-hover:text-amber-300 text-center line-clamp-1 w-full">
                          {presetLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-lg border border-neutral-800 px-4 py-2.5 text-xs font-medium text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            {t.form.cancelBtn}
          </button>

          <div className="flex w-full sm:w-auto items-center gap-3">
            <button
              type="button"
              disabled={!isManager}
              onClick={() => handleSubmit(false)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-amber-300 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
              title={!isManager ? t.auth.readOnlyNotice : undefined}
            >
              <Check className="h-4 w-4 text-amber-400" />
              {t.form.submitBtn}
            </button>

            <button
              type="button"
              disabled={!isManager}
              onClick={() => handleSubmit(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-2.5 text-xs font-bold text-neutral-950 shadow-lg shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
              title={!isManager ? t.auth.readOnlyNotice : undefined}
            >
              <Printer className="h-4 w-4" />
              {t.form.submitAndPrintBtn}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
