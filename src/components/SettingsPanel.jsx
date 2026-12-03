import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Download,
  Trash2,
  HelpCircle,
  FileSpreadsheet,
  FileJson,
  ShieldCheck,
  AlertOctagon,
  BookOpen,
  ChevronDown,
  Cloud,
  RefreshCw,
  Unlink,
  CheckCircle2,
  AlertCircle,
  Smartphone,
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { getSyncConfig, saveSyncConfig, clearSyncConfig } from '../utils/gistSync';

const CURRENT_APP_VERSION_CODE = 1;
const VERSION_JSON_URL = 'https://raw.githubusercontent.com/Reazul94/expense-loan-ledger/main/version.json';

export default function SettingsPanel({
  expenses,
  loans,
  onResetAll,
  onImportAll,
  showToast,
  currentMonth,
  lang,
  t,
  onOpenStorageGuide,
  currentUser,
  syncStatus,
  setSyncStatus,
  onSyncNow,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetTimeoutId, setResetTimeoutId] = useState(null);
  const fileInputRef = useRef(null);

  // GitHub Secret Gist Cloud Sync form state
  const [gistToken, setGistToken] = useState(() => getSyncConfig().token);
  const [gistId, setGistId] = useState(() => getSyncConfig().gistId);
  const [autoSync, setAutoSync] = useState(() => getSyncConfig().autoSync);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  // Refresh Gist ID field when auto-discovered or created during sync
  useEffect(() => {
    const cfg = getSyncConfig();
    if (cfg.gistId && cfg.gistId !== gistId) {
      setGistId(cfg.gistId);
    }
  }, [syncStatus]);

  const handleSaveAndSync = async () => {
    if (!gistToken.trim()) {
      setSyncStatus?.({
        state: 'error',
        message: lang === 'en' ? 'Please enter a GitHub Personal Access Token (gist scope).' : 'অনুগ্রহ করে GitHub টোকেন দিন।',
      });
      return;
    }
    saveSyncConfig({
      token: gistToken.trim(),
      gistId: gistId.trim(),
      autoSync,
    });
    const res = await onSyncNow?.(true);
    const updatedCfg = getSyncConfig();
    if (updatedCfg.gistId) {
      setGistId(updatedCfg.gistId);
    }
    if (res?.ok) {
      showToast(lang === 'en' ? 'Cloud sync completed!' : 'ক্লাউড সিঙ্ক সম্পন্ন হয়েছে!');
    }
  };

  const handleDisconnectSync = () => {
    clearSyncConfig();
    setGistToken('');
    setGistId('');
    setAutoSync(true);
    setSyncStatus?.({ state: 'idle', message: lang === 'en' ? 'Disconnected' : 'সংযোগ বিচ্ছিন্ন' });
    showToast(lang === 'en' ? 'Disconnected from GitHub Cloud Sync.' : 'GitHub ক্লাউড সিঙ্ক থেকে সংযোগ বিচ্ছিন্ন হয়েছে।');
  };

  const handleCheckAppUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const res = await fetch(`${VERSION_JSON_URL}?t=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setUpdateInfo(data);
      if (data.versionCode > CURRENT_APP_VERSION_CODE) {
        showToast(lang === 'en' ? `New APK v${data.versionName} available!` : `নতুন APK v${data.versionName} পাওয়া গেছে!`);
      } else {
        showToast(lang === 'en' ? 'You are on the latest version.' : 'আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন।');
      }
    } catch {
      showToast(lang === 'en' ? 'Could not check for updates right now.' : 'আপডেট চেক করা যায়নি।');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', confirmLabel: '', cancelLabel: '', variant: 'danger', onConfirm: null });
  const triggerConfirm = useCallback(({ title, message, confirmLabel, cancelLabel, variant = 'danger', onConfirm }) => {
    setConfirmModal({ isOpen: true, title, message, confirmLabel, cancelLabel, variant, onConfirm });
  }, []);
  const closeConfirm = useCallback(() => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, onConfirm: null }));
  }, []);

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const hasExpenses = Array.isArray(parsed.expenses);
        const hasLoans = Array.isArray(parsed.loans);
        const hasIncomes = typeof parsed.incomes === 'object' && parsed.incomes !== null;
        if (hasExpenses || hasLoans || hasIncomes) {
          triggerConfirm({
            title: lang === 'en' ? 'Import Database Backup' : 'ডাটাবেস ব্যাকআপ ইম্পোর্ট',
            message: lang === 'en'
              ? '⚠️ Warning: Importing this backup will completely overwrite all your current local records (expenses, loans, incomes). This cannot be undone. Are you sure you want to continue?'
              : '⚠️ সতর্কতা: এই ব্যাকআপ ইম্পোর্ট করলে আপনার ডিভাইসের সমস্ত বর্তমান রেকর্ড (খরচ, ঋণ, আয়) সম্পূর্ণরূপে মুছে যাবে। এটি পূর্বাবস্থায় ফেরানো যাবে না। আপনি কি নিশ্চিতভাবে এগিয়ে যেতে চান?',
            confirmLabel: lang === 'en' ? 'Yes, Import & Overwrite' : 'হ্যাঁ, ইম্পোর্ট করুন',
            cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল',
            variant: 'warning',
            onConfirm: () => onImportAll(parsed),
          });
        } else {
          showToast(t.toastErrorImport);
        }
      } catch (err) {
        showToast(t.toastErrorImport);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export current month's expenses as CSV
  const handleExportCSV = () => {
    const filtered = expenses.filter(item => item.date.substring(0, 7) === currentMonth);
    let csvContent = '\uFEFF'; // UTF-8 BOM for Bengali in Excel
    csvContent += 'Date,Category,Amount,Description\n';
    filtered.forEach(item => {
      const escapedDesc = (item.description || '').replace(/"/g, '""');
      const escapedCat  = (item.category    || '').replace(/"/g, '""');
      csvContent += `${item.date},"${escapedCat}",${item.amount},"${escapedDesc}"\n`;
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${currentMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export everything as full JSON backup (v2 — includes user accounts)
  const handleExportJSON = () => {
    const incomes  = JSON.parse(localStorage.getItem('expense_hub_incomes') || '{}');
    const users    = JSON.parse(localStorage.getItem('expense_hub_users')   || '[]');
    const allUserData = {};
    users.forEach(u => {
      allUserData[u.mobile] = {
        expenses: JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_expenses`) || '[]'),
        loans:    JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_loans`)    || '[]'),
        incomes:  JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_incomes`)  || '{}'),
      };
    });
    const backupData = {
      version: '2.0',
      exportDate: new Date().toISOString(),
      users,
      allUserData,
      expenses,
      loans,
      incomes,
    };
    const blob  = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url   = URL.createObjectURL(blob);
    const today = new Date();
    const day   = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year  = today.getFullYear();
    const dateStr = `${day}-${month}-${year}`;
    const rawName = currentUser?.name || 'guest';
    const userNameClean = rawName.trim().replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${userNameClean}_${dateStr}.json`;
    const link  = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Safe double-click reset
  const handleResetClick = () => {
    if (!resetConfirm) {
      setResetConfirm(true);
      const id = setTimeout(() => setResetConfirm(false), 4000);
      setResetTimeoutId(id);
    } else {
      if (resetTimeoutId) clearTimeout(resetTimeoutId);
      onResetAll();
      setResetConfirm(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800/80 glow-indigo overflow-hidden">
      {/* ── Collapsible Header ── */}
      <button
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className="w-full flex items-center justify-between p-5 cursor-pointer border-0 bg-transparent group"
      >
        <div className="flex items-center gap-2 text-indigo-400">
          <ShieldCheck className="w-5 h-5" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">{t.settingsTitle}</h3>
        </div>
        <div className="flex items-center gap-3">
          {/* Tooltip */}
          <div className="relative group/tip cursor-help" onClick={e => e.stopPropagation()}>
            <HelpCircle className="w-4 h-4 text-slate-400 hover:text-indigo-400 transition-colors" />
            <div className="absolute right-0 bottom-full mb-2 w-64 p-3.5 rounded-xl border border-slate-800 bg-slate-950/95 text-[11px] text-slate-300 backdrop-blur-md shadow-2xl opacity-0 scale-95 origin-bottom-right group-hover/tip:opacity-100 group-hover/tip:scale-100 transition-all duration-200 pointer-events-none z-50 leading-relaxed">
              {t.storageTooltip}
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* ── Body ── */}
      {isOpen && (
        <div className="px-5 pb-5 space-y-4 animate-fadeIn border-t border-slate-800/40 pt-4">
          {/* Hidden File Input */}
          <input type="file" ref={fileInputRef} accept=".json" onChange={handleImportJSON} className="hidden" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Storage Guide */}
            <button type="button" onClick={onOpenStorageGuide}
              className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer">
              <BookOpen className="w-4 h-4 shrink-0" />{t.storageGuide}
            </button>

            {/* CSV Export */}
            <button onClick={handleExportCSV} disabled={expenses.length === 0}
              className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400 font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer">
              <FileSpreadsheet className="w-4 h-4 shrink-0" />{t.exportCsv}
            </button>

            {/* JSON Export */}
            <button onClick={handleExportJSON}
              className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/10 text-sky-400 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer">
              <FileJson className="w-4 h-4 shrink-0" />{t.exportJson}
            </button>

            {/* JSON Import */}
            <button type="button" onClick={handleImportClick}
              className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer">
              <Download className="w-4 h-4 shrink-0" />{t.importJson}
            </button>

            {/* Cache Reset */}
            <button onClick={handleResetClick}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-bold text-xs transition-all active:scale-[0.98] border cursor-pointer ${
                resetConfirm
                  ? 'border-rose-500 bg-rose-500/15 text-rose-300 animate-pulse'
                  : 'border-slate-800 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400/90'
              }`}>
              {resetConfirm ? (
                <><AlertOctagon className="w-4 h-4 text-rose-400 animate-bounce shrink-0" />{lang === 'en' ? 'Click again to wipe' : 'নিশ্চিত করতে ক্লিক করুন'}</>
              ) : (
                <><Trash2 className="w-4 h-4 shrink-0" />{t.resetDatabase}</>
              )}
            </button>
          </div>

          {/* ── GitHub Secret Gist Cloud Sync ── */}
          <div className="mt-4 pt-4 border-t border-slate-800/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sky-400">
                <Cloud className="w-4 h-4 shrink-0" />
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  {lang === 'en' ? 'GitHub Cloud Sync (Secret Gist DB)' : 'GitHub ক্লাউড সিঙ্ক (Secret Gist DB)'}
                </h4>
              </div>
              {/* Live status label */}
              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                {syncStatus?.state === 'syncing' && (
                  <span className="flex items-center gap-1 text-sky-400">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    {syncStatus.message || 'Syncing...'}
                  </span>
                )}
                {syncStatus?.state === 'synced' && (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    {syncStatus.message}
                  </span>
                )}
                {syncStatus?.state === 'error' && (
                  <span className="flex items-center gap-1 text-rose-400">
                    <AlertCircle className="w-3 h-3" />
                    {syncStatus.message}
                  </span>
                )}
                {(!syncStatus?.state || syncStatus?.state === 'idle') && syncStatus?.message && (
                  <span className="text-slate-400">{syncStatus.message}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  {lang === 'en' ? 'GitHub Personal Access Token (gist scope)' : 'GitHub পার্সোনাল অ্যাক্সেস টোকেন (gist scope)'}
                </label>
                <input
                  type="password"
                  value={gistToken}
                  onChange={(e) => setGistToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500/60"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  {lang === 'en' ? 'Gist ID (optional — auto-find or auto-create)' : 'Gist ID (ঐচ্ছিক — ফাঁকা রাখলে অটো তৈরি/খুঁজে নেবে)'}
                </label>
                <input
                  type="text"
                  value={gistId}
                  onChange={(e) => setGistId(e.target.value)}
                  placeholder="Leave blank to auto-find or create"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500/60"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAutoSync(checked);
                    saveSyncConfig({ autoSync: checked });
                  }}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-sky-500/30"
                />
                <span>{lang === 'en' ? 'Auto-Sync across Web & Mobile' : 'ওয়েব ও মোবাইলে অটো-সিঙ্ক'}</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveAndSync}
                  disabled={syncStatus?.state === 'syncing'}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus?.state === 'syncing' ? 'animate-spin' : ''}`} />
                  {lang === 'en' ? 'Save & Sync Now' : 'সেভ ও সিঙ্ক করুন'}
                </button>
                <button
                  type="button"
                  onClick={handleDisconnectSync}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Disconnect' : 'বিচ্ছিন্ন করুন'}
                </button>
                <button
                  type="button"
                  onClick={handleCheckAppUpdate}
                  disabled={checkingUpdate}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-400 font-semibold text-xs transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  {checkingUpdate
                    ? (lang === 'en' ? 'Checking...' : 'চেক হচ্ছে...')
                    : (lang === 'en' ? 'Check APK Update' : 'APK আপডেট চেক')}
                </button>
              </div>
            </div>

            {updateInfo && updateInfo.versionCode > CURRENT_APP_VERSION_CODE && (
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-emerald-300 font-medium">
                  New version v{updateInfo.versionName} available! {updateInfo.notes ? `(${updateInfo.notes})` : ''}
                </span>
                <a
                  href={updateInfo.apkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition-colors"
                >
                  Download APK
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        cancelLabel={confirmModal.cancelLabel}
        variant={confirmModal.variant}
        onConfirm={() => { if (confirmModal.onConfirm) confirmModal.onConfirm(); closeConfirm(); }}
        onCancel={closeConfirm}
      />
    </div>
  );
}
