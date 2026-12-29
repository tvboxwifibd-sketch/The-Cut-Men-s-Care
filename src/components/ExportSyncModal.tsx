import React, { useState } from 'react';
import { VisitRecord, ServicePackage, Stylist, Language } from '../types';
import { translations, toBengaliNumber } from '../utils/translations';
import { exportRecordsToCsv, copyForGoogleSheets, exportJsonBackup } from '../utils/exportUtils';
import { 
  FileSpreadsheet, 
  Download, 
  Copy, 
  Check, 
  Database, 
  RotateCcw, 
  X, 
  ExternalLink,
  ShieldAlert,
  Unlink
} from 'lucide-react';

interface ExportSyncModalProps {
  records: VisitRecord[];
  packages: ServicePackage[];
  stylists: Stylist[];
  lang: Language;
  onClose: () => void;
  onResetDemoData: () => void;
  onRestoreBackup: (data: { records: VisitRecord[]; packages: ServicePackage[]; stylists: Stylist[] }) => void;
}

export const ExportSyncModal: React.FC<ExportSyncModalProps> = ({
  records,
  packages,
  stylists,
  lang,
  onClose,
  onResetDemoData,
  onRestoreBackup,
}) => {
  const t = translations[lang];
  const isBn = lang === 'bn';
  const [copySuccess, setCopySuccess] = useState(false);
  const [disconnectNotice, setDisconnectNotice] = useState(false);

  const handleCopySheets = async () => {
    const ok = await copyForGoogleSheets(records, lang);
    if (ok) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }
  };

  const handleManualDisconnect = () => {
    try {
      navigator.clipboard.writeText('');
    } catch {
      // ignore
    }
    setCopySuccess(false);
    setDisconnectNotice(true);
    setTimeout(() => setDisconnectNotice(false), 3000);
  };

  const handleDownloadCsv = () => {
    exportRecordsToCsv(records, lang);
  };

  const handleExportJson = () => {
    exportJsonBackup({ records, packages, stylists });
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.records && Array.isArray(parsed.records)) {
          onRestoreBackup(parsed);
          alert(isBn ? 'ডাটাবেজ সফলভাবে রিস্টোর হয়েছে!' : 'Database successfully restored!');
          onClose();
        } else {
          alert(isBn ? 'ভুল ফরম্যাটের ফাইল!' : 'Invalid backup file structure!');
        }
      } catch (err) {
        alert(isBn ? 'ফাইল পড়তে সমস্যা হয়েছে!' : 'Failed to read backup file!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-neutral-800 pb-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-neutral-100">
                {t.export.title}
              </h3>
              <p className="text-xs text-neutral-400">
                {t.export.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 hover:text-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Google Sheets Step Guide */}
        <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-xs">
          <h4 className="font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
            <ExternalLink className="h-4 w-4" />
            {t.export.instructionHeader}
          </h4>
          <ol className="space-y-1 text-neutral-300">
            <li>{t.export.step1}</li>
            <li>{t.export.step2}</li>
            <li>{t.export.step3}</li>
          </ol>
        </div>

        {/* Primary Export Actions */}
        <div className="space-y-3 mb-6">
          {/* Action 1: Copy for Google Sheets */}
          <button
            type="button"
            onClick={handleCopySheets}
            className={`w-full flex items-center justify-between rounded-xl border p-3.5 transition-all ${
              copySuccess
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                : 'border-emerald-500/40 bg-neutral-900 text-neutral-100 hover:bg-neutral-800 hover:border-emerald-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <Copy className="h-4 w-4 text-emerald-400" />
              <div className="text-left">
                <span className="text-xs font-bold block">{t.export.copySheets}</span>
                <span className="text-[11px] text-neutral-400">
                  {isBn ? `${toBengaliNumber(records.length)} টি রো ক্লিপবোর্ডে কপি হবে` : `${records.length} rows ready to paste`}
                </span>
              </div>
            </div>
            {copySuccess ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <Check className="h-4 w-4" /> {isBn ? 'কপি হয়েছে!' : 'Copied!'}
              </span>
            ) : (
              <span className="text-xs font-semibold text-emerald-400">Ctrl + C</span>
            )}
          </button>

          {/* Action 2: Download CSV */}
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="w-full flex items-center justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-neutral-100 hover:border-amber-500/40 hover:bg-neutral-800 transition-all"
          >
            <div className="flex items-center gap-3">
              <Download className="h-4 w-4 text-amber-400" />
              <div className="text-left">
                <span className="text-xs font-bold block">{t.export.downloadCsv}</span>
                <span className="text-[11px] text-neutral-400">
                  {isBn ? 'বাংলা ফন্ট সহ সরাসরি Excel ও Google Sheets সাপোর্টেড' : 'UTF-8 BOM formatted for Excel & Sheets'}
                </span>
              </div>
            </div>
            <span className="font-mono text-xs text-neutral-400">.CSV</span>
          </button>

          {/* Action 3: Manual Disconnect Button */}
          <button
            type="button"
            onClick={handleManualDisconnect}
            className="w-full flex items-center justify-between rounded-xl border border-red-500/30 bg-red-950/20 p-3.5 text-neutral-100 hover:border-red-500/60 hover:bg-red-950/40 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20 text-red-400 group-hover:bg-red-500/30">
                <Unlink className="h-4 w-4" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block text-red-300">{t.export.disconnectSync}</span>
                <span className="text-[11px] text-neutral-400">
                  {isBn ? 'সক্রিয় ক্লিপবোর্ড বাফার অবিলম্বে বিচ্ছিন্ন ও ক্লিয়ার করুন' : 'Clear sync clipboard buffer and disconnect export session'}
                </span>
              </div>
            </div>
            <span className="rounded-md border border-red-500/40 bg-red-900/40 px-2 py-1 text-[11px] font-semibold text-red-300">
              {isBn ? 'ডিসকানেক্ট' : 'Disconnect'}
            </span>
          </button>

          {/* Disconnect Feedback Banner */}
          {disconnectNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-300 shadow-sm animate-fadeIn">
              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t.export.disconnectSuccess}</span>
            </div>
          )}
        </div>

        {/* Database Backup & Maintenance */}
        <div className="border-t border-neutral-800/80 pt-4 space-y-3">
          <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider block">
            {isBn ? 'ডাটাবেজ ব্যাকআপ ও নিয়ন্ত্রণ' : 'Database Backup & Controls'}
          </span>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 py-2 text-neutral-300 hover:bg-neutral-800 hover:text-amber-400"
            >
              <Database className="h-3.5 w-3.5 text-amber-400" />
              <span>{t.export.backupJson}</span>
            </button>

            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 py-2 text-neutral-300 hover:bg-neutral-800 hover:text-amber-400">
              <Download className="h-3.5 w-3.5 rotate-180 text-emerald-400" />
              <span>{t.export.restoreJson}</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileRestore}
                className="hidden"
              />
            </label>
          </div>

          {/* Reset Demo Data Button */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                if (confirm(isBn ? 'আপনি কি ডেমো ডাটা রিসেট করতে চান?' : 'Reset to default demo data?')) {
                  onResetDemoData();
                  onClose();
                }
              }}
              className="text-[11px] text-neutral-500 hover:text-red-400 transition-colors inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              {t.export.resetDemo}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
