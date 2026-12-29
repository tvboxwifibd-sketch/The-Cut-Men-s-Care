import React from 'react';
import { Crown, Sparkles, Star, Award, ShieldCheck } from 'lucide-react';
import { Language, Client } from '../types';

interface VipBadgeProps {
  visitCount?: number;
  lang?: Language;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VipBadge: React.FC<VipBadgeProps> = ({
  visitCount,
  lang = 'en',
  size = 'sm',
  className = '',
}) => {
  const isBn = lang === 'bn';

  if (size === 'sm') {
    return (
      <span
        title={
          isBn
            ? `ভিআইপি মেম্বার · ${visitCount ? `${visitCount} বার ভিজিট` : '১০+ ভিজিট'} · প্রিমিয়াম গ্রুমিং কেয়ার`
            : `VIP Member · ${visitCount ? `${visitCount} Visits` : '10+ Visits'} · Premium Hospitality Guest`
        }
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-950 border border-amber-400/80 shadow-xs shadow-amber-500/20 group/vip select-none ${className}`}
      >
        <span className="relative flex items-center justify-center">
          <Crown className="h-3 w-3 text-amber-400 drop-shadow-sm fill-amber-400/30" />
        </span>
        <span className="font-serif font-black tracking-wider text-[11px] bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
          VIP
        </span>
        <span className="text-[8px] font-mono tracking-widest text-amber-400/90 uppercase hidden sm:inline">
          MEMBER
        </span>
      </span>
    );
  }

  // Medium / Large Badge
  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-950 border border-amber-400/90 shadow-md shadow-amber-500/25 ${className}`}
    >
      <div className="h-5 w-5 rounded-full bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-400">
        <Crown className="h-3.5 w-3.5 fill-amber-400/40 text-amber-300" />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="font-serif font-black tracking-wider text-xs sm:text-sm bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent">
          VIP MEMBER
        </span>
        {visitCount && (
          <span className="font-mono text-[10px] text-amber-300/90 bg-amber-500/20 px-1.5 py-0.2 rounded border border-amber-500/30">
            {visitCount}+
          </span>
        )}
      </div>
    </div>
  );
};

interface VipMemberCardProps {
  client: Client;
  lang: Language;
}

export const VipMemberCard: React.FC<VipMemberCardProps> = ({ client, lang }) => {
  const isBn = lang === 'bn';

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400/60 bg-gradient-to-b from-neutral-900 via-neutral-950 to-neutral-950 p-4 shadow-xl shadow-amber-950/40 my-4 group">
      {/* Ambient Gold Radial Background Glow */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 h-44 w-44 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-12 -mb-12 h-36 w-36 rounded-full bg-amber-600/10 blur-xl pointer-events-none" />

      <div className="relative flex flex-col sm:flex-row items-center gap-4">
        {/* Uploaded VIP Rosette Emblem Asset */}
        <div className="relative h-20 w-16 sm:h-24 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400/70 shadow-lg shadow-amber-500/30 bg-black">
          <img
            src="/assets/aistudio/6268120_217-1536x1536_1__5aa0abfc.jpg"
            alt="VIP Member Emblem"
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              // Fallback if image path not available in some environment
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none sm:hidden">
            <Crown className="h-6 w-6 text-amber-400" />
          </div>
        </div>

        {/* VIP Member Details & Protocol */}
        <div className="flex-1 text-center sm:text-left space-y-1.5">
          <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400 text-[10px] font-bold text-amber-300 uppercase tracking-widest font-mono">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>{isBn ? 'স্বীকৃত ভিআইপি ক্লায়েন্ট' : 'Recognized VIP Member'}</span>
            </div>
            <span className="font-mono text-xs text-amber-400 font-bold bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
              {client.totalVisits} {isBn ? 'বার ভিজিট সম্পন্ন' : 'Completed Visits'}
            </span>
          </div>

          <h4 className="font-serif font-black text-lg sm:text-xl tracking-tight bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent">
            {client.name} — VIP EXECUTIVE GUEST
          </h4>

          {/* Service Protocol Guidance for Stylists */}
          <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-amber-500/30 text-xs space-y-1">
            <div className="font-semibold text-amber-300 flex items-center justify-center sm:justify-start gap-1.5 text-[11px]">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>{isBn ? 'স্টাইলিস্ট প্রটোকল ও বিশেষ সেবা নির্দেশনা:' : 'Stylist VIP Protocol & Premium Guidance:'}</span>
            </div>
            <p className="text-neutral-300 text-[11px] leading-relaxed">
              {isBn
                ? '⭐ এই ক্লায়েন্টকে অগ্রাধিকারমূলক সিটিং, প্রিমিয়াম ওয়েলকাম ড্রিংকস এবং সর্বোচ্চ মানের হেয়ার ও গ্রুমিং কনসাল্টেশন প্রদান করুন।'
                : '⭐ Provide priority seating, complimentary refreshments, and dedicated senior stylist consultation for this valued guest.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
