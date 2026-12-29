import React, { useState, useRef } from 'react';
import { ServicePackage, Language, UserRole } from '../types';
import { translations, formatCurrency } from '../utils/translations';
import { 
  Sparkles, 
  Check, 
  Edit2, 
  Scissors, 
  Shield, 
  Camera, 
  Upload, 
  Link as LinkIcon, 
  X, 
  Trash2, 
  RotateCcw,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';

interface PackageCatalogViewProps {
  packages: ServicePackage[];
  lang: Language;
  onUpdatePackage?: (pkgId: string, updates: Partial<ServicePackage>) => void;
  onUpdatePackagePrice: (pkgId: string, newPrice: number) => void;
  onQuickBookPackage: (pkgId: string) => void;
  userRole?: UserRole;
}

const CURATED_PACKAGE_PRESETS = [
  {
    id: 'preset-cut-shave',
    nameBn: 'ক্লাসিক কাট ও সেভিং',
    nameEn: 'Classic Cut & Shave',
    url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'preset-spa-color',
    nameBn: 'হেয়ার স্পা ও কালার',
    nameEn: 'Hair Spa & Color Care',
    url: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'preset-groom-lux',
    nameBn: 'রয়্যাল গ্রুম স্পেশাল',
    nameEn: 'Royal Groom Luxury',
    url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'preset-scissor',
    nameBn: 'আর্টিসান সিজার স্টাইল',
    nameEn: 'Artisan Scissor Styling',
    url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'preset-beard-taper',
    nameBn: 'বিয়ার্ড স্কাল্পট ও টেপার',
    nameEn: 'Beard Sculpt & Taper',
    url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
  },
];

export const PackageCatalogView: React.FC<PackageCatalogViewProps> = ({
  packages,
  lang,
  onUpdatePackage,
  onUpdatePackagePrice,
  onQuickBookPackage,
  userRole = 'manager',
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const isManager = userRole === 'manager';

  // Modal Editing State
  const [editingPkg, setEditingPkg] = useState<ServicePackage | null>(null);
  const [modalPrice, setModalPrice] = useState<number>(0);
  const [modalPhotoUrl, setModalPhotoUrl] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>('');
  const [successToast, setSuccessToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Open Edit Modal
  const handleStartEdit = (pkg: ServicePackage) => {
    setEditingPkg(pkg);
    setModalPrice(pkg.price);
    setModalPhotoUrl(pkg.photoUrl || '');
    setUrlInput(pkg.photoUrl || '');
  };

  // Close Modal
  const handleCloseModal = () => {
    setEditingPkg(null);
    setModalPrice(0);
    setModalPhotoUrl('');
    setUrlInput('');
  };

  // Compress image before storage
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
      setModalPhotoUrl(compressed);
      setUrlInput('');
    } catch {
      alert(isBn ? 'ছবি লোড করতে সমস্যা হয়েছে' : 'Failed to process image');
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      setModalPhotoUrl(urlInput.trim());
    }
  };

  const handleSavePackageChanges = () => {
    if (!editingPkg) return;
    const cleanPrice = Math.max(0, Number(modalPrice) || editingPkg.price);
    const cleanPhoto = modalPhotoUrl.trim() || undefined;

    if (onUpdatePackage) {
      onUpdatePackage(editingPkg.id, {
        price: cleanPrice,
        photoUrl: cleanPhoto,
      });
    } else {
      onUpdatePackagePrice(editingPkg.id, cleanPrice);
    }

    setSuccessToast(true);
    setTimeout(() => {
      setSuccessToast(false);
      handleCloseModal();
    }, 1200);
  };

  return (
    <div className="space-y-6 py-4 sm:py-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-100">
              {t.packages.title}
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-neutral-400">
            {t.packages.subtitle}
          </p>
        </div>

        {isManager && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-amber-400/90 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <Camera className="h-3 w-3 text-amber-400" />
              <span>{isBn ? 'ম্যানেজার ফটো কন্ট্রোল সক্রিয়' : 'Manager Photo Controls Active'}</span>
            </span>
          </div>
        )}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {packages.map((pkg) => {
          return (
            <div
              key={pkg.id}
              className={`group rounded-2xl border overflow-hidden backdrop-blur-sm transition-all duration-300 flex flex-col justify-between ${
                pkg.category === 'bridal'
                  ? 'border-amber-500/60 bg-gradient-to-b from-neutral-900/90 via-neutral-900/95 to-amber-950/25 shadow-xl shadow-amber-950/20 ring-1 ring-amber-500/30'
                  : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700 hover:shadow-lg'
              }`}
            >
              <div>
                {/* 16:9 Cinematic Photo Banner */}
                <div className="relative aspect-16/9 w-full overflow-hidden bg-neutral-950 border-b border-neutral-800/80">
                  {pkg.photoUrl ? (
                    <img
                      src={pkg.photoUrl}
                      alt={isBn ? pkg.nameBn : pkg.nameEn}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 to-neutral-950 text-neutral-600">
                      <ImageIcon className="h-10 w-10 text-neutral-700" />
                      <span className="text-xs text-neutral-500 mt-2">{t.table.noPhoto}</span>
                    </div>
                  )}

                  {/* Gradient Scrim for Legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-black/30 pointer-events-none" />

                  {/* Top Overlay Badge & Manager Edit Trigger */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <div>
                      {pkg.category === 'bridal' ? (
                        <span className="rounded-full bg-amber-500/90 backdrop-blur-md px-3 py-1 text-[11px] font-extrabold text-neutral-950 shadow-md flex items-center gap-1">
                          <Sparkles className="h-3 w-3 fill-neutral-950" />
                          <span>{t.packages.luxuryBadge}</span>
                        </span>
                      ) : pkg.isCustom ? (
                        <span className="rounded-full bg-neutral-900/85 border border-neutral-700 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-medium text-neutral-300">
                          {t.packages.customBadge}
                        </span>
                      ) : (
                        <span className="rounded-full bg-neutral-900/85 border border-amber-500/40 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          {t.packages.standardBadge}
                        </span>
                      )}
                    </div>

                    {isManager && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(pkg)}
                        title={t.packages.editPackage}
                        className="rounded-xl border border-white/20 bg-black/60 backdrop-blur-md p-2 text-white hover:bg-amber-500 hover:text-neutral-950 hover:border-amber-400 transition-all shadow-md active:scale-95 cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Bottom Overlay Title & Price */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between z-10">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white drop-shadow-md tracking-tight">
                        {isBn ? pkg.nameBn : pkg.nameEn}
                      </h3>
                      <p className="text-xs text-neutral-300/95 drop-shadow line-clamp-1 mt-0.5">
                        {isBn ? pkg.descriptionBn : pkg.descriptionEn}
                      </p>
                    </div>

                    <div className="text-right shrink-0 ml-3">
                      <span className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-400 drop-shadow-md">
                        {formatCurrency(pkg.price, lang)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Package Details & Included Services */}
                <div className="p-5">
                  <div className="border-t border-neutral-800/80 pt-3">
                    <h4 className="text-xs font-semibold text-neutral-300 mb-3 flex items-center gap-1.5">
                      <Scissors className="h-3.5 w-3.5 text-amber-500" />
                      <span>{t.packages.includedServices}</span>
                    </h4>
                    <ul className="space-y-2">
                      {(isBn ? pkg.servicesBn : pkg.servicesEn).map((srv, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-neutral-300 leading-relaxed">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 mt-0.5 border border-amber-500/30">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="px-5 pb-5 pt-3 border-t border-neutral-800/60 flex items-center justify-between">
                <span className="text-[11px] text-neutral-500">
                  {pkg.isCustom ? (isBn ? 'কাস্টম রেট প্রযোজ্য' : 'Flexible Rate') : (isBn ? 'স্থায়ী প্যাকেজ রেট' : 'Fixed Rate')}
                </span>

                {isManager ? (
                  <button
                    type="button"
                    onClick={() => onQuickBookPackage(pkg.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-4 py-2 text-xs transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer"
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    <span>{isBn ? 'এই প্যাকেজে নতুন বিল' : 'Select for New Bill'}</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-sky-400/80 font-mono flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    {isBn ? 'শুধুমাত্র দর্শন' : 'View Only'}
                  </span>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Manager Edit Package & Photo Modal */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                  <Edit2 className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-neutral-100">
                    {t.packages.editPackage}: {isBn ? editingPkg.nameBn : editingPkg.nameEn}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    {isBn ? 'মূল্য এবং ব্যানার ছবি পরিবর্তন করুন' : 'Update package price and showcase photo'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-900 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {/* Success Toast */}
            {successToast && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-2.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{t.packages.photoUpdatedSuccess}</span>
              </div>
            )}

            <div className="space-y-4">
              
              {/* Field 1: Package Price */}
              <div>
                <label className="block text-xs font-semibold text-neutral-200 mb-1.5">
                  {t.packages.price} (BDT) <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm font-display text-neutral-500">৳</span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={modalPrice || ''}
                    onChange={(e) => setModalPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-900 pl-8 pr-3 py-2 text-sm font-mono font-bold text-amber-400 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Field 2: Photo Preview */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-neutral-200">
                    {t.packages.packagePhoto}
                  </label>
                  {modalPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setModalPhotoUrl('');
                        setUrlInput('');
                      }}
                      className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>ছবি মুছুন</span>
                    </button>
                  )}
                </div>

                {/* Preview Box */}
                <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 flex items-center justify-center mb-3 group">
                  {modalPhotoUrl ? (
                    <img
                      src={modalPhotoUrl}
                      alt="Package Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4">
                      <ImageIcon className="h-8 w-8 text-neutral-600 mx-auto mb-1" />
                      <p className="text-xs text-neutral-400">কোনো ছবি সিলেক্ট করা নেই</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons: Gallery Upload & URL Input */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 py-2.5 text-xs font-semibold text-neutral-200 hover:border-amber-500/50 hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    <Upload className="h-4 w-4 text-amber-400" />
                    <span>{t.packages.chooseFromGallery}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <LinkIcon className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-500" />
                      <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder={t.packages.urlPlaceholder}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-900 pl-8 pr-3 py-1.5 text-xs text-neutral-100 placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="rounded-lg bg-neutral-800 hover:bg-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors"
                    >
                      {isBn ? 'প্রয়োগ' : 'Apply'}
                    </button>
                  </div>
                </div>

                {/* Field 3: Curated Presets Bar */}
                <div className="pt-3">
                  <label className="block text-[11px] font-medium text-neutral-400 mb-2">
                    {t.packages.quickPresets}
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {CURATED_PACKAGE_PRESETS.map((preset) => {
                      const isSelected = modalPhotoUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setModalPhotoUrl(preset.url);
                            setUrlInput(preset.url);
                          }}
                          className={`group flex flex-col items-center rounded-lg border p-1 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-amber-500 bg-amber-500/20 ring-1 ring-amber-400'
                              : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'
                          }`}
                        >
                          <div className="h-10 w-full overflow-hidden rounded bg-neutral-950 mb-1">
                            <img src={preset.url} alt="" className="h-full w-full object-cover" />
                          </div>
                          <span className="text-[10px] text-neutral-300 truncate w-full text-center">
                            {isBn ? preset.nameBn : preset.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-between border-t border-neutral-800 pt-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-xs text-neutral-400 hover:text-neutral-200"
              >
                {t.packages.cancel}
              </button>

              <button
                type="button"
                onClick={handleSavePackageChanges}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2 text-xs font-bold text-neutral-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 active:scale-95 transition-all cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{t.packages.saveChanges}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
