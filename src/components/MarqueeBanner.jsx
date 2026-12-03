import React from 'react';
import { marqueeTips } from '../utils/translations';
import { Sparkles, AlertTriangle, BellRing } from 'lucide-react';
import { toBengaliDigits } from '../components/LedgerSelector';

export default function MarqueeBanner({ lang, loans = [] }) {
  const tips = marqueeTips[lang] || [];

  const getPendingAmount = (item) => {
    if (item.status === 'Settled') return 0;
    const paid = (item.payments || []).reduce((sum, p) => sum + p.amount, 0);
    return Math.max(0, item.amount - paid);
  };

  const getDayWarning = (item) => {
    if (!item.repaymentDate || item.status === 'Settled') return null;
    const pendingAmount = getPendingAmount(item);
    if (pendingAmount <= 0) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(item.repaymentDate);
    target.setHours(0, 0, 0, 0);

    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 4) return null;

    const name = item.friendName || '';
    const formattedAmount = lang === 'bn' ? `${toBengaliDigits(pendingAmount.toFixed(0))} ৳` : `৳${pendingAmount.toFixed(0)}`;

    if (diffDays < 0) {
      const overdueDays = Math.abs(diffDays);
      const bnOverdueDays = toBengaliDigits(overdueDays.toString());
      if (item.type === 'Lent') {
        return lang === 'bn'
          ? `জরুরি সতর্কবার্তা: ${name} এর থেকে ${formattedAmount} পরিশোধ পাওয়ার মেয়াদ ${bnOverdueDays} দিন অতিবাহিত হয়েছে!`
          : `Overdue: ${name}'s payment of ${formattedAmount} is overdue by ${overdueDays} days!`;
      } else {
        return lang === 'bn'
          ? `জরুরি সতর্কবার্তা: ${name} কে ${formattedAmount} পরিশোধ করার মেয়াদ ${bnOverdueDays} দিন অতিবাহিত হয়েছে!`
          : `Overdue: Your payment of ${formattedAmount} to ${name} is overdue by ${overdueDays} days!`;
      }
    } else if (diffDays === 0) {
      if (item.type === 'Lent') {
        return lang === 'bn'
          ? `সতর্কতা: আজই ${name} এর থেকে ${formattedAmount} পরিশোধ পাওয়ার সম্ভাব্য তারিখ!`
          : `Warning: Today is the expected date to collect ${formattedAmount} from ${name}!`;
      } else {
        return lang === 'bn'
          ? `সতর্কতা: আজই ${name} কে ${formattedAmount} পরিশোধ করার সম্ভাব্য তারিখ!`
          : `Warning: Today is the expected date to pay ${formattedAmount} to ${name}!`;
      }
    } else if (diffDays === 1) {
      if (item.type === 'Lent') {
        return lang === 'bn'
          ? `রিমাইন্ডার: আগামীকাল ${name} এর থেকে ${formattedAmount} টাকা সংগ্রহ করতে হবে।`
          : `Need to collect amount ${formattedAmount} from ${name} tomorrow.`;
      } else {
        return lang === 'bn'
          ? `রিমাইন্ডার: আগামীকাল ${name} কে ${formattedAmount} টাকা পরিশোধ করতে হবে।`
          : `Need to pay amount ${formattedAmount} to ${name} tomorrow.`;
      }
    } else {
      const bnDays = toBengaliDigits(diffDays.toString());
      if (item.type === 'Lent') {
        return lang === 'bn'
          ? `${name} এর থেকে ${formattedAmount} টাকা পাওয়ার আর ${bnDays} দিন বাকি।`
          : `${diffDays} days left to collect amount ${formattedAmount} from ${name}.`;
      } else {
        return lang === 'bn'
          ? `${name} কে ${formattedAmount} টাকা পরিশোধ করার আর ${bnDays} দিন বাকি।`
          : `${diffDays} days left to pay amount ${formattedAmount} to ${name}.`;
      }
    }
  };

  const warnings = loans.map(getDayWarning).filter(Boolean);

  return (
    <>
      {/* 1. Original standard Tips Marquee (Always visible) */}
      <div className="w-full bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900/60 border-b border-indigo-950 backdrop-blur-md text-xs py-2.5 overflow-hidden relative z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
          {/* Banner Label */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400 font-bold shrink-0 uppercase tracking-wider text-[10px] border border-indigo-500/30">
            <Sparkles className="w-3 h-3 animate-pulse" />
            {lang === 'en' ? 'Tips' : 'পরামর্শ'}
          </div>

          {/* Marquee Track */}
          <div className="relative flex overflow-x-hidden w-full">
            <div className="animate-marquee flex whitespace-nowrap hover:[animation-play-state:paused] cursor-pointer">
              {tips.map((tip, idx) => (
                <span key={`tip-1-${idx}`} className="mx-8 text-slate-300 font-medium select-none hover:text-indigo-300 transition-colors">
                  {tip}
                </span>
              ))}
              {/* Duplicated for infinite scrolling */}
              {tips.map((tip, idx) => (
                <span key={`tip-2-${idx}`} className="mx-8 text-slate-300 font-medium select-none hover:text-indigo-300 transition-colors">
                  {tip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Repayment Date Alerts Marquee (Visible only when warnings are active, displayed after the previous tips banner) */}
      {warnings.length > 0 && (
        <div className="w-full bg-gradient-to-r from-rose-950/60 via-amber-950/40 to-slate-900/60 border-b border-rose-950/60 shadow-lg shadow-rose-950/5 text-xs py-2.5 overflow-hidden relative z-50 animate-fadeIn">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
            {/* Banner Label */}
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold shrink-0 uppercase tracking-wider text-[10px] animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              {lang === 'en' ? 'Alert' : 'সতর্কতা'}
            </div>

            {/* Marquee Track */}
            <div className="relative flex overflow-x-hidden w-full">
              <div className="animate-marquee flex whitespace-nowrap hover:[animation-play-state:paused] cursor-pointer">
                {warnings.map((warn, idx) => (
                  <span key={`warn-1-${idx}`} className="mx-8 text-rose-300 font-bold hover:text-amber-300 select-none transition-colors flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-amber-500/80 inline shrink-0" />
                    {warn}
                  </span>
                ))}
                {/* Duplicated for infinite scrolling */}
                {warnings.map((warn, idx) => (
                  <span key={`warn-2-${idx}`} className="mx-8 text-rose-300 font-bold hover:text-amber-300 select-none transition-colors flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-amber-500/80 inline shrink-0" />
                    {warn}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
