import React from 'react';
import {
  LayoutDashboard,
  CreditCard,
  ArrowLeftRight,
  Sparkles,
  BookOpen,
  Library,
  FileSpreadsheet,
  Cloud,
  FileText,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Wallet,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function Sidebar({
  activeSection,
  onSelectSection,
  isOpenMobile,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
  lang,
  currentUser,
  syncStatus,
  showDocs,
}) {
  const groups = [
    {
      label: lang === 'en' ? 'Finance & Overview' : 'আর্থিক ও সারসংক্ষেপ',
      items: [
        {
          id: 'dashboard',
          label: lang === 'en' ? 'Dashboard' : 'ড্যাশবোর্ড',
          icon: LayoutDashboard,
          accent: 'from-indigo-500 to-violet-500',
        },
        {
          id: 'expenses',
          label: lang === 'en' ? 'Expenses & Analytics' : 'খরচ ও বিশ্লেষণ',
          icon: CreditCard,
          accent: 'from-sky-500 to-indigo-500',
        },
        {
          id: 'loans',
          label: lang === 'en' ? 'Loans & Debt' : 'দেনা-পাওনা লেজার',
          icon: ArrowLeftRight,
          accent: 'from-amber-500 to-orange-500',
        },
      ],
    },
    {
      label: lang === 'en' ? 'Islamic Library' : 'ইসলামিক লাইব্রেরি',
      items: [
        {
          id: 'reflections',
          label: lang === 'en' ? 'Daily Reflections' : 'দৈনিক অনুপ্রেরণা',
          icon: Sparkles,
          accent: 'from-emerald-500 to-teal-500',
        },
        {
          id: 'quran',
          label: lang === 'en' ? 'Holy Quran' : 'পবিত্র কুরআন',
          icon: BookOpen,
          accent: 'from-indigo-500 to-purple-500',
        },
        {
          id: 'hadith',
          label: lang === 'en' ? 'Hadith (Sihah Sittah)' : 'হাদিস (সিহাহ সিত্তাহ)',
          icon: Library,
          accent: 'from-emerald-600 to-cyan-600',
        },
      ],
    },
    {
      label: lang === 'en' ? 'Tools & Cloud' : 'টুলস ও ক্লাউড',
      items: [
        {
          id: 'export',
          label: lang === 'en' ? 'Export Reports' : 'রিপোর্ট ডাউনলোড',
          icon: FileSpreadsheet,
          accent: 'from-violet-500 to-fuchsia-500',
        },
        {
          id: 'settings',
          label: lang === 'en' ? 'Cloud Sync & Backup' : 'ক্লাউড সিঙ্ক ও ব্যাকআপ',
          icon: Cloud,
          accent: 'from-sky-500 to-cyan-500',
        },
        ...(showDocs
          ? [
              {
                id: 'docs',
                label: lang === 'en' ? 'Documentation' : 'ডকুমেন্টেশন',
                icon: FileText,
                accent: 'from-slate-500 to-indigo-500',
              },
            ]
          : []),
      ],
    },
  ];

  const handleSelect = (id) => {
    onSelectSection(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'} py-4 border-b border-slate-800/70`}>
        {!isCollapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/25 shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-tight text-slate-100 truncate">
                WalletLedger Hub
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {currentUser?.name || 'Reazul'}
              </p>
            </div>
          </div>
        )}

        {/* Desktop collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer bg-transparent border-0"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer bg-transparent border-0"
          title="Close Menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin">
        {groups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1.5">
            {!isCollapsed && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full flex items-center ${
                      isCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3.5 py-2.5'
                    } rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border text-left group ${
                      isActive
                        ? `bg-gradient-to-r ${item.accent} text-white border-white/15 shadow-lg shadow-indigo-950/40 scale-[1.01]`
                        : 'bg-transparent border-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white hover:border-slate-700/60'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400 group-hover:scale-110'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Sync Status Pill */}
      {!isCollapsed && (
        <div className="p-3 border-t border-slate-800/70">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className="w-full p-2.5 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:border-sky-500/40 transition-colors flex items-center gap-2.5 text-left cursor-pointer"
          >
            {syncStatus?.state === 'syncing' ? (
              <RefreshCw className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
            ) : (
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  syncStatus?.state === 'synced' ? 'text-emerald-400' : 'text-slate-500'
                }`}
              />
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-200 truncate">
                {lang === 'en' ? 'Cloud Sync' : 'ক্লাউড সিঙ্ক'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {syncStatus?.message || (lang === 'en' ? 'Tap to configure' : 'সেটআপ করতে ট্যাপ করুন')}
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen panel-container border-r border-slate-800/80 backdrop-blur-xl transition-all duration-300 z-30 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-[70] lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm animate-fadeIn"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[82vw] h-full panel-container border-r border-slate-800/80 shadow-2xl z-10 flex flex-col animate-fadeIn">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
