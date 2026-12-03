import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingDown, Handshake, BookOpen, Star, BellRing,
  FileDown, Smartphone, ChevronLeft, ChevronRight,
  CheckCircle2, PieChart, Calendar, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';

const SLIDES = [
  {
    id: 'expense',
    colorFrom: 'from-emerald-600',
    colorTo: 'to-teal-600',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    dotColor: 'bg-emerald-400',
    Icon: TrendingDown,
    titleEn: 'Smart Expense Tracker',
    titleBn: 'স্মার্ট খরচ ট্র্যাকার',
    descEn: 'Categorize and monitor daily expenses. View monthly summaries and spending trends at a glance.',
    descBn: 'প্রতিদিনের খরচ ক্যাটাগরি অনুযায়ী সংরক্ষণ করুন। মাসিক সারসংক্ষেপ একনজরে দেখুন।',
    mockup: ({ colorFrom, colorTo }) => (
      <div className="space-y-2 w-full">
        {[
          { cat: 'Food & Groceries', amt: '৳850', pct: 70, color: 'bg-emerald-500' },
          { cat: 'Commute', amt: '৳320', pct: 40, color: 'bg-sky-500' },
          { cat: 'Utilities', amt: '৳500', pct: 55, color: 'bg-amber-500' },
          { cat: 'Health', amt: '৳200', pct: 25, color: 'bg-rose-500' },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[9px] text-slate-400 w-24 shrink-0">{item.cat}</span>
            <div className="flex-1 bg-slate-800 rounded-full h-1.5">
              <div className={`${item.color} h-1.5 rounded-full transition-all duration-1000`} style={{ width: item.pct + '%' }} />
            </div>
            <span className="text-[9px] font-bold text-slate-300 w-10 text-right shrink-0">{item.amt}</span>
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'loan',
    colorFrom: 'from-indigo-600',
    colorTo: 'to-violet-600',
    iconBg: 'bg-indigo-500/20',
    iconColor: 'text-indigo-400',
    borderColor: 'border-indigo-500/30',
    dotColor: 'bg-indigo-400',
    Icon: Handshake,
    titleEn: 'Debt & Loan Ledger',
    titleBn: 'দেনা-পাওনা লেজার',
    descEn: 'Track multi-installment loans. See who owes you and who you owe, with full repayment history.',
    descBn: 'কিস্তিতে ঋণ ট্র্যাক করুন। কে আপনার কাছে পাবে, কার কাছে আপনি দিতে হবে — সব দেখুন।',
    mockup: () => (
      <div className="space-y-2 w-full">
        {[
          { name: 'Asif Ahmed', type: 'Lent', total: 5000, paid: 3000, color: 'bg-amber-500' },
          { name: 'Rahim Bhai', type: 'Borrowed', total: 10000, paid: 6000, color: 'bg-rose-500' },
        ].map((item, i) => (
          <div key={i} className="bg-slate-800/60 rounded-lg p-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-slate-200">{item.name}</span>
              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${item.type === 'Lent' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {item.type === 'Lent' ? '↑ Lent' : '↓ Borrowed'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                <div className={`${item.color} h-1.5 rounded-full`} style={{ width: `${(item.paid/item.total)*100}%` }} />
              </div>
              <span className="text-[8px] text-slate-400">৳{item.total - item.paid} left</span>
            </div>
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'quran',
    colorFrom: 'from-amber-600',
    colorTo: 'to-yellow-600',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
    borderColor: 'border-amber-500/30',
    dotColor: 'bg-amber-400',
    Icon: BookOpen,
    titleEn: 'Quran Recitation',
    titleBn: 'কুরআন তিলাওয়াত',
    descEn: 'Browse all 114 Surahs with Arabic text, Bengali translation, and audio recitation by top reciters.',
    descBn: '১১৪টি সূরা আরবি পাঠ, বাংলা অনুবাদ ও শীর্ষ ক্বারীদের কণ্ঠে অডিও তিলাওয়াত সহ।',
    mockup: () => (
      <div className="space-y-2 w-full">
        <div className="bg-amber-900/20 border border-amber-500/20 rounded-lg p-2 text-right">
          <p className="text-amber-200 text-sm font-arabic leading-relaxed">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
          <p className="text-[9px] text-amber-300/70 mt-1">Al-Fatihah · Verse 1</p>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-2">
          <p className="text-[9px] text-slate-300">পরম করুণাময়, অতি দয়ালু আল্লাহর নামে।</p>
        </div>
      </div>
    )
  },
  {
    id: 'hadith',
    colorFrom: 'from-purple-600',
    colorTo: 'to-fuchsia-600',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
    borderColor: 'border-purple-500/30',
    dotColor: 'bg-purple-400',
    Icon: Star,
    titleEn: 'Daily Ayat & Hadith',
    titleBn: 'দৈনিক আয়াত ও হাদিস',
    descEn: 'A new verse and authentic Hadith every day — in Arabic, English and Bengali for spiritual reflection.',
    descBn: 'প্রতিদিন নতুন আয়াত ও সহিহ হাদিস — আরবি, ইংরেজি ও বাংলায় আত্মিক অনুপ্রেরণার জন্য।',
    mockup: () => (
      <div className="space-y-1.5 w-full">
        {['Daily Ayat', 'Daily Hadith', 'Daily Dua'].map((item, i) => (
          <div key={i} className="flex items-center gap-2 bg-slate-800/50 rounded-lg px-2.5 py-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
            <span className="text-[10px] text-slate-300">{item}</span>
            <CheckCircle2 className="w-3 h-3 text-purple-400 ml-auto shrink-0" />
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'alerts',
    colorFrom: 'from-rose-600',
    colorTo: 'to-orange-600',
    iconBg: 'bg-rose-500/20',
    iconColor: 'text-rose-400',
    borderColor: 'border-rose-500/30',
    dotColor: 'bg-rose-400',
    Icon: BellRing,
    titleEn: 'Smart Payment Alerts',
    titleBn: 'স্মার্ট পেমেন্ট সতর্কতা',
    descEn: 'Scrolling alerts warn you of upcoming loan payments — 4 days, tomorrow, today, or overdue.',
    descBn: 'স্ক্রলিং সতর্কতা আসন্ন ঋণ পরিশোধের বিষয়ে জানান দেয় — ৪ দিন, আগামীকাল, আজ, বা অতিরিক্ত।',
    mockup: () => (
      <div className="space-y-1.5 w-full">
        <div className="bg-rose-950/50 border border-rose-500/20 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
          <BellRing className="w-3 h-3 text-rose-400 shrink-0 animate-pulse" />
          <p className="text-[9px] text-rose-300 font-semibold">2 days left to pay ৳3,000 to Asif</p>
        </div>
        <div className="bg-amber-950/50 border border-amber-500/20 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
          <BellRing className="w-3 h-3 text-amber-400 shrink-0" />
          <p className="text-[9px] text-amber-300 font-semibold">Overdue: Rahim owes you ৳5,000!</p>
        </div>
        <div className="bg-emerald-950/50 border border-emerald-500/20 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
          <p className="text-[9px] text-emerald-300 font-semibold">4 days left — collect ৳2,000 from Karim</p>
        </div>
      </div>
    )
  },
  {
    id: 'export',
    colorFrom: 'from-sky-600',
    colorTo: 'to-cyan-600',
    iconBg: 'bg-sky-500/20',
    iconColor: 'text-sky-400',
    borderColor: 'border-sky-500/30',
    dotColor: 'bg-sky-400',
    Icon: FileDown,
    titleEn: 'PDF & Excel Reports',
    titleBn: 'PDF ও Excel রিপোর্ট',
    descEn: 'Export beautifully formatted expense and loan reports as PDF or Excel with custom date ranges.',
    descBn: 'কাস্টম তারিখ পরিসীমা সহ সুন্দরভাবে ফরম্যাট করা PDF বা Excel রিপোর্ট ডাউনলোড করুন।',
    mockup: () => (
      <div className="space-y-2 w-full">
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: 'Total Expense', val: '৳12,450', color: 'text-rose-400' },
            { label: 'Total Income', val: '৳25,000', color: 'text-emerald-400' },
            { label: 'Net Lent', val: '৳5,000', color: 'text-amber-400' },
            { label: 'Net Borrowed', val: '৳3,000', color: 'text-indigo-400' },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800/60 rounded-lg p-1.5 text-center">
              <p className={`text-[10px] font-extrabold ${item.color}`}>{item.val}</p>
              <p className="text-[8px] text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="flex-1 bg-green-900/30 border border-green-600/20 rounded px-2 py-1 text-center">
            <p className="text-[9px] text-green-400 font-bold">📊 Excel</p>
          </div>
          <div className="flex-1 bg-red-900/30 border border-red-600/20 rounded px-2 py-1 text-center">
            <p className="text-[9px] text-red-400 font-bold">📄 PDF</p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'pwa',
    colorFrom: 'from-violet-600',
    colorTo: 'to-purple-600',
    iconBg: 'bg-violet-500/20',
    iconColor: 'text-violet-400',
    borderColor: 'border-violet-500/30',
    dotColor: 'bg-violet-400',
    Icon: Smartphone,
    titleEn: 'Works Offline — Install as App',
    titleBn: 'অফলাইনে কাজ করে — অ্যাপ হিসেবে ইনস্টল করুন',
    descEn: 'Install as a Progressive Web App (PWA) on Android, iOS, or desktop. Works 100% offline.',
    descBn: 'Android, iOS বা ডেস্কটপে PWA হিসেবে ইনস্টল করুন। ১০০% অফলাইনে কাজ করে।',
    mockup: () => (
      <div className="space-y-1.5 w-full">
        {[
          { icon: '📱', label: 'Android — Chrome Install', done: true },
          { icon: '🍎', label: 'iOS — Add to Home Screen', done: true },
          { icon: '🖥️', label: 'Windows / Mac Shortcut', done: true },
          { icon: '🔒', label: '100% Local & Private', done: true },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-sm">{item.icon}</span>
            <span className="text-[9px] text-slate-300 flex-1">{item.label}</span>
            {item.done && <CheckCircle2 className="w-3 h-3 text-violet-400 shrink-0" />}
          </div>
        ))}
      </div>
    )
  },
];

export default function FeatureCarousel({ lang = 'en' }) {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const goTo = (idx) => {
    if (animating || idx === active) return;
    setAnimating(true);
    setTimeout(() => {
      setActive(idx);
      setAnimating(false);
    }, 280);
  };

  const next = () => goTo((active + 1) % SLIDES.length);
  const prev = () => goTo((active - 1 + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(next, 4500);
    return () => clearInterval(timerRef.current);
  }, [active, isPaused]);

  const slide = SLIDES[active];
  const MockupComponent = slide.mockup;

  return (
    <div 
      className="w-full flex flex-col items-center gap-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Card */}
      <div
        className={`w-full max-w-sm rounded-3xl border ${slide.borderColor} bg-slate-900/70 backdrop-blur-xl shadow-2xl p-6 transition-all duration-300 ${animating ? 'opacity-0 scale-95 translate-y-2' : 'opacity-100 scale-100 translate-y-0'}`}
        style={{ minHeight: 340 }}
      >
        {/* Top gradient strip */}
        <div className={`h-0.5 w-full bg-gradient-to-r ${slide.colorFrom} ${slide.colorTo} rounded-full mb-5`} />

        {/* Icon + Title */}
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-11 h-11 rounded-2xl ${slide.iconBg} ${slide.iconColor} flex items-center justify-center shrink-0 shadow-lg`}>
            <slide.Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-100 leading-tight">
              {lang === 'bn' ? slide.titleBn : slide.titleEn}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
              {lang === 'bn' ? slide.descBn : slide.descEn}
            </p>
          </div>
        </div>

        {/* Mini UI Mockup */}
        <div className={`rounded-xl border ${slide.borderColor} bg-slate-950/40 p-3`}>
          <MockupComponent {...slide} />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <button
          onClick={prev}
          className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-all flex items-center justify-center cursor-pointer border-0"
          type="button"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex gap-1.5">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 cursor-pointer border-0 ${
                i === active
                  ? `w-5 h-2 ${s.dotColor}`
                  : 'w-2 h-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <button
          onClick={next}
          className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-all flex items-center justify-center cursor-pointer border-0"
          type="button"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Slide counter */}
      <p className="text-[9px] text-slate-600 uppercase tracking-widest">
        {active + 1} / {SLIDES.length} — {lang === 'bn' ? slide.titleBn : slide.titleEn}
      </p>
    </div>
  );
}
