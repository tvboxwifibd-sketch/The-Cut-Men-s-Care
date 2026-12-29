/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Language, VisitRecord, ServicePackage, Stylist, Client, AuthUser } from './types';
import { initialPackages, initialStylists, initialVisitRecords, deriveClientsFromRecords } from './data/initialData';
import { Navbar } from './components/Navbar';
import { BillingForm } from './components/BillingForm';
import { ClientDatabaseView } from './components/ClientDatabaseView';
import { PackageCatalogView } from './components/PackageCatalogView';
import { StylistPerformanceView } from './components/StylistPerformanceView';
import { ReceiptModal } from './components/ReceiptModal';
import { ExportSyncModal } from './components/ExportSyncModal';
import { DashboardView } from './components/DashboardView';
import { LoginPage } from './components/LoginPage';
import { Footer } from './components/Footer';

export default function App() {
  // Authentication State with Persistence
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('the_cut_auth_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return null;
  });

  // Theme & Language
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('the_cut_lang') as Language) || 'bn';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('the_cut_theme');
    return saved !== null ? saved === 'dark' : true;
  });

  // Active View Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'database' | 'packages' | 'stylists' | 'reports'>('dashboard');


  // Primary Data State with LocalStorage Persistence
  const [packages, setPackages] = useState<ServicePackage[]>(() => {
    const saved = localStorage.getItem('the_cut_packages');
    if (saved) {
      try {
        const parsed: ServicePackage[] = JSON.parse(saved);
        return parsed.map((pkg) => {
          if (!pkg.photoUrl) {
            const initMatch = initialPackages.find((p) => p.id === pkg.id);
            if (initMatch?.photoUrl) {
              return { ...pkg, photoUrl: initMatch.photoUrl };
            }
          }
          return pkg;
        });
      } catch (e) { /* ignore */ }
    }
    return initialPackages;
  });

  const [stylists, setStylists] = useState<Stylist[]>(() => {
    const saved = localStorage.getItem('the_cut_stylists');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return initialStylists;
  });

  const [records, setRecords] = useState<VisitRecord[]>(() => {
    const saved = localStorage.getItem('the_cut_records');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If stored records do not yet have the VIP loyalty records (visit-118+), merge them
          if (!parsed.some((r: VisitRecord) => r.id === 'visit-118')) {
            const extraVipVisits = initialVisitRecords.filter((r) => r.id >= 'visit-118');
            const merged = [...parsed, ...extraVipVisits];
            localStorage.setItem('the_cut_records', JSON.stringify(merged));
            return merged;
          }
          return parsed;
        }
      } catch (e) { /* ignore */ }
    }
    return initialVisitRecords;
  });

  // Modals state
  const [receiptRecord, setReceiptRecord] = useState<VisitRecord | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [preselectedClient, setPreselectedClient] = useState<Client | null>(null);

  // Sync clients derived from visit records
  const clients = useMemo(() => {
    return deriveClientsFromRecords(records);
  }, [records]);

  // Sync Theme to HTML classList
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('the_cut_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Sync Lang
  useEffect(() => {
    localStorage.setItem('the_cut_lang', lang);
  }, [lang]);

  // Sync Data
  useEffect(() => {
    localStorage.setItem('the_cut_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('the_cut_packages', JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem('the_cut_stylists', JSON.stringify(stylists));
  }, [stylists]);

  // Save new client visit record
  const handleSaveRecord = (
    recordData: Omit<VisitRecord, 'id' | 'createdAt'>,
    printAfter: boolean
  ) => {
    const todayStr = recordData.date.replace(/-/g, '');
    const newId = `INV-${todayStr}-${Math.floor(100 + Math.random() * 900)}`;

    const newRecord: VisitRecord = {
      ...recordData,
      id: newId,
      createdAt: Date.now(),
    };

    setRecords((prev) => [newRecord, ...prev]);

    if (printAfter) {
      setReceiptRecord(newRecord);
    }
  };

  // Delete Record
  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  // Update Package (Price and/or Photo)
  const handleUpdatePackage = (pkgId: string, updates: Partial<ServicePackage>) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, ...updates } : p))
    );
  };

  const handleUpdatePackagePrice = (pkgId: string, newPrice: number) => {
    handleUpdatePackage(pkgId, { price: newPrice });
  };

  // Add Stylist
  const handleAddStylist = (newStylistData: Omit<Stylist, 'id' | 'joinedDate'>) => {
    const newStylist: Stylist = {
      ...newStylistData,
      id: `stylist-${Date.now()}`,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setStylists((prev) => [...prev, newStylist]);
  };

  // Reset Demo Data
  const handleResetDemoData = () => {
    setRecords(initialVisitRecords);
    setPackages(initialPackages);
    setStylists(initialStylists);
    localStorage.removeItem('the_cut_records');
    localStorage.removeItem('the_cut_packages');
    localStorage.removeItem('the_cut_stylists');
  };

  // Restore Backup
  const handleRestoreBackup = (data: {
    records: VisitRecord[];
    packages?: ServicePackage[];
    stylists?: Stylist[];
  }) => {
    if (data.records) setRecords(data.records);
    if (data.packages) setPackages(data.packages);
    if (data.stylists) setStylists(data.stylists);
  };

  // Quick action from client history modal
  const handleQuickNewVisit = (client: Client) => {
    if (currentUser?.role === 'employee') return;
    setPreselectedClient(client);
    setActiveTab('entry');
  };

  // Quick book package from package catalog
  const handleQuickBookPackage = (_pkgId: string) => {
    if (currentUser?.role === 'employee') return;
    setActiveTab('entry');
  };

  // Quick bill for specific stylist
  const handleQuickNewVisitWithStylist = (_stylistId: string) => {
    if (currentUser?.role === 'employee') return;
    setActiveTab('entry');
  };

  // Auth Handlers
  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    localStorage.setItem('the_cut_auth_user', JSON.stringify(user));
    if (user.role === 'employee' && activeTab === 'entry') {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('the_cut_auth_user');
    setActiveTab('dashboard');
  };

  // 1st Landing Page Authentication Gate
  if (!currentUser) {
    return (
      <LoginPage
        onLogin={handleLogin}
        lang={lang}
        setLang={setLang}
        isDark={isDark}
        setIsDark={setIsDark}
      />
    );
  }

  const isManager = currentUser.role === 'manager';

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-neutral-950 text-neutral-100' : 'bg-neutral-100 text-neutral-900'} flex flex-col font-sans transition-colors duration-200`}>
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={lang}
        setLang={setLang}
        isDark={isDark}
        setIsDark={setIsDark}
        onOpenNewEntry={() => {
          if (isManager) setActiveTab('entry');
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main View Area */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <DashboardView
            records={records}
            packages={packages}
            stylists={stylists}
            lang={lang}
            onQuickNewEntry={() => {
              if (isManager) setActiveTab('entry');
            }}
            userRole={currentUser.role}
          />
        )}

        {activeTab === 'entry' && (
          <BillingForm
            packages={packages}
            stylists={stylists}
            clients={clients}
            lang={lang}
            onSaveRecord={handleSaveRecord}
            preselectedClient={preselectedClient}
            onClearPreselected={() => setPreselectedClient(null)}
            userRole={currentUser.role}
          />
        )}

        {activeTab === 'database' && (
          <ClientDatabaseView
            records={records}
            clients={clients}
            stylists={stylists}
            packages={packages}
            lang={lang}
            onOpenReceipt={(rec) => setReceiptRecord(rec)}
            onDeleteRecord={handleDeleteRecord}
            onQuickNewVisit={handleQuickNewVisit}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            userRole={currentUser.role}
          />
        )}

        {activeTab === 'packages' && (
          <PackageCatalogView
            packages={packages}
            lang={lang}
            onUpdatePackage={handleUpdatePackage}
            onUpdatePackagePrice={handleUpdatePackagePrice}
            onQuickBookPackage={handleQuickBookPackage}
            userRole={currentUser.role}
          />
        )}

        {activeTab === 'stylists' && (
          <StylistPerformanceView
            stylists={stylists}
            records={records}
            lang={lang}
            onAddStylist={handleAddStylist}
            onQuickNewVisitWithStylist={handleQuickNewVisitWithStylist}
            userRole={currentUser.role}
          />
        )}

        {activeTab === 'reports' && (
          <div className="py-6">
            <ClientDatabaseView
              records={records}
              clients={clients}
              stylists={stylists}
              packages={packages}
              lang={lang}
              onOpenReceipt={(rec) => setReceiptRecord(rec)}
              onDeleteRecord={handleDeleteRecord}
              onQuickNewVisit={handleQuickNewVisit}
              onOpenExportModal={() => setIsExportModalOpen(true)}
              userRole={currentUser.role}
            />
            {/* Auto open export options on this tab */}
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-lg hover:from-emerald-500 hover:to-emerald-600 transition-all cursor-pointer"
              >
                📊 {lang === 'bn' ? 'গুগল শিট / এক্সেল এক্সপোর্ট প্যানেল খুলুন' : 'Open Google Sheets / Excel Export Panel'}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Professional Multi-Column Salon Footer with Branch Info, Contact & Social Media */}
      <Footer 
        lang={lang} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser} 
      />

      {/* Cash Memo / Receipt Slip Modal */}
      {receiptRecord && (
        <ReceiptModal
          record={receiptRecord}
          lang={lang}
          onClose={() => setReceiptRecord(null)}
        />
      )}

      {/* Google Sheets / CSV Export Modal */}
      {isExportModalOpen && (
        <ExportSyncModal
          records={records}
          packages={packages}
          stylists={stylists}
          lang={lang}
          onClose={() => setIsExportModalOpen(false)}
          onResetDemoData={handleResetDemoData}
          onRestoreBackup={handleRestoreBackup}
        />
      )}

      {/* Vercel Speed Insights */}
      <SpeedInsights />

    </div>
  );
}
