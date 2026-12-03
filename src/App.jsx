import React, { useState, useEffect, useRef } from 'react';
import { translations } from './utils/translations';
import MarqueeBanner from './components/MarqueeBanner';
import LedgerSelector from './components/LedgerSelector';
import DashboardOverview from './components/DashboardOverview';
import ExpenseTracker from './components/ExpenseTracker';
import LoanManager from './components/LoanManager';
import Analytics from './components/Analytics';
import SettingsPanel from './components/SettingsPanel';
import ExportPanel from './components/ExportPanel';
import DocumentationPanel from './components/DocumentationPanel';
import DailyVerseCard from './components/DailyVerseCard';
import DailyHadithCard from './components/DailyHadithCard';
import DailyDuaCard from './components/DailyDuaCard';
import QuranReader from './components/QuranReader';
import HadithReader from './components/HadithReader';
import AuthPage from './components/AuthPage';
import ClockWidget from './components/ClockWidget';
import {
  getSyncConfig,
  touchLocalCloudState,
  syncWithGitHubGist,
  checkAppUpdate,
} from './utils/gistSync';
import { 
  Wallet, 
  ArrowLeftRight, 
  CreditCard, 
  Settings, 
  Sparkles,
  Info,
  Sun,
  Moon,
  Palette,
  Check,
  ShieldCheck,
  FileText,
  BookOpen,
  X,
  Download,
  Monitor,
  Smartphone,
  Laptop,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  LogOut,
  Key,
  Lock,
  RefreshCw,
  Cloud
} from 'lucide-react';

export default function App() {
  // 1. Core States
  const [lang, setLang] = useState(() => localStorage.getItem('expense_hub_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('expense_hub_theme') || 'dark');
  
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${now.getFullYear()}-${month}`;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('expense_hub_current_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [guestMode, setGuestMode] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [loans, setLoans] = useState([]);
  const [incomes, setIncomes] = useState({});

  const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' or 'loans'
  const [toasts, setToasts] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // 'terms' | 'privacy' | 'storage' | 'install' | null
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [swRegistration, setSwRegistration] = useState(null);
  
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone || document.referrer.includes('android-app://');

  useEffect(() => {
    const handleUpdate = (e) => {
      setUpdateAvailable(true);
      setSwRegistration(e.detail);
    };
    window.addEventListener('swUpdateAvailable', handleUpdate);
    return () => window.removeEventListener('swUpdateAvailable', handleUpdate);
  }, []);

  const handleUpgradeApp = () => {
    if (swRegistration && swRegistration.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    } else {
      window.location.reload();
    }
  };

  const [showWelcome, setShowWelcome] = useState(true);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(true);
  const [reflectionsCollapsed, setReflectionsCollapsed] = useState(() => {
    const saved = localStorage.getItem('expense_hub_reflections_collapsed');
    return saved ? JSON.parse(saved) : false;
  });
  const [hadithCardCollapsed, setHadithCardCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState('main'); // 'main' | 'quran' | 'hadith'
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  // GitHub Secret Gist Cloud Sync State
  const [syncStatus, setSyncStatus] = useState(() => {
    const cfg = getSyncConfig();
    if (!cfg.token) return { state: 'idle', message: '' };
    return cfg.lastSyncedAt
      ? { state: 'synced', message: `Last synced: ${new Date(cfg.lastSyncedAt).toLocaleTimeString()}`, lastSyncedAt: cfg.lastSyncedAt }
      : { state: 'idle', message: 'Ready to sync' };
  });
  const syncDebounceRef = useRef(null);
  const pendingLocalEditRef = useRef(false);
  const currentUserRef = useRef(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const handleRemoteApplied = (remoteState) => {
    const user = currentUserRef.current;
    if (user) {
      const uExp = localStorage.getItem(`expense_hub_${user.mobile}_expenses`);
      const uLoans = localStorage.getItem(`expense_hub_${user.mobile}_loans`);
      const uIncomes = localStorage.getItem(`expense_hub_${user.mobile}_incomes`);
      setExpenses(uExp ? JSON.parse(uExp) : []);
      setLoans(uLoans ? JSON.parse(uLoans) : []);
      setIncomes(uIncomes ? JSON.parse(uIncomes) : {});
    }
    if (remoteState?.lang) setLang(remoteState.lang);
    if (remoteState?.theme) setTheme(remoteState.theme);
  };

  const runCloudSync = (manual = false) => {
    return syncWithGitHubGist(manual, {
      onStatus: (status) => setSyncStatus(status),
      onRemoteApplied: handleRemoteApplied,
    });
  };

  const scheduleDebouncedSync = () => {
    touchLocalCloudState();
    const cfg = getSyncConfig();
    if (!cfg.token || cfg.autoSync === false) return;
    if (syncDebounceRef.current) clearTimeout(syncDebounceRef.current);
    syncDebounceRef.current = setTimeout(() => {
      runCloudSync(false);
    }, 1800);
  };

  // Auto APK / App Version Update Notification
  const [apkUpdate, setApkUpdate] = useState(null);
  const [apkUpdateDismissed, setApkUpdateDismissed] = useState(false);

  // Sync Back Button (Android hardware back & Browser back) with modals and full-screen views
  const currentViewRef = useRef(currentView);
  const activeModalRef = useRef(activeModal);
  useEffect(() => { currentViewRef.current = currentView; }, [currentView]);
  useEffect(() => { activeModalRef.current = activeModal; }, [activeModal]);

  useEffect(() => {
    if (currentView !== 'main' || activeModal !== null) {
      window.history.pushState({ appOverlay: true }, '');
    }
  }, [currentView, activeModal]);

  useEffect(() => {
    const handleBackAction = () => {
      if (activeModalRef.current !== null) {
        setActiveModal(null);
        return true;
      }
      if (currentViewRef.current !== 'main') {
        setCurrentView('main');
        return true;
      }
      return false;
    };

    window.__handleAndroidBack = handleBackAction;

    const onPopState = () => {
      handleBackAction();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      delete window.__handleAndroidBack;
    };
  }, []);

  // Run auto-sync 1000ms after page load + auto version check 2000ms after load
  useEffect(() => {
    const syncTimer = setTimeout(() => {
      const cfg = getSyncConfig();
      if (cfg.token && cfg.autoSync !== false) {
        runCloudSync(false);
      }
    }, 1000);

    const updateTimer = setTimeout(() => {
      checkAppUpdate()
        .then((data) => {
          if (data?.hasUpdate) {
            setApkUpdate(data);
          }
        })
        .catch(() => {
          // Offline or unreachable — ignore silently
        });
    }, 2000);

    return () => {
      clearTimeout(syncTimer);
      clearTimeout(updateTimer);
      if (syncDebounceRef.current) clearTimeout(syncDebounceRef.current);
    };
  }, []);

  const handleQuickSyncNow = async () => {
    const cfg = getSyncConfig();
    if (!cfg.token) {
      showToast(
        lang === 'en'
          ? 'Please enter your GitHub Token in Cloud Sync settings below.'
          : 'অনুগ্রহ করে নিচে Cloud Sync সেটিংসে আপনার GitHub টোকেন দিন।'
      );
      const el = document.getElementById('cloud-sync-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const res = await runCloudSync(true);
    if (res?.ok) {
      if (res.direction === 'pull') {
        showToast(lang === 'en' ? 'Synced: Latest data pulled from cloud!' : 'সিঙ্ক সম্পন্ন: ক্লাউড থেকে নতুন ডেটা আনা হয়েছে!');
      } else if (res.direction === 'push' || res.direction === 'created') {
        showToast(lang === 'en' ? 'Saved & synced to GitHub Cloud!' : 'সেভ ও GitHub ক্লাউডে সিঙ্ক হয়েছে!');
      } else {
        showToast(lang === 'en' ? 'Already up to date!' : 'সবকিছু আপ-টু-ডেট আছে!');
      }
    } else if (res?.error) {
      showToast(res.error);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;

      // Show scroll up button if we've scrolled down more than 100px
      setShowScrollUp(scrollTop > 100);

      // Show scroll down button if we aren't near the bottom (more than 100px away)
      setShowScrollDown(scrollTop + clientHeight < scrollHeight - 100);
    };

    // Run handler initially to set correct state
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);


  // Get active translation dictionary
  const t = translations[lang] || translations.en;

  // 2. Persistent Synchronization
  useEffect(() => {
    localStorage.setItem('expense_hub_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('expense_hub_theme', theme);
    const themeClasses = ['theme-light', 'theme-dark', 'theme-mint', 'theme-solarized', 'theme-dracula', 'theme-onedark', 'theme-nord'];
    document.body.classList.remove(...themeClasses);
    document.body.classList.add(`theme-${theme}`);
  }, [theme]);

  // Sync / load user-specific data when user changes
  useEffect(() => {
    if (currentUser) {
      const uExp = localStorage.getItem(`expense_hub_${currentUser.mobile}_expenses`);
      const uLoans = localStorage.getItem(`expense_hub_${currentUser.mobile}_loans`);
      const uIncomes = localStorage.getItem(`expense_hub_${currentUser.mobile}_incomes`);
      
      setExpenses(uExp ? JSON.parse(uExp) : []);
      setLoans(uLoans ? JSON.parse(uLoans) : []);
      setIncomes(uIncomes ? JSON.parse(uIncomes) : {});
    } else {
      setExpenses([]);
      setLoans([]);
      setIncomes({});
    }
  }, [currentUser]);

  // Sync currentUser with localStorage to preserve session across page refreshes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('expense_hub_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('expense_hub_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`expense_hub_${currentUser.mobile}_expenses`, JSON.stringify(expenses));
      if (pendingLocalEditRef.current) {
        pendingLocalEditRef.current = false;
        scheduleDebouncedSync();
      }
    }
  }, [expenses, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`expense_hub_${currentUser.mobile}_loans`, JSON.stringify(loans));
      if (pendingLocalEditRef.current) {
        pendingLocalEditRef.current = false;
        scheduleDebouncedSync();
      }
    }
  }, [loans, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`expense_hub_${currentUser.mobile}_incomes`, JSON.stringify(incomes));
      if (pendingLocalEditRef.current) {
        pendingLocalEditRef.current = false;
        scheduleDebouncedSync();
      }
    }
  }, [incomes, currentUser]);

  useEffect(() => {
    localStorage.setItem('expense_hub_reflections_collapsed', JSON.stringify(reflectionsCollapsed));
  }, [reflectionsCollapsed]);

  // 5 Minutes Idle Timeout Logic
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    if (!currentUser) return;

    const IDLE_TIME = 10 * 60 * 1000; // 10 minutes in ms
    let timeoutId;
    let intervalId;

    const logoutUser = () => {
      setCurrentUser(null);
      showToast(
        lang === 'en'
          ? "Logged out due to 10 minutes of inactivity."
          : "১০ মিনিট নিষ্ক্রিয়তার কারণে লগ আউট করা হয়েছে।"
      );
    };

    const checkIdle = () => {
      const elapsed = Date.now() - lastActivityRef.current;
      if (elapsed >= IDLE_TIME) {
        logoutUser();
        return true;
      }
      return false;
    };

    const resetIdleTimer = () => {
      if (checkIdle()) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logoutUser();
      }, IDLE_TIME);
    };

    const handleActivity = () => {
      const isLoggedOut = checkIdle();
      if (!isLoggedOut) {
        lastActivityRef.current = Date.now();
        resetIdleTimer();
      }
    };

    // Events to monitor for user activity
    const events = ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart', 'focus', 'click'];
    events.forEach(event => window.addEventListener(event, handleActivity, { passive: true }));

    // Document visibility change check (handles tab wake up / device unlock)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkIdle();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Initial setting of the timer and activity timestamp
    lastActivityRef.current = Date.now();
    resetIdleTimer();

    // Periodic check every 10 seconds (backup for throttled setTimeout in background tabs)
    intervalId = setInterval(checkIdle, 10000);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
      events.forEach(event => window.removeEventListener(event, handleActivity));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUser, lang]);

  // 3. Toast Helper
  const showToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 3000);
  };

  // 4. Calculations
  const currentIncome = incomes[currentMonth] || 0;
  
  const totalExpenses = expenses
    .filter(item => item.date.substring(0, 7) === currentMonth)
    .reduce((sum, item) => sum + item.amount, 0);

  const pendingLoans = loans.filter(item => item.status === 'Pending');
  const activeLent = pendingLoans
    .filter(item => item.type === 'Lent')
    .reduce((sum, item) => sum + item.amount, 0);

  const activeBorrowed = pendingLoans
    .filter(item => item.type === 'Borrowed')
    .reduce((sum, item) => sum + item.amount, 0);

  // 5. Handlers
  const handleSaveIncome = (amount) => {
    pendingLocalEditRef.current = true;
    setIncomes(prev => ({
      ...prev,
      [currentMonth]: amount
    }));
    showToast(lang === 'en' ? 'Income updated successfully!' : 'মাসিক আয় সফলভাবে আপডেট হয়েছে!');
  };

  // Expense Handlers
  const handleAddExpense = (payload) => {
    pendingLocalEditRef.current = true;
    const newItem = {
      ...payload,
      id: 'exp_' + Math.random().toString(36).substr(2, 9)
    };
    setExpenses(prev => [...prev, newItem]);
    showToast(t.toastSuccessAdd);
  };

  const handleUpdateExpense = (id, payload) => {
    pendingLocalEditRef.current = true;
    setExpenses(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    showToast(t.toastSuccessEdit);
  };

  const handleDeleteExpense = (id) => {
    pendingLocalEditRef.current = true;
    setExpenses(prev => prev.filter(item => item.id !== id));
    showToast(t.toastSuccessDelete);
  };

  // Loan Handlers
  const handleAddLoan = (payload) => {
    pendingLocalEditRef.current = true;
    const newItem = {
      ...payload,
      id: 'loan_' + Math.random().toString(36).substr(2, 9)
    };
    setLoans(prev => [...prev, newItem]);
    showToast(t.toastSuccessAdd);
  };

  const handleUpdateLoan = (id, payload) => {
    pendingLocalEditRef.current = true;
    setLoans(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    showToast(t.toastSuccessEdit);
  };

  const handleDeleteLoan = (id) => {
    pendingLocalEditRef.current = true;
    setLoans(prev => prev.filter(item => item.id !== id));
    showToast(t.toastSuccessDelete);
  };

  // Database Reset
  const handleResetAll = () => {
    setExpenses([]);
    setLoans([]);
    setIncomes({});
    if (currentUser) {
      localStorage.removeItem(`expense_hub_${currentUser.mobile}_expenses`);
      localStorage.removeItem(`expense_hub_${currentUser.mobile}_loans`);
      localStorage.removeItem(`expense_hub_${currentUser.mobile}_incomes`);
    }
    scheduleDebouncedSync();
    showToast(t.toastReset);
  };

  const handleImportAll = (importedData) => {
    pendingLocalEditRef.current = true;
    if (importedData.expenses) setExpenses(importedData.expenses);
    if (importedData.loans) setLoans(importedData.loans);
    if (importedData.incomes) setIncomes(importedData.incomes);
    showToast(t.toastSuccessImport);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser && !guestMode) {
    return (
      <AuthPage 
        lang={lang} 
        setLang={setLang}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setGuestMode(false);
        }} 
        onGuestAccess={() => setGuestMode(true)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Full Screen Views */}
      {currentView === 'quran' && (
        <div className="fixed inset-0 z-[60] bg-slate-950 overflow-y-auto">
          <QuranReader
            lang={lang}
            setLang={setLang}
            t={t}
            onClose={() => setCurrentView('main')}
            currentUser={currentUser}
            currentDateTime={currentDateTime}
            theme={theme}
            setTheme={setTheme}
          />
        </div>
      )}

      {currentView === 'hadith' && (
        <div className="fixed inset-0 z-[60] bg-slate-950 overflow-y-auto">
          <HadithReader lang={lang} onBack={() => setCurrentView('main')} />
        </div>
      )}

      {/* Welcome Screen Overlay */}
      {showWelcome && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950 overflow-y-auto text-slate-100">
          <div className="w-full shrink-0">
            <MarqueeBanner lang={lang} loans={loans} />
          </div>
          <div className="flex-1 flex items-center justify-center p-4 md:p-6 relative">
            {/* Ambient blur backgrounds */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

            {/* Central Glassmorphic Card */}
            <div className="relative max-w-lg w-full p-6 md:p-8 rounded-3xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center animate-fadeIn my-auto max-h-[85vh] overflow-y-auto scrollbar-thin">
              
              {/* Elegant logo with subtle hover scaling */}
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-5 shadow-lg glow-indigo transition-transform duration-500 hover:scale-105">
                <Wallet className="w-8 h-8 md:w-10 md:h-10 text-indigo-400" />
              </div>

              {/* Titles */}
              <h2 className="text-xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-200 via-slate-100 to-purple-200 bg-clip-text text-transparent mb-2 leading-tight">
                {t.welcomeTitle}
              </h2>
              <p className="text-xs md:text-sm text-slate-400 max-w-sm mb-6 leading-relaxed">
                {t.welcomeSubtitle}
              </p>

              {/* Core features listing */}
              <div className="w-full text-left space-y-3.5 mb-7">
                {/* Feature 1 */}
                <div className="flex gap-3 p-3 rounded-2xl border border-slate-800/50 bg-slate-900/30">
                  <div className="p-2 h-fit rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.featureExpenses}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{t.featureExpensesDesc}</p>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="flex gap-3 p-3 rounded-2xl border border-slate-800/50 bg-slate-900/30">
                  <div className="p-2 h-fit rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 shrink-0">
                    <ArrowLeftRight className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.featureLoans}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{t.featureLoansDesc}</p>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="flex gap-3 p-3 rounded-2xl border border-slate-800/50 bg-slate-900/30">
                  <div className="p-2 h-fit rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.featureReflections}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{t.featureReflectionsDesc}</p>
                  </div>
                </div>

                {/* Feature 4 */}
                <div className="flex gap-3 p-3 rounded-2xl border border-slate-800/50 bg-slate-900/30">
                  <div className="p-2 h-fit rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-200">{t.featurePrivacy}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{t.featurePrivacyDesc}</p>
                  </div>
                </div>
              </div>

              {/* Enter Button & Language Toggle */}
              <div className="w-full space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowWelcome(false);
                    // Ensure scroll handlers run after entering
                    setTimeout(() => {
                      window.dispatchEvent(new Event('scroll'));
                    }, 100);
                  }}
                  className="group relative w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 border-0"
                >
                  <span>{t.enterLedger}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </button>

                {/* Welcoming screen language picker */}
                <div className="flex justify-center items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all border-0 ${
                      lang === 'en'
                        ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    English
                  </button>
                  <div className="w-1 h-1 rounded-full bg-slate-800" />
                  <button
                    type="button"
                    onClick={() => setLang('bn')}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all border-0 ${
                      lang === 'bn'
                        ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    বাংলা
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
      
      {/* Top Notice Marquee Banner */}
      <MarqueeBanner lang={lang} loans={loans} />

      {/* Main Premium Navbar */}
      <header className="w-full border-b backdrop-blur-md relative md:sticky md:top-0 z-40 panel-container">
        <div className="max-w-7xl mx-auto px-4 py-3 md:h-16 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-0">
          
          {/* Logo / Title */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-md shadow-indigo-600/20 text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-extrabold tracking-tight bg-gradient-to-r from-indigo-200 via-slate-100 to-purple-200 bg-clip-text text-transparent">
                {t.title}
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">
                {t.subtitle}
              </p>
            </div>
          </div>

          {/* User Info */}
          {(currentUser || guestMode) && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 text-center sm:text-left text-[10px] font-extrabold tracking-wide text-slate-400 bg-slate-950/20 border border-slate-800/40 rounded-xl px-3 py-1.5 md:py-2">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-indigo-400 uppercase">
                <span className={`w-1.5 h-1.5 rounded-full ${guestMode ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'} shrink-0`}></span>
                <span>
                  {lang === 'en' ? 'User:' : 'ব্যবহারকারী:'}{' '}
                  <span className="text-slate-100 font-black">
                    {guestMode ? (lang === 'en' ? 'Guest' : 'অতিথি') : currentUser.name}
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Controls: Sync, Theme & Language Switchers */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            {/* Quick Save & Sync Now Button (Mobile & Web) */}
            {!guestMode && (
              <button
                type="button"
                onClick={handleQuickSyncNow}
                disabled={syncStatus?.state === 'syncing'}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-[10px] font-extrabold uppercase transition-all active:scale-[0.97] disabled:opacity-60 cursor-pointer"
                title={syncStatus?.message || (lang === 'en' ? 'Save & Sync Now' : 'সেভ ও সিঙ্ক করুন')}
              >
                {syncStatus?.state === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 text-sky-400 shrink-0 animate-spin" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                )}
                <span>
                  {syncStatus?.state === 'syncing'
                    ? (lang === 'en' ? 'Syncing...' : 'সিঙ্ক হচ্ছে...')
                    : (lang === 'en' ? 'Sync Now' : 'সিঙ্ক')}
                </span>
              </button>
            )}

            {/* Upgrade App Button */}
            {updateAvailable && (
              <button
                type="button"
                onClick={handleUpgradeApp}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold uppercase transition-all cursor-pointer border-0 shadow-lg shadow-emerald-600/20 animate-pulse"
                title={lang === 'en' ? 'New Update Available! Click to Upgrade App.' : 'নতুন আপডেট পাওয়া গেছে! অ্যাপ আপডেট করতে ক্লিক করুন।'}
              >
                <RefreshCw className="w-3.5 h-3.5 text-white shrink-0 animate-spin" />
                <span>{lang === 'en' ? 'Upgrade' : 'আপডেট করুন'}</span>
              </button>
            )}

            {/* Install / Shortcut Button */}
            {!isStandalone && (
              <button
                type="button"
                onClick={() => setActiveModal('install')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg panel-container text-[10px] font-extrabold uppercase text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/5 transition-all cursor-pointer border-0"
                title={lang === 'en' ? 'Install App / Add Shortcut' : 'অ্যাপ ইনস্টল / শর্টকাট যোগ'}
              >
                <Download className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Add Shortcut' : 'শর্টকাট যোগ'}</span>
              </button>
            )}
            {/* Theme Selector */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg panel-container">
              <Palette className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="bg-transparent border-0 text-[10px] font-extrabold uppercase focus:ring-0 focus:outline-none cursor-pointer py-0.5"
                style={{ color: 'var(--text-color)' }}
              >
                <option value="light" className="bg-[var(--bg-color)] text-[var(--text-color)]">{lang === 'en' ? 'Light Theme' : 'লাইট থিম'}</option>
                <option value="dark" className="bg-[var(--bg-color)] text-[var(--text-color)]">{lang === 'en' ? 'Dark Theme' : 'ডার্ক থিম'}</option>
                <option value="mint" className="bg-[var(--bg-color)] text-[var(--text-color)]">{lang === 'en' ? 'Mint Theme' : 'মিন্ট থিম'}</option>
                <option value="solarized" className="bg-[var(--bg-color)] text-[var(--text-color)]">Solarized</option>
                <option value="dracula" className="bg-[var(--bg-color)] text-[var(--text-color)]">Dracula</option>
                <option value="onedark" className="bg-[var(--bg-color)] text-[var(--text-color)]">One Dark</option>
                <option value="nord" className="bg-[var(--bg-color)] text-[var(--text-color)]">Nord Theme</option>
              </select>
            </div>

            {/* Bilingual Language Switcher */}
            <div className="flex items-center p-0.5 rounded-lg panel-container">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all duration-300 ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-3 py-1 rounded text-[10px] font-extrabold uppercase transition-all duration-300 ${
                  lang === 'bn'
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                বাংলা
              </button>
            </div>

            {/* Logout / Sign In Button */}
            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg panel-container text-[10px] font-extrabold uppercase text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 transition-all cursor-pointer border-0"
                title={lang === 'en' ? 'Log Out' : 'লগ আউট'}
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Log Out' : 'লগ আউট'}</span>
              </button>
            ) : guestMode ? (
              <button
                type="button"
                onClick={() => {
                  setGuestMode(false);
                  setCurrentView('main');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg panel-container text-[10px] font-extrabold uppercase text-indigo-400 hover:text-indigo-350 hover:bg-indigo-500/5 transition-all cursor-pointer border-0 animate-fadeIn"
                title={lang === 'en' ? 'Sign In' : 'লগইন করুন'}
              >
                <Key className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>{lang === 'en' ? 'Sign In' : 'লগইন'}</span>
              </button>
            ) : null}
          </div>

        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full space-y-8">

        {/* Auto Version Update Notification Banner */}
        {apkUpdate?.hasUpdate && !apkUpdateDismissed && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg shadow-emerald-950/30 animate-fadeIn">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-300">
                  {lang === 'en'
                    ? `New App Update Available: v${apkUpdate.versionName}`
                    : `নতুন অ্যাপ আপডেট পাওয়া গেছে: v${apkUpdate.versionName}`}
                </p>
                {apkUpdate.notes && (
                  <p className="text-xs text-slate-300 mt-0.5">{apkUpdate.notes}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              <a
                href={apkUpdate.apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Update Now' : 'আপডেট করুন'}
              </a>
              <button
                type="button"
                onClick={() => setApkUpdateDismissed(true)}
                className="p-2 rounded-xl border border-slate-700/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
                title={lang === 'en' ? 'Later' : 'পরে'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        
        {/* Time & Date Section */}
        <ClockWidget lang={lang} />

        {/* Dropdown Selector */}
        <LedgerSelector 
          currentMonth={currentMonth} 
          setCurrentMonth={setCurrentMonth} 
          lang={lang} 
          t={t} 
        />

        {/* Full Quran Explorer Entry Card */}
        <div className="panel-container border border-slate-800/80 bg-gradient-to-tr from-indigo-900/10 via-purple-900/5 to-slate-900/20 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-xl hover:border-indigo-500/30 group">
          <div className="flex items-center gap-3.5 min-w-0 text-left w-full sm:w-auto">
            <div className="p-3 rounded-2xl bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 group-hover:scale-105 transition-transform shrink-0 shadow-md glow-indigo">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
                {lang === 'en' ? 'Holy Quran Explorer' : 'পবিত্র আল-কুরআন এক্সপ্লোরার'}
                <span className="text-[9px] font-black uppercase bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                  {lang === 'en' ? 'Full Quran' : 'পূর্ণাঙ্গ কুরআন'}
                </span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed max-w-md">
                {lang === 'en'
                  ? 'Read and search all 114 Surahs with complete Arabic script and Bengali translation.'
                  : 'সম্পূর্ণ আরবি হরফ ও বাংলা অনুবাদসহ ১১৪টি সূরা সহজে সন্ধান করুন ও পাঠ করুন।'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('quran')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/10 border-0 shrink-0"
          >
            <span>{lang === 'en' ? 'Explore Quran' : 'কুরআন প্রবেশ করুন'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Hadith Explorer Entry Card (Minimizable) */}
        <div className="panel-container border border-slate-800/80 bg-gradient-to-tr from-emerald-900/10 via-teal-900/5 to-slate-900/20 rounded-3xl overflow-hidden transition-all duration-300 shadow-md">
          <div 
            onClick={() => setHadithCardCollapsed(!hadithCardCollapsed)}
            className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-800/20 transition-all duration-300 select-none group"
          >
            <div className="flex items-center gap-3.5 min-w-0 text-left w-full sm:w-auto">
              <div className="p-3 rounded-2xl bg-emerald-600/15 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform shrink-0 shadow-md shadow-emerald-500/20">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
                  {lang === 'en' ? 'Hadith Explorer' : 'হাদিস এক্সপ্লোরার'}
                  <span className="text-[9px] font-black uppercase bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    {lang === 'en' ? 'Sihah Sittah' : 'সিহাহ সিত্তাহ'}
                  </span>
                </h3>
                {!hadithCardCollapsed && (
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed max-w-md">
                    {lang === 'en'
                      ? 'Read all 6 Sahih Hadith books with Arabic, Bengali, English and Isnaad.'
                      : '৬টি সহীহ হাদিস গ্রন্থ আরবি, বাংলা, ইংরেজি এবং সনদসহ পাঠ করুন।'}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {!hadithCardCollapsed && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentView('hadith');
                  }}
                  className="hidden sm:flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer shadow-lg hover:shadow-emerald-500/10 border-0 shrink-0"
                >
                  <span>{lang === 'en' ? 'Explore Hadith' : 'হাদিস প্রবেশ করুন'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              )}
              {hadithCardCollapsed ? (
                <ChevronDown className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              ) : (
                <ChevronUp className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              )}
            </div>
          </div>

          {/* Mobile Action Button when not collapsed */}
          {!hadithCardCollapsed && (
            <div className="sm:hidden px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('hadith')}
                className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer shadow-lg hover:shadow-emerald-500/10 border-0 shrink-0"
              >
                <span>{lang === 'en' ? 'Explore Hadith' : 'হাদিস প্রবেশ করুন'}</span>
                <ArrowRight className="w-4 h-4 transition-transform" />
              </button>
            </div>
          )}
        </div>

        {/* Daily Reflections Section (Quran, Hadith & Dua) */}
        <div className="panel-container border border-slate-800/80 bg-slate-900/20 rounded-3xl overflow-hidden transition-all duration-300 shadow-md">
          <div 
            onClick={() => setReflectionsCollapsed(!reflectionsCollapsed)}
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800/20 transition-all duration-300 select-none"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
                <Sparkles className="w-4 h-4 shrink-0" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                  {lang === 'en' ? 'Daily Islamic Reflections' : 'প্রতিদিনের ইসলামী অনুধাবন'}
                </h3>
                <p className="text-[9px] text-slate-500 font-medium">
                  {lang === 'en' 
                    ? 'Curated Quranic verse, prophetic Hadith, and Duas for financial barakah'
                    : 'আর্থিক বরকতের জন্য নির্বাচিত কুরআনের আয়াত, হাদিস ও প্রয়োজনীয় দোয়া'}
                </p>
              </div>
            </div>
            
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-slate-800/40 text-slate-400 hover:text-indigo-400 transition-all cursor-pointer border-0 bg-transparent"
              aria-label="Toggle Reflections Section"
            >
              {reflectionsCollapsed ? (
                <ChevronDown className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronUp className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>

          <div className={`${
            reflectionsCollapsed ? 'hidden' : 'block p-5 pt-0 border-t border-slate-800/30 bg-slate-950/20 animate-fadeIn'
          }`}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5">
              <DailyVerseCard lang={lang} t={t} />
              <DailyHadithCard lang={lang} t={t} />
              <DailyDuaCard lang={lang} t={t} />
            </div>
          </div>
        </div>

        {/* Dashboard Cards Row */}
        <DashboardOverview
          income={currentIncome}
          onSaveIncome={handleSaveIncome}
          totalExpenses={totalExpenses}
          activeBorrowed={activeBorrowed}
          activeLent={activeLent}
          lang={lang}
          t={t}
        />

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800/80 gap-6">
          <button
            onClick={() => setActiveTab('expenses')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all relative ${
              activeTab === 'expenses' 
                ? 'text-indigo-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {lang === 'en' ? 'Daily Spends & Analytics' : 'দৈনিক খরচ ও বিশ্লেষণ'}
            {activeTab === 'expenses' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full animate-fadeIn"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('loans')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all relative ${
              activeTab === 'loans' 
                ? 'text-amber-400 font-extrabold' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {lang === 'en' ? 'Debt & Loan Ledger' : 'দেনা-পাওনা লেজার'}
            {activeTab === 'loans' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full animate-fadeIn"></span>
            )}
          </button>
        </div>

        {/* Tab Panels */}
        <div className="space-y-8 animate-fadeIn">
          {guestMode ? (
            <div className="glass-card rounded-3xl p-8 border border-indigo-500/20 bg-slate-900/40 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center space-y-4 max-w-lg mx-auto my-8 animate-scaleUp">
              <div className="p-4 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                <Lock className="w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <h3 className="text-base font-extrabold text-slate-100 tracking-tight">
                {lang === 'en' ? 'Login Required' : 'লগইন প্রয়োজন'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                {lang === 'en' 
                  ? 'To view your personal expense logs, loan balances, and data configurations, please sign in or register an account.'
                  : 'আপনার ব্যক্তিগত খরচের হিসাব, দেনা-পাওনা লেজার এবং সেটিংস দেখতে অনুগ্রহ করে সাইন ইন অথবা রেজিস্টার করুন।'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setGuestMode(false);
                  setCurrentView('main');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/10 border-0 flex items-center gap-2"
              >
                <Key className="w-4 h-4" />
                <span>{lang === 'en' ? 'Sign In / Register' : 'সাইন ইন / রেজিস্টার'}</span>
              </button>
            </div>
          ) : activeTab === 'expenses' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Daily spends column */}
              <div className="lg:col-span-2 space-y-6">
                <ExpenseTracker
                  expenses={expenses}
                  onAddExpense={handleAddExpense}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                  currentMonth={currentMonth}
                  lang={lang}
                  t={t}
                />
              </div>

              {/* Analytics column */}
              <div className="space-y-6">
                <Analytics
                  expenses={expenses}
                  currentMonth={currentMonth}
                  lang={lang}
                  t={t}
                />
                
                {/* Visual storage indicator */}
                <div className="glass-card rounded-2xl p-4 border border-slate-800/80 flex gap-3 text-xs text-slate-400 items-start">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {lang === 'en' 
                      ? 'Local Storage Mode: All calculations are processed locally. Removing browser cookies deletes records.'
                      : 'লোকাল স্টোরেজ মোড: সকল হিসাব আপনার ব্রাউজারে প্রক্রিয়াজাত হচ্ছে। ব্রাউজার ক্যাশ মুছলে সমস্ত তথ্য ডিলিট হবে।'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full">
              <LoanManager
                loans={loans}
                onAddLoan={handleAddLoan}
                onUpdateLoan={handleUpdateLoan}
                onDeleteLoan={handleDeleteLoan}
                currentMonth={currentMonth}
                lang={lang}
                t={t}
              />
            </div>
          )}
        </div>

        {/* Bottom Utility Card: Data Management */}
        {!guestMode && (
          <SettingsPanel
            expenses={expenses}
            loans={loans}
            onResetAll={handleResetAll}
            onImportAll={handleImportAll}
            showToast={showToast}
            currentMonth={currentMonth}
            lang={lang}
            t={t}
            onOpenStorageGuide={() => setActiveModal('storage')}
            currentUser={currentUser}
            syncStatus={syncStatus}
            setSyncStatus={setSyncStatus}
            onSyncNow={runCloudSync}
          />
        )}

        {/* Bottom Utility Card: Export Reports (separate section) */}
        {!guestMode && (
          <ExportPanel
            expenses={expenses}
            loans={loans}
            lang={lang}
            currentUser={currentUser}
          />
        )}

        {/* Bottom Utility Card: Project Documentation & Manual (separate section) */}
        {!guestMode && (currentUser?.name?.toLowerCase() === 'rkarim' || currentUser?.name?.toLowerCase() === 'reazul karim') && (
          <DocumentationPanel
            lang={lang}
            currentUser={currentUser}
          />
        )}

      </main>

      {/* Premium footer */}
      <footer className="w-full bg-slate-950 border-t border-slate-900 py-6 text-[10px] text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-center sm:text-left">
            <p className="flex items-center gap-1 text-slate-400 font-medium justify-center sm:justify-start">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              {t.copyright}
            </p>
            <div className="flex items-center gap-3 justify-center">
              <button 
                type="button" 
                onClick={() => setActiveModal('terms')} 
                className="hover:text-indigo-400 transition-colors underline cursor-pointer bg-transparent border-0 p-0 text-[10px] text-slate-500 font-semibold"
              >
                {t.terms}
              </button>
              <span className="text-slate-800">|</span>
              <button 
                type="button" 
                onClick={() => setActiveModal('privacy')} 
                className="hover:text-indigo-400 transition-colors underline cursor-pointer bg-transparent border-0 p-0 text-[10px] text-slate-500 font-semibold"
              >
                {t.privacy}
              </button>
              <span className="text-slate-800">|</span>
              <button 
                type="button" 
                onClick={() => setActiveModal('storage')} 
                className="hover:text-indigo-400 transition-colors underline cursor-pointer bg-transparent border-0 p-0 text-[10px] text-slate-500 font-semibold flex items-center gap-1"
              >
                {t.storageGuide}
              </button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-slate-600 font-medium text-center sm:text-right">
            <span>
              {t.tagline}
            </span>
            <span className="hidden sm:inline text-slate-800">|</span>
            <a 
              href="https://wa.me/8801303045825" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-emerald-500 hover:text-emerald-400 font-semibold flex items-center gap-1 transition-colors"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.504-5.714-1.465L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.803-4.386 9.805-9.789.002-2.618-1.01-5.079-2.859-6.93-1.849-1.85-4.311-2.863-6.93-2.865-5.409 0-9.81 4.387-9.814 9.791-.002 1.838.491 3.633 1.428 5.176l-.993 3.626 3.738-.979zM17.476 14.39c-.329-.165-1.944-.96-2.244-1.07-.3-.11-.518-.165-.738.165-.219.33-.852 1.07-1.042 1.29-.19.22-.38.247-.709.083-.329-.164-1.389-.512-2.647-1.633-.978-.872-1.637-1.95-1.83-2.28-.19-.33-.02-.508.145-.671.147-.147.328-.384.492-.577.164-.193.22-.33.329-.55.11-.22.055-.412-.028-.577-.082-.165-.738-1.78-.1-2.42-.3-.724-.59-.724-.81-.724-.21-.01-.45-.01-.69-.01-.24 0-.63.09-.96.45-.33.36-1.26 1.23-1.26 3.01 0 1.78 1.3 3.5 1.48 3.73.18.23 2.55 3.9 6.19 5.47.86.37 1.54.59 2.06.76.87.28 1.66.24 2.28.15.7-.1 2.244-.917 2.56-1.8.312-.883.312-1.64.218-1.8-.09-.16-.328-.247-.656-.41z" />
              </svg>
              <span>{t.whatsappHelp}</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Modal Overlays for Legal & Guide */}
      {activeModal && (
        <div 
          className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fadeIn"
          onClick={() => setActiveModal(null)}
        >
          <div 
            className="rounded-2xl p-6 max-w-lg w-full shadow-2xl relative space-y-4 max-h-[85vh] flex flex-col panel-container border border-slate-800/80 animate-scaleUp text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-800/40 pb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 uppercase tracking-wider">
                {activeModal === 'terms' && (
                  <>
                    <FileText className="w-4.5 h-4.5 text-indigo-400" />
                    {t.termsTitle}
                  </>
                )}
                {activeModal === 'privacy' && (
                  <>
                    <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
                    {t.privacyTitle}
                  </>
                )}
                {activeModal === 'storage' && (
                  <>
                    <BookOpen className="w-4.5 h-4.5 text-sky-400" />
                    {t.storageGuideTitle}
                  </>
                )}
                {activeModal === 'install' && (
                  <>
                    <Laptop className="w-4.5 h-4.5 text-indigo-400" />
                    {lang === 'en' ? 'Install App / Add Shortcut' : 'অ্যাপ ইনস্টল / শর্টকাট যোগ'}
                  </>
                )}
              </h3>
              <button 
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer bg-transparent border-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Content */}
            <div className="overflow-y-auto pr-1 flex-1 text-slate-300 text-xs space-y-4 max-h-[55vh]">
              {activeModal === 'storage' && (
                <>
                  <p className="font-medium text-slate-200 leading-relaxed">
                    {t.storageGuideDesc}
                  </p>
                  <ul className="list-decimal list-inside space-y-3.5 pl-1.5 mb-4">
                    {(t.storageGuideSteps || []).map((step, idx) => (
                      <li key={idx} className="leading-relaxed break-words whitespace-normal">
                        <span className="text-slate-300">{step}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* Cache Utilities Guide */}
                  <h4 className="text-xs font-bold text-indigo-400 mt-5 mb-2.5 uppercase tracking-wider border-t border-slate-800/40 pt-4 text-left">
                    {t.utilitiesGuideTitle}
                  </h4>
                  <p className="font-semibold text-slate-200 leading-relaxed mb-3 text-left">
                    {t.utilitiesGuideDesc}
                  </p>
                  <ul className="list-decimal list-inside space-y-3.5 pl-1.5 mb-5 text-left">
                    {(t.utilitiesGuideSteps || []).map((step, idx) => (
                      <li key={idx} className="leading-relaxed break-words whitespace-normal">
                        <span className="text-slate-300">{step}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* Visual Guide Infographic */}
                  <div className="mt-4 border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40 p-1.5 flex flex-col items-center gap-1.5">
                    <img 
                      src={`${import.meta.env.BASE_URL || '/'}data_transfer_guide.png`} 
                      alt="Data Import & Export Transfer Guide" 
                      className="rounded-lg max-w-full h-auto w-full object-cover max-h-56 shadow-md border border-slate-900/60"
                    />
                    <span className="text-[10px] text-slate-500 font-semibold text-center mt-1">
                      {lang === 'en' 
                        ? 'Visual Flow: Export database to file → Upload on new device'
                        : 'ভিজুয়াল ডায়াগ্রাম: ডাটাবেজ ফাইল এক্সপোর্ট করুন → নতুন ডিভাইসে আপলোড করুন'}
                    </span>
                  </div>
                </>
              )}

              {activeModal === 'terms' && (
                <ul className="list-disc list-inside space-y-3.5 pl-1.5">
                  {(t.termsList || []).map((step, idx) => (
                    <li key={idx} className="leading-relaxed break-words whitespace-normal">
                      <span className="text-slate-300">{step}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeModal === 'privacy' && (
                <ul className="list-disc list-inside space-y-3.5 pl-1.5">
                  {(t.privacyList || []).map((step, idx) => (
                    <li key={idx} className="leading-relaxed break-words whitespace-normal">
                      <span className="text-slate-300">{step}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeModal === 'install' && (
                <div className="space-y-5 text-slate-300">
                  <p className="font-semibold text-slate-200">
                    {lang === 'en'
                      ? 'Add WalletLedger Hub to your desktop or mobile home screen to access it instantly like a native app.'
                      : 'সহজে ব্যবহার করতে WalletLedger Hub-কে আপনার ডেক্সটপ বা মোবাইলের হোম স্ক্রিনে শর্টকাট হিসেবে যুক্ত করুন।'}
                  </p>

                  {/* Option 1: PWA Install (Supported by Chrome/Edge/Android) */}
                  {deferredPrompt ? (
                    <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex flex-col gap-3">
                      <h4 className="text-xs font-extrabold text-indigo-400 flex items-center gap-1.5 uppercase">
                        <Download className="w-4 h-4" />
                        {lang === 'en' ? 'Direct Installation' : 'সরাসরি ইনস্টলেশন'}
                      </h4>
                      <p className="text-[11px] leading-relaxed text-slate-400">
                        {lang === 'en'
                          ? 'Your browser supports direct installation. Click below to install it instantly.'
                          : 'আপনার ব্রাউজারে সরাসরি ইনস্টল করার সুবিধা রয়েছে। নিচের বাটনে ক্লিক করে ইনস্টল করুন।'}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          deferredPrompt.prompt();
                          const { outcome } = await deferredPrompt.userChoice;
                          console.log(`User response to install prompt: ${outcome}`);
                          setDeferredPrompt(null);
                          setActiveModal(null);
                        }}
                        className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors cursor-pointer border-0 w-full sm:w-auto self-start"
                      >
                        {lang === 'en' ? 'Install Application' : 'অ্যাপ্লিকেশন ইনস্টল করুন'}
                      </button>
                    </div>
                  ) : null}

                  {/* Option 2: Windows / Mac Desktop Shortcut Download */}
                  <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex flex-col gap-3">
                    <h4 className="text-xs font-extrabold text-indigo-400 flex items-center gap-1.5 uppercase">
                      <Monitor className="w-4 h-4" />
                      {lang === 'en' ? 'Windows & Mac Desktop Shortcut' : 'উইন্ডোজ ও ম্যাক ডেক্সটপ শর্টকাট'}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      {lang === 'en'
                        ? 'Download a shortcut file. Double-clicking it will instantly open the ledger in your web browser.'
                        : 'ডেক্সটপ শর্টকাট ফাইল ডাউনলোড করুন। এটি ডাবল-ক্লিক করলেই সরাসরি আপনার লেজার ওপেন হবে।'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const urlContent = `[InternetShortcut]\r\nURL=https://Reazul94.github.io/expense-loan-ledger/\r\n`;
                        const blob = new Blob([urlContent], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = 'WalletLedger_Hub.url';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                        setActiveModal(null);
                      }}
                      className="px-4 py-2 text-xs font-bold bg-indigo-900/60 hover:bg-indigo-900 text-slate-200 border border-indigo-500/20 rounded-lg transition-colors cursor-pointer w-full sm:w-auto self-start flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {lang === 'en' ? 'Download Desktop Shortcut' : 'ডেক্সটপ শর্টকাট ডাউনলোড'}
                    </button>
                  </div>

                  {/* Option 3: Mobile Home Screen Steps */}
                  <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 flex flex-col gap-3">
                    <h4 className="text-xs font-extrabold text-indigo-400 flex items-center gap-1.5 uppercase">
                      <Smartphone className="w-4 h-4" />
                      {lang === 'en' ? 'Mobile Home Screen Guide' : 'মোবাইল হোম স্ক্রিন গাইড'}
                    </h4>
                    
                    <div className="space-y-3.5 text-[11px] text-slate-400">
                      <div>
                        <span className="font-extrabold text-slate-200">Android (Chrome/Firefox):</span>
                        <p className="leading-relaxed">
                          {lang === 'en'
                            ? 'Tap the three dots (menu) in top-right and select "Install App" or "Add to Home screen".'
                            : 'ডানদিকের থ্রি-ডটস মেনু চেপে "Install App" বা "Add to Home screen" নির্বাচন করুন।'}
                        </p>
                      </div>
                      <div className="border-t border-slate-800/30 pt-2.5">
                        <span className="font-extrabold text-slate-200">iOS iPhone/iPad (Safari):</span>
                        <p className="leading-relaxed">
                          {lang === 'en'
                            ? 'Tap the "Share" button at the bottom of Safari, scroll down, and select "Add to Home Screen".'
                            : 'সাফারির নিচে থাকা "Share" বাটনটি আলতো চাপুন এবং নিচে স্ক্রল করে "Add to Home Screen" নির্বাচন করুন।'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer button */}
            <div className="flex justify-end pt-3 border-t border-slate-800/40">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors cursor-pointer border-0"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Floating scroll to top/bottom arrows */}
      {(showScrollUp || showScrollDown) && (
        <div className="fixed bottom-24 right-4 flex flex-col gap-3.5 z-40">
          {showScrollUp && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-11 h-11 rounded-full panel-container border border-slate-800 bg-slate-900/90 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 hover:border-indigo-500/30 flex items-center justify-center transition-all cursor-pointer shadow-xl glow-indigo border-0 active:scale-90"
              title={lang === 'en' ? 'Scroll to Top' : 'উপরে যান'}
            >
              <ChevronsUp className="w-5 h-5 shrink-0" />
            </button>
          )}
          {showScrollDown && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
              className="w-11 h-11 rounded-full panel-container border border-slate-800 bg-slate-900/90 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 hover:border-indigo-500/30 flex items-center justify-center transition-all cursor-pointer shadow-xl glow-indigo border-0 active:scale-90"
              title={lang === 'en' ? 'Scroll to Bottom' : 'নিচে যান'}
            >
              <ChevronsDown className="w-5 h-5 shrink-0" />
            </button>
          )}
        </div>
      )}

      {/* Floating Toast notifications container */}
      <div className="fixed bottom-5 right-5 flex flex-col gap-2.5 z-50 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-indigo-500/30 bg-slate-900/90 text-slate-100 text-xs font-semibold shadow-2xl backdrop-blur-md glow-indigo animate-slideIn pointer-events-auto"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>


    </div>
  );
}
