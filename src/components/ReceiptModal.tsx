import React, { useState } from 'react';
import { VisitRecord, Language } from '../types';
import { translations, formatCurrency, formatDateDisplay } from '../utils/translations';
import { Printer, Copy, Check, Scissors, Star, X } from 'lucide-react';
import brandLogo from '../assets/images/regenerated_image_1793668986256.jpg';

interface ReceiptModalProps {
  record: VisitRecord;
  lang: Language;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  record,
  lang,
  onClose,
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyWhatsApp = () => {
    const text = `
✂️ *The Cut Men's Care* (ESTD. 2026)
----------------------------------
📄 *ক্যাশ মেমো / ইনভয়েস:* #${record.id}
🪪 *ক্লায়েন্ট আইডি (Client ID):* ${record.clientIdCode || 'CMC-001'}
📅 *তারিখ:* ${formatDateDisplay(record.date, lang)} (${record.time})
👤 *গ্রাহকের নাম:* ${record.clientName}
📱 *মোবাইল:* ${record.clientPhone}
----------------------------------
💈 *সেবা:* ${isBn ? record.packageNameBn : record.packageNameEn}
(${isBn ? record.servicesBn : record.servicesEn})
${record.discount && record.discount > 0 ? `🏷️ *মূল্য:* ${formatCurrency(record.subtotal || record.amountPaid + record.discount, lang)} | *ছাড়:* -${formatCurrency(record.discount, lang)}\n` : ''}💵 *মোট বিল:* ${formatCurrency(record.amountPaid, lang)} (পরিশোধিত)
💇‍♂️ *দায়িত্বরত কর্মী:* ${isBn ? record.stylistNameBn : record.stylistNameEn}
⭐ *গ্রাহক রেটিং:* ${record.rating}/5
----------------------------------
✨ The Cut Men's Care-এ আসার জন্য ধন্যবাদ!
পরিপাটি থাকুন, সুন্দর থাকুন।
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
        
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
            {t.receipt.title}
          </span>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div
          id="printable-receipt"
          className="rounded-xl border border-neutral-800 bg-neutral-900/90 p-5 text-neutral-100 font-sans shadow-inner"
        >
          {/* Logo & Header */}
          <div className="text-center pb-4 border-b border-dashed border-neutral-700">
            <div className="mx-auto mb-2 h-14 w-14 overflow-hidden rounded-full border border-amber-500/40 p-0.5">
              <img
                src={brandLogo}
                alt="The Cut Men's Care Logo"
                className="h-full w-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 className="font-display text-lg font-bold tracking-tight text-amber-400">
              The Cut Men&apos;s Care
            </h2>
            <p className="text-[11px] text-neutral-400">
              SALON & BARBER SHOP · ESTD. 2026
            </p>
          </div>

          {/* Invoice Meta */}
          <div className="my-3 space-y-1.5 text-xs border-b border-dashed border-neutral-700 pb-3">
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.receipt.invoiceNo}:</span>
              <span className="font-mono font-semibold text-neutral-200">#{record.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.form.clientId}:</span>
              <span className="font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-[11px]">
                {record.clientIdCode || 'CMC-001'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.receipt.date}:</span>
              <span className="font-mono text-neutral-200">{formatDateDisplay(record.date, lang)} ({record.time})</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.receipt.customer}:</span>
              <span className="font-medium text-neutral-100">{record.clientName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.receipt.phone}:</span>
              <span className="font-mono text-neutral-300">{record.clientPhone}</span>
            </div>
          </div>

          {/* Service Details & Price */}
          <div className="my-3 text-xs border-b border-dashed border-neutral-700 pb-3">
            <div className="flex justify-between font-semibold text-neutral-200 mb-1">
              <span>{isBn ? record.packageNameBn : record.packageNameEn}</span>
              <span className="font-mono text-amber-400">{formatCurrency(record.amountPaid, lang)}</span>
            </div>
            <p className="text-[11px] text-neutral-400">
              {isBn ? record.servicesBn : record.servicesEn}
            </p>
            {record.notes && (
              <p className="text-[10px] text-neutral-500 italic mt-1">
                Note: {record.notes}
              </p>
            )}
          </div>

          {/* Total & Payment */}
          <div className="my-3 space-y-1.5 text-xs border-b border-dashed border-neutral-700 pb-3">
            {record.discount !== undefined && record.discount > 0 && (
              <>
                <div className="flex justify-between text-neutral-400">
                  <span>{t.receipt.subtotal}:</span>
                  <span className="font-mono text-neutral-300">
                    {formatCurrency(record.subtotal || record.amountPaid + record.discount, lang)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>{t.receipt.discount}:</span>
                  <span className="font-mono">- {formatCurrency(record.discount, lang)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-sm font-bold">
              <span className="text-neutral-100">{t.receipt.total}:</span>
              <span className="font-mono text-amber-400">{formatCurrency(record.amountPaid, lang)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-emerald-400">
              <span>{t.receipt.paid}:</span>
              <span>✓ {formatCurrency(record.amountPaid, lang)}</span>
            </div>
          </div>

          {/* Staff & Satisfaction */}
          <div className="my-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-400">{t.receipt.servedBy}:</span>
              <span className="font-medium text-amber-300">
                {isBn ? record.stylistNameBn : record.stylistNameEn}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-neutral-400">{t.receipt.customerRating}:</span>
              <span className="flex items-center gap-0.5 text-amber-400 font-mono text-xs font-bold">
                {Array.from({ length: record.rating }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
                <span className="ml-1">({record.rating}/5)</span>
              </span>
            </div>
          </div>

          {/* Haircut & Style Snapshot (if attached) */}
          {record.photoUrl && (
            <div className="my-3 border-t border-dashed border-neutral-700 pt-3">
              <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                <span className="font-medium text-amber-300/90 flex items-center gap-1">
                  <Scissors className="h-3 w-3 text-amber-400" />
                  {isBn ? 'হেয়ারকাট ও স্টাইল স্ন্যাপশট:' : 'Haircut & Styling Snapshot:'}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">#VerifiedLook</span>
              </div>
              <div className="relative aspect-4/3 max-h-40 w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 flex items-center justify-center shadow-xs">
                <img
                  src={record.photoUrl}
                  alt="Client Haircut"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Footer Thank You */}
          <div className="mt-4 pt-3 border-t border-dashed border-neutral-700 text-center">
            <p className="text-xs font-medium text-amber-400/90">
              {t.receipt.thankYou}
            </p>
            <p className="text-[10px] text-neutral-400 mt-0.5">
              {t.receipt.revisitMsg}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 py-2.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-800 hover:text-amber-400 transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? (isBn ? 'কপি হয়েছে!' : 'Copied!') : t.receipt.copyText}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-2.5 text-xs font-bold text-neutral-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all active:scale-95"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.receipt.printBtn}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
