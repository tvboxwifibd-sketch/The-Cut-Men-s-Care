import { VisitRecord, Language } from '../types';
import { formatDateDisplay } from './translations';

export const exportRecordsToCsv = (records: VisitRecord[], lang: Language): void => {
  const isBn = lang === 'bn';
  const headers = isBn
    ? ['তারিখ (Date)', 'ক্লায়েন্ট আইডি (Client ID)', 'গ্রাহকের নাম (Client)', 'মোবাইল নম্বর', 'প্যাকেজ/সার্ভিস', 'মূল্য (Base Price)', 'ছাড় (Discount)', 'পরিশোধিত বিল (Net Paid)', 'দায়িত্বরত কর্মী (Employee)', 'রেটিং (Rating)', 'মন্তব্য (Notes)']
    : ['Date', 'Client ID', 'Client Name', 'Phone Number', 'Package / Service', 'Base Price (BDT)', 'Discount (BDT)', 'Net Paid (BDT)', 'Assigned Stylist', 'Rating (Stars)', 'Notes'];

  const rows = records.map((rec) => [
    formatDateDisplay(rec.date, 'en'),
    `"${(rec.clientIdCode || '').replace(/"/g, '""')}"`,
    `"${rec.clientName.replace(/"/g, '""')}"`,
    `"${rec.clientPhone}"`,
    `"${(isBn ? rec.packageNameBn : rec.packageNameEn).replace(/"/g, '""')}"`,
    rec.subtotal || (rec.discount ? rec.amountPaid + rec.discount : rec.amountPaid),
    rec.discount || 0,
    rec.amountPaid,
    `"${(isBn ? rec.stylistNameBn : rec.stylistNameEn).replace(/"/g, '""')}"`,
    `${rec.rating}/5`,
    `"${(rec.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const todayStr = new Date().toISOString().slice(0, 10);
  link.setAttribute('download', `the_cut_mens_care_database_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const copyForGoogleSheets = async (records: VisitRecord[], lang: Language): Promise<boolean> => {
  const isBn = lang === 'bn';
  const headers = isBn
    ? ['তারিখ (Date)\tক্লায়েন্ট আইডি (Client ID)\tগ্রাহকের নাম (Client)\tমোবাইল নম্বর\tপ্যাকেজ/সার্ভিস\tমূল্য (Base Price)\tছাড় (Discount)\tপরিশোধিত বিল (Net Paid)\tদায়িত্বরত কর্মী (Employee)\tরেটিং (Rating)\tমন্তব্য (Notes)']
    : ['Date\tClient ID\tClient Name\tPhone Number\tPackage / Service\tBase Price (BDT)\tDiscount (BDT)\tNet Paid (BDT)\tAssigned Stylist\tRating (Stars)\tNotes'];

  const rows = records.map((rec) => [
    formatDateDisplay(rec.date, 'en'),
    rec.clientIdCode || '',
    rec.clientName,
    rec.clientPhone,
    isBn ? rec.packageNameBn : rec.packageNameEn,
    rec.subtotal || (rec.discount ? rec.amountPaid + rec.discount : rec.amountPaid),
    rec.discount || 0,
    rec.amountPaid,
    isBn ? rec.stylistNameBn : rec.stylistNameEn,
    `${rec.rating} Stars`,
    rec.notes || '',
  ].join('\t'));

  const textToCopy = [headers, ...rows].join('\n');

  try {
    await navigator.clipboard.writeText(textToCopy);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
};

export const exportJsonBackup = (data: { records: VisitRecord[]; packages: any[]; stylists: any[] }): void => {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const todayStr = new Date().toISOString().slice(0, 10);
  link.download = `the_cut_backup_${todayStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
