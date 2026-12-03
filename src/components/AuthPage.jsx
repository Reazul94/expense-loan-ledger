import React, { useState, useEffect, useRef } from 'react';
import { Wallet, Phone, Mail, Lock, User, Key, ArrowRight, ArrowLeft, RefreshCw, AlertCircle, CheckCircle, Info, Smartphone, Laptop, Download, X, ArrowDownToLine, BookOpen, Upload, Eye, ChevronDown, ChevronUp, FileJson, Sparkles } from 'lucide-react';
import FeatureCarousel from './FeatureCarousel';

export default function AuthPage({ lang, setLang, onLoginSuccess, onGuestAccess }) {
  const [view, setView] = useState('login'); // 'login', 'register', 'forgot', 'reset'
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  
  const [simulatedMailModal, setSimulatedMailModal] = useState(null); // stores { email, code }
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showMobileInstallModal, setShowMobileInstallModal] = useState(false);

  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showPWA, setShowPWA] = useState(false);

  const handleAuthImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonData = JSON.parse(event.target.result);
        let count = 0;
        Object.keys(jsonData).forEach(key => {
          localStorage.setItem(key, jsonData[key]);
          count++;
        });
        if(count > 0) {
           setSuccess(lang === 'en' ? 'Data imported successfully! You can now log in.' : 'ডাটা সফলভাবে ইমপোর্ট হয়েছে! আপনি এখন লগইন করতে পারেন।');
        } else {
           setError(lang === 'en' ? 'File is empty or invalid.' : 'ফাইলটি খালি বা অবৈধ।');
        }
      } catch (err) {
        setError(lang === 'en' ? 'Invalid JSON backup file!' : 'অবৈধ JSON ব্যাকআপ ফাইল!');
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  useEffect(() => {
    setIsMobileDevice(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    const handlePrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handlePrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
    };
  }, []);

  // Localized Strings
  const t = {
    en: {
      login: "Login to Ledger",
      register: "Create Account",
      forgot: "Forgot Password?",
      reset: "Reset Password",
      name: "Full Name",
      mobile: "Mobile Number",
      email: "Email Address",
      password: "Password",
      confirmPassword: "Confirm Password",
      newPassword: "New Password",
      confirmNewPassword: "Confirm New Password",
      submitLogin: "Sign In",
      submitRegister: "Register",
      submitForgot: "Send Recovery Code",
      submitReset: "Update Password",
      backToLogin: "Back to Login",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      errEmpty: "Please fill in all fields.",
      errMatch: "Passwords do not match.",
      errMobile: "Please enter a valid 11-digit mobile number.",
      errEmail: "Please enter a valid email address.",
      errUserExists: "An account with this mobile number already exists.",
      errInvalidCred: "Invalid mobile number or password.",
      errInvalidEmail: "Email not found.",
      errInvalidCode: "Invalid recovery code.",
      successReg: "Account registered successfully! Please log in.",
      successForgot: "A recovery code has been simulated.",
      successReset: "Password updated successfully! Please log in with your new password.",
      simulationTitle: "Simulated Recovery Email Outbox",
      simulationBody: "Since this ledger runs locally on your browser, a real email was not sent. We simulated sending the recovery code to:",
      simulationCode: "Your Verification Code:",
      simulationEnter: "Please write down this code and enter it on the next screen.",
      verify: "Verify & Proceed",
      upgradeTitle: "Upgrade & Data Security Guide",
      upgradeDeployTitle: "App Upgrades & Deployments",
      upgradeDeployDesc: "If a new update is launched, simply reload the page or close & reopen the app (if installed as PWA) to activate the latest features. Your stored ledger data is completely safe.",
      upgradeBackupTitle: "Local-Only Storage Warning",
      upgradeBackupDesc: "This ledger is serverless and runs 100% offline. All accounts, passwords, and entries reside locally in your browser cache. Please back up/export your database regularly from Settings to prevent data loss."
    },
    bn: {
      login: "লেজারে লগইন করুন",
      register: "নতুন অ্যাকাউন্ট তৈরি",
      forgot: "পাসওয়ার্ড ভুলে গেছেন?",
      reset: "পাসওয়ার্ড রিসেট",
      name: "সম্পূর্ণ নাম",
      mobile: "মোবাইল নম্বর",
      email: "ইমেইল ঠিকানা",
      password: "পাসওয়ার্ড",
      confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন",
      newPassword: "নতুন পাসওয়ার্ড",
      confirmNewPassword: "নতুন পাসওয়ার্ড নিশ্চিত করুন",
      submitLogin: "প্রবেশ করুন",
      submitRegister: "নিবন্ধন করুন",
      submitForgot: "রিকভারি কোড পাঠান",
      submitReset: "পাসওয়ার্ড পরিবর্তন করুন",
      backToLogin: "লগইন পেজে ফিরুন",
      noAccount: "অ্যাকাউন্ট নেই?",
      haveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
      errEmpty: "অনুগ্রহ করে সব তথ্য প্রদান করুন।",
      errMatch: "পাসওয়ার্ড দুটি মেলেনি।",
      errMobile: "অনুগ্রহ করে একটি সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।",
      errEmail: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।",
      errUserExists: "এই মোবাইল নম্বর দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা হয়েছে।",
      errInvalidCred: "মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়।",
      errInvalidEmail: "ইমেইল ঠিকানাটি খুঁজে পাওয়া যায়নি।",
      errInvalidCode: "ভেরিফিকেশন কোডটি সঠিক নয়।",
      successReg: "অ্যাকাউন্ট নিবন্ধন সফল হয়েছে! অনুগ্রহ করে লগইন করুন।",
      successForgot: "একটি রিকভারি কোড পাঠানো হয়েছে (সিমুলেশন)।",
      successReset: "পাসওয়ার্ড পরিবর্তন সফল হয়েছে! নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
      simulationTitle: "ইমেইল আউটবক্স (সিমুলেশন)",
      simulationBody: "যেহেতু এই হিসাবরক্ষক অ্যাপটি সম্পূর্ণ অফলাইনে চলে, কোনো বাস্তব ইমেইল পাঠানো হয়নি। নিচের ঠিকানায় ইমেইল পাঠানোর সিমুলেশন করা হয়েছে:",
      simulationCode: "ভেরিফিকেশন কোড:",
      simulationEnter: "অনুগ্রহ করে কোডটি লিখে পরবর্তী স্ক্রিনে প্রবেশ করান।",
      verify: "কোড যাচাই করুন",
      upgradeTitle: "আপগ্রেড ও ডাটা নিরাপত্তা গাইড",
      upgradeDeployTitle: "অ্যাপ আপগ্রেড এবং আপডেট",
      upgradeDeployDesc: "নতুন কোনো আপডেট আসলে পেজটি রিফ্রেশ করুন অথবা PWA ইনস্টল করা থাকলে অ্যাপটি বন্ধ করে পুনরায় চালু করুন। আপনার লোকাল ডাটা নিরাপদ থাকবে।",
      upgradeBackupTitle: "লোকাল স্টোরেজ সতর্কতা",
      upgradeBackupDesc: "এই অ্যাপটি সম্পূর্ণ অফলাইনে কাজ করে। সকল অ্যাকাউন্ট এবং হিসাবের ডাটা আপনার ব্রাউজারের লোকাল ক্যাশে থাকে। ডাটা হারানোর ঝুঁকি এড়াতে নিয়মিত ব্যাকআপ ফাইল (JSON) ডাউনলোড করুন।"
    }
  }[lang];

  const validateMobile = (num) => {
    return /^[0-9]{11}$/.test(num);
  };

  const validateEmail = (mail) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
  };

  const getUsers = () => {
    return JSON.parse(localStorage.getItem('expense_hub_users') || '[]');
  };

  const saveUsers = (usersList) => {
    localStorage.setItem('expense_hub_users', JSON.stringify(usersList));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!mobile || !password) {
      setError(t.errEmpty);
      return;
    }

    const users = getUsers();
    const user = users.find(u => u.mobile === mobile && u.password === password);

    if (user) {
      onLoginSuccess(user);
    } else {
      setError(t.errInvalidCred);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !mobile || !email || !password || !confirmPassword) {
      setError(t.errEmpty);
      return;
    }

    if (!validateMobile(mobile)) {
      setError(t.errMobile);
      return;
    }

    if (!validateEmail(email)) {
      setError(t.errEmail);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.errMatch);
      return;
    }

    const users = getUsers();
    if (users.some(u => u.mobile === mobile)) {
      setError(t.errUserExists);
      return;
    }

    const newUser = { name, mobile, email, password };
    users.push(newUser);
    saveUsers(users);

    setSuccess(t.successReg);
    setView('login');
    // Clear registration fields
    setName('');
    setMobile('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!recoveryEmail) {
      setError(t.errEmpty);
      return;
    }

    if (!validateEmail(recoveryEmail)) {
      setError(t.errEmail);
      return;
    }

    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === recoveryEmail.toLowerCase());

    if (!user) {
      setError(t.errInvalidEmail);
      return;
    }

    // Generate a random 6-digit recovery code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRecoveryCode(code);
    
    // Open the simulated email outbox modal
    setSimulatedMailModal({ email: recoveryEmail, code });
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError('');

    if (enteredCode === recoveryCode) {
      setView('reset');
      setError('');
    } else {
      setError(t.errInvalidCode);
    }
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError('');

    if (!newPassword || !confirmNewPassword) {
      setError(t.errEmpty);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError(t.errMatch);
      return;
    }

    const users = getUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === recoveryEmail.toLowerCase());

    if (userIndex !== -1) {
      users[userIndex].password = newPassword;
      saveUsers(users);
      
      setSuccess(t.successReset);
      setView('login');
      // Reset values
      setRecoveryEmail('');
      setRecoveryCode('');
      setEnteredCode('');
      setNewPassword('');
      setConfirmNewPassword('');
    } else {
      setError(t.errInvalidEmail);
    }
  };

  const handleDownloadShortcut = () => {
    const shortcutContent = `[InternetShortcut]\nURL=${window.location.origin}${window.location.pathname}\nIconIndex=0`;
    const blob = new Blob([shortcutContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "WalletLedger_Hub.url";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone || document.referrer.includes('android-app://');

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4 bg-[#080c14] text-slate-100 select-none relative overflow-x-hidden">
      
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[40%] w-[40%] h-[40%] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />

      {/* Two-column layout: Carousel (left) + Form (right) */}
      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-8 z-10 animate-fadeIn">

        {/* LEFT: Feature Showcase Carousel */}
        <div className="w-full lg:w-[52%] flex flex-col items-center">
          {/* App brand above carousel on desktop */}
          <div className="flex items-center gap-2.5 mb-5 self-start">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-600/30 text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold bg-gradient-to-r from-indigo-200 to-slate-100 bg-clip-text text-transparent">
                WalletLedger Hub
              </h1>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
                {lang === 'bn' ? 'আপনার সম্পূর্ণ আর্থিক সহচর' : 'Your Complete Financial Companion'}
              </p>
            </div>
          </div>
          <FeatureCarousel lang={lang} />
        </div>

        {/* Divider line (desktop only) */}
        <div className="hidden lg:block w-px h-[420px] bg-gradient-to-b from-transparent via-slate-700/50 to-transparent shrink-0" />

        {/* RIGHT: Auth Form Glass Card */}
        <div className="w-full lg:w-[44%]">
      <div className="w-full p-6 md:p-8 rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl flex flex-col items-center">
        
        {/* Brand Header (shown on mobile only since desktop has it above) */}
        <div className="flex flex-col items-center mb-6 lg:hidden">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-600/30 text-white">
            <Wallet className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold mt-3 bg-gradient-to-r from-indigo-200 to-slate-100 bg-clip-text text-transparent">
            WalletLedger Hub
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
            {t[view]}
          </p>
        </div>
        {/* View title (desktop only, since mobile header shows it) */}
        <p className="hidden lg:block text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">
          {t[view]}
        </p>

        {/* Language selector in AuthPage */}
        {setLang && (
          <div className="flex justify-center items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase transition-all border-0 ${
                lang === 'en'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : 'text-slate-500 hover:text-slate-300 bg-transparent'
              }`}
            >
              EN
            </button>
            <div className="w-1 h-1 rounded-full bg-slate-800" />
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase transition-all border-0 ${
                lang === 'bn'
                  ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                  : 'text-slate-500 hover:text-slate-300 bg-transparent'
              }`}
            >
              বাংলা
            </button>
          </div>
        )}

        {/* Global Error Alert */}
        {error && (
          <div className="w-full flex items-center gap-2 p-3.5 mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Global Success Alert */}
        {success && (
          <div className="w-full flex items-center gap-2 p-3.5 mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-semibold animate-fadeIn">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* --- VIEW: LOGIN --- */}
        {view === 'login' && (
          <form onSubmit={handleLogin} className="w-full space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Phone className="w-3.5 h-3.5 text-indigo-400" />
                {t.mobile}
              </label>
              <input
                type="text"
                maxLength={11}
                placeholder="e.g. 01712345678"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs sm:text-sm text-slate-200 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center pr-0.5">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  {t.password}
                </label>
                <button
                  type="button"
                  onClick={() => { setError(''); setSuccess(''); setView('forgot'); }}
                  className="text-[10px] font-extrabold text-indigo-400 hover:text-indigo-300 transition-colors border-0 bg-transparent cursor-pointer font-sans"
                >
                  {t.forgot}
                </button>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs sm:text-sm text-slate-200 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20 active:scale-98 border-0 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{t.submitLogin}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-slate-400 pt-3">
              {t.noAccount}{' '}
              <button
                type="button"
                onClick={() => { setError(''); setSuccess(''); setView('register'); }}
                className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors border-0 bg-transparent cursor-pointer"
              >
                {t.submitRegister}
              </button>
            </p>

            {/* Guest Access Button */}
            {onGuestAccess && (
              <div className="w-full pt-3 mt-1 border-t border-slate-800/50">
                <button
                  type="button"
                  onClick={onGuestAccess}
                  className="w-full py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/50 hover:border-indigo-500/30 text-slate-300 hover:text-indigo-300 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Browse as Guest (Quran & Reflections)' : 'গেস্ট হিসেবে ব্রাউজ করুন (কুরআন ও অনুধাবন)'}</span>
                </button>
              </div>
            )}
          </form>
        )}

        {/* --- VIEW: REGISTER --- */}
        {view === 'register' && (
          <form onSubmit={handleRegister} className="w-full space-y-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                {t.name}
              </label>
              <input
                type="text"
                placeholder="Reazul Karim"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs text-slate-200 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Phone className="w-3.5 h-3.5 text-indigo-400" />
                {t.mobile}
              </label>
              <input
                type="text"
                maxLength={11}
                placeholder="11 digits e.g. 017XXXXXXXX"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs text-slate-200 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                {t.email}
              </label>
              <input
                type="email"
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs text-slate-200 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  {t.password}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs text-slate-200 outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5 truncate">
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                  {t.confirmPassword}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs text-slate-200 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20 active:scale-98 border-0 cursor-pointer text-center"
            >
              {t.submitRegister}
            </button>

            <p className="text-[11px] text-center text-slate-400 pt-2">
              {t.haveAccount}{' '}
              <button
                type="button"
                onClick={() => { setError(''); setView('login'); }}
                className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors border-0 bg-transparent cursor-pointer"
              >
                {t.submitLogin}
              </button>
            </p>
          </form>
        )}

        {/* --- VIEW: FORGOT PASSWORD --- */}
        {view === 'forgot' && (
          <form onSubmit={handleForgot} className="w-full space-y-4">
            <p className="text-[10px] text-slate-400 leading-relaxed text-center font-semibold uppercase tracking-wider mb-2">
              {lang === 'en' ? 'Enter your registered email address to recover your account.' : 'অ্যাকাউন্ট রিকভার করতে আপনার নিবন্ধিত ইমেইল ঠিকানাটি লিখুন।'}
            </p>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                {t.email}
              </label>
              <input
                type="email"
                placeholder="example@mail.com"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs sm:text-sm text-slate-200 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20 active:scale-98 border-0 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{t.submitForgot}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => { setError(''); setSuccess(''); setView('login'); }}
              className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 text-[10px] font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 bg-transparent"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.backToLogin}
            </button>
          </form>
        )}

        {/* --- VIEW: VERIFY RECOVERY CODE --- */}
        {view === 'verify' && (
          <form onSubmit={handleVerifyCode} className="w-full space-y-4">
            <p className="text-[10px] text-slate-400 leading-relaxed text-center font-semibold uppercase tracking-wider mb-2">
              {lang === 'en' ? 'Check the simulated email outbox below and write the code.' : 'নিচের সিমুলেটেড আউটবক্স থেকে কোডটি দেখে তা টাইপ করুন।'}
            </p>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Key className="w-3.5 h-3.5 text-indigo-400" />
                {t.enterCode}
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="e.g. 123456"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 text-center tracking-widest text-lg font-bold rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-slate-200 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20 active:scale-98 border-0 cursor-pointer text-center font-sans"
            >
              {t.verify}
            </button>

            <button
              type="button"
              onClick={() => { setError(''); setSuccess(''); setView('login'); }}
              className="w-full py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 text-[10px] font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 bg-transparent"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.backToLogin}
            </button>
          </form>
        )}

        {/* --- VIEW: RESET PASSWORD --- */}
        {view === 'reset' && (
          <form onSubmit={handleResetPassword} className="w-full space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                {t.newPassword}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs sm:text-sm text-slate-200 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5 pl-0.5">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                {t.confirmNewPassword}
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-xs sm:text-sm text-slate-200 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-indigo-600/20 active:scale-98 border-0 cursor-pointer text-center font-sans"
            >
              {t.submitReset}
            </button>
          </form>
        )}

      </div>

      {/* --- SIMULATED MAIL OUTBOX MODAL --- */}
      {simulatedMailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-3xl border border-indigo-500/30 bg-slate-900/90 glow-indigo shadow-2xl space-y-4">
            
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-100 tracking-tight uppercase">
                {t.simulationTitle}
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              {t.simulationBody}
            </p>

            <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                {lang === 'en' ? 'Recipient' : 'প্রাপক'}
              </span>
              <span className="text-xs text-indigo-400 font-extrabold select-all">
                {simulatedMailModal.email}
              </span>
              
              <div className="w-full h-px bg-slate-800 my-3" />

              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-1">
                {t.simulationCode}
              </span>
              <span className="text-2xl font-black tracking-widest bg-gradient-to-r from-indigo-200 to-slate-100 bg-clip-text text-transparent select-all">
                {simulatedMailModal.code}
              </span>
            </div>

            <p className="text-[10px] text-slate-500 text-center font-semibold leading-relaxed">
              {t.simulationEnter}
            </p>

            <button
              type="button"
              onClick={() => {
                setSimulatedMailModal(null);
                setView('verify');
                setSuccess(t.successForgot);
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider transition-all border-0 cursor-pointer text-center"
            >
              {lang === 'en' ? 'Close & Verify Code' : 'বন্ধ করুন এবং কোড যাচাই করুন'}
            </button>

          </div>
        </div>
      )}

      </div>
      </div>

      {/* Upgrade & Security Guide Card */}
      <div className="w-full max-w-5xl mt-6 grid grid-cols-1 md:grid-cols-2 gap-5 z-10 animate-fadeIn">
        
        {/* Card 1: Upgrade & Data Security */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md overflow-hidden">
          {/* Header */}
          <div 
            onClick={() => setShowUpgrade(!showUpgrade)}
            className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-800/20 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/10 shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                {t.upgradeTitle}
              </h3>
            </div>
            {showUpgrade ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>

          {/* Content */}
          {showUpgrade && (
            <div className="px-5 pb-5 space-y-4 animate-fadeIn border-t border-slate-800/50 pt-4">
              {/* Step 1: Upgrades */}
              <div className="space-y-1">
                <h4 className="text-[10px] font-extrabold uppercase text-indigo-400 tracking-wider">
                  {t.upgradeDeployTitle}
                </h4>
                <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
                  {t.upgradeDeployDesc}
                </p>
              </div>

              {/* Step 2: Storage warning */}
              <div className="space-y-1">
                <h4 className="text-[10px] font-extrabold uppercase text-amber-550 tracking-wider flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
                  {t.upgradeBackupTitle}
                </h4>
                <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
                  {t.upgradeBackupDesc}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Card 2: Data Import / Backup Guide */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md overflow-hidden flex flex-col justify-between">
          <div>
            {/* Header */}
            <div 
              onClick={() => setShowImport(!showImport)}
              className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-800/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-600/15 text-emerald-400 border border-emerald-500/10 shrink-0">
                  <ArrowDownToLine className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">
                  {lang === 'en' ? 'Data Import & Backup Guide' : 'ডাটা ইমপোর্ট ও ব্যাকআপ গাইড'}
                </h3>
              </div>
              {showImport ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </div>

            {/* Content */}
            {showImport && (
              <div className="px-5 pb-5 space-y-4 animate-fadeIn border-t border-slate-800/50 pt-4">
                {/* Step 1: Export */}
                <div className="space-y-1">
                  <h4 className="text-[10px] font-extrabold uppercase text-emerald-400 tracking-wider">
                    {lang === 'en' ? 'Export Your Data' : 'ডাটা এক্সপোর্ট করুন'}
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
                    {lang === 'en'
                      ? 'After logging in, go to Settings panel → click "Export JSON Backup". This downloads all your expenses, loans and income records as a JSON file.'
                      : 'লগইন করার পর সেটিংস প্যানেলে যান → "ডাটা এক্সপোর্ট" বাটনে ক্লিক করুন। এটি আপনার সমস্ত খরচ, দেনা-পাওনা ও আয়ের তথ্য JSON ফাইল হিসেবে ডাউনলোড করবে।'}
                  </p>
                </div>

                {/* Step 2: Import */}
                <div className="space-y-1">
                  <h4 className="text-[10px] font-extrabold uppercase text-indigo-400 tracking-wider">
                    {lang === 'en' ? 'Import / Restore Backup' : 'ব্যাকআপ ইমপোর্ট / পুনরুদ্ধার'}
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
                    {lang === 'en'
                      ? 'To restore data on a new device or after clearing cache: Click the "Import Backup" button below and select your previously exported .json file. All records will be restored instantly.'
                      : 'নতুন ডিভাইসে বা ক্যাশ মুছে যাওয়ার পর ডাটা পুনরুদ্ধার করতে: নিচের "ইমপোর্ট ব্যাকআপ" বাটনে ক্লিক করে পূর্বে এক্সপোর্ট করা .json ফাইলটি সিলেক্ট করুন। সকল তথ্য স্বয়ংক্রিয়ভাবে রিস্টোর হবে।'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Persistent Action Footer in Card 2 */}
          {showImport && (
            <div className="px-5 pb-5 mt-auto">
              <label className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                <FileJson className="w-4 h-4" />
                {lang === 'en' ? 'Import Backup (JSON)' : 'ব্যাকআপ ইমপোর্ট করুন'}
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleAuthImport}
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* ── PWA Installation Card ─────────────────────────────────────────── */}
      {!isStandalone && (
        <div className="w-full max-w-5xl mt-6 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-900/40 backdrop-blur-md z-10 overflow-hidden animate-fadeIn">
          {/* Card Header */}
          <div 
            onClick={() => setShowPWA(!showPWA)}
            className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center shrink-0">
                <Smartphone className="w-4.5 h-4.5 text-indigo-400 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <h3 className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider">
                  {lang === 'en' ? '📱 Install WalletLedger Hub Mobile App' : '📱 মোবাইল বা ডেক্সটপে অ্যাপ ইনস্টল করুন'}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'en'
                    ? 'Get the ultimate app experience. Run standalone, offline, and add an icon to your device home screen.'
                    : 'অ্যাপ ব্যবহারের দুর্দান্ত অভিজ্ঞতা পেতে এটি হোম স্ক্রিনে শর্টকাট হিসেবে যুক্ত করুন এবং ইন্টারনেট ছাড়াই ব্যবহার করুন।'}
                </p>
              </div>
            </div>
            {showPWA ? <ChevronUp className="w-5 h-5 text-indigo-400" /> : <ChevronDown className="w-5 h-5 text-indigo-400" />}
          </div>

          {/* Body Content */}
          {showPWA && (
            <div className="px-5 pb-5 pt-2 flex flex-col md:flex-row gap-5 border-t border-indigo-500/15">
              {/* Option 1: Direct PWA Install Button or Mobile/Desktop Custom Fallback */}
              {deferredPrompt ? (
                <div className="flex-1 p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/10 flex flex-col justify-between gap-3 shadow-inner">
                  <div>
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 animate-bounce" />
                      {lang === 'en' ? 'Direct One-Click Install' : 'এক-ক্লিকে সরাসরি ইনস্টল'}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {lang === 'en'
                        ? 'Your browser supports instant installation. Click below to add it directly to your device.'
                        : 'আপনার ব্রাউজারে সরাসরি ইনস্টল করার সুবিধা রয়েছে। দ্রুত যোগ করতে নিচের বাটনে ক্লিক করুন।'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      deferredPrompt.prompt();
                      const { outcome } = await deferredPrompt.userChoice;
                      console.log(`User response to PWA prompt: ${outcome}`);
                      setDeferredPrompt(null);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer border-0 text-center uppercase tracking-wider shadow-md shadow-indigo-600/20"
                  >
                    {lang === 'en' ? 'Install Application' : 'অ্যাপ ইনস্টল করুন'}
                  </button>
                </div>
              ) : isMobileDevice ? (
                <div className="flex-1 p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/10 flex flex-col justify-between gap-3 shadow-inner">
                  <div>
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 animate-pulse" />
                      {lang === 'en' ? 'Mobile App Shortcuts' : 'মোবাইল অ্যাপ শর্টকাট'}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {lang === 'en'
                        ? 'Learn how to easily install WalletLedger Hub PWA on your iPhone or Android.'
                        : 'কীভাবে সহজেই আপনার আইফোন বা অ্যান্ড্রয়েডে অ্যাপটি ইনস্টল করবেন তা জানুন।'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMobileInstallModal(true)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer border-0 text-center uppercase tracking-wider shadow-md shadow-indigo-600/20"
                  >
                    {lang === 'en' ? 'Install Guide' : 'ইনস্টলেশন গাইড'}
                  </button>
                </div>
              ) : (
                <div className="flex-1 p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/10 flex flex-col justify-between gap-3 shadow-inner">
                  <div>
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 animate-bounce" />
                      {lang === 'en' ? 'Download Desktop App' : 'ডেস্কটপ অ্যাপ ডাউনলোড'}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {lang === 'en'
                        ? 'Download the desktop app launcher shortcut to open the WalletLedger Hub instantly.'
                        : 'ডেস্কটপ লঞ্চার শর্টকাট ফাইলটি ডাউনলোড করুন, যা ডাবল-ক্লিক করলেই সরাসরি লেজার ওপেন হবে।'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadShortcut}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer border-0 text-center uppercase tracking-wider shadow-md shadow-indigo-600/20"
                  >
                    {lang === 'en' ? 'Download Shortcut App' : 'অ্যাপ শর্টকাট ডাউনলোড করুন'}
                  </button>
                </div>
              )}

              {/* Option 2: Step-by-Step Manual Installation Guides */}
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 bg-slate-950/30 rounded-xl border border-slate-800/80">
                  <h5 className="text-[10px] font-extrabold uppercase text-slate-200 tracking-wider flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-indigo-400" />
                    {lang === 'en' ? 'iOS / iPhone (Safari)' : 'iOS / আইফোন (Safari)'}
                  </h5>
                  <ol className="list-decimal pl-4 mt-1.5 space-y-1 text-[10px] text-slate-400 leading-normal font-medium font-sans">
                    <li>{lang === 'en' ? 'Open Safari and go to this web address' : 'Safari ব্রাউজার দিয়ে এই সাইটে প্রবেশ করুন'}</li>
                    <li>{lang === 'en' ? 'Tap the "Share" button in bottom menu' : 'নিচের মেনুর "Share" বাটনে আলতো চাপুন'}</li>
                    <li>{lang === 'en' ? 'Select "Add to Home Screen"' : '"Add to Home Screen" অপশনটি সিলেক্ট করুন'}</li>
                  </ol>
                </div>

                <div className="p-3.5 bg-slate-950/30 rounded-xl border border-slate-800/80">
                  <h5 className="text-[10px] font-extrabold uppercase text-slate-200 tracking-wider flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-emerald-400" />
                    {lang === 'en' ? 'Android / Chrome' : 'অ্যান্ড্রয়েড / Chrome'}
                  </h5>
                  <ol className="list-decimal pl-4 mt-1.5 space-y-1 text-[10px] text-slate-400 leading-normal font-medium font-sans">
                    <li>{lang === 'en' ? 'Tap the 3 dots (menu) in top-right corner' : 'উপরের ডানদিকের ৩টি ডট (মেনু) বাটনে চাপুন'}</li>
                    <li>{lang === 'en' ? 'Select "Install App" or "Add to Home screen"' : '"Install App" অথবা "Add to Home screen" চাপুন'}</li>
                    <li>{lang === 'en' ? 'Click "Install" to download to phone' : 'ইনস্টলেশন নিশ্চিত করে ফোনে যোগ করুন'}</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile PWA Installation Guide Modal */}
      {showMobileInstallModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
          <div className="rounded-3xl border border-indigo-500/20 bg-slate-900/95 shadow-2xl p-6 relative flex flex-col max-h-[85vh] overflow-hidden text-left max-w-md w-full">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-indigo-400 animate-pulse" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-100">
                  {lang === 'en' ? 'Mobile Installation Steps' : 'মোবাইল ইনস্টলেশন নির্দেশিকা'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileInstallModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer bg-transparent border-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Content list */}
            <div className="overflow-y-auto space-y-5 py-4 font-sans pr-1 flex-1 text-xs">
              
              {/* Apple iOS Safari */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/80 space-y-2.5">
                <h4 className="font-extrabold text-indigo-300 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
                  {lang === 'en' ? 'iOS iPhone & iPad (Safari Only)' : 'iOS আইফোন ও আইপ্যাড (Safari)'}
                </h4>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-300 font-medium leading-relaxed">
                  <li>{lang === 'en' ? 'Open this web link inside your Safari browser.' : 'Safari ব্রাউজার দিয়ে এই সাইটে প্রবেশ করুন।'}</li>
                  <li>
                    {lang === 'en' ? 'Tap the ' : 'নিচের মেনু বার থেকে '}
                    <span className="font-black text-indigo-400">{lang === 'en' ? '"Share" button ' : '"Share" (শেয়ার) বাটনে '}</span>
                    {lang === 'en' ? '(square icon with arrow up) in the bottom bar.' : '(তীর চিহ্ন সহ চারকোণা আইকন) আলতো চাপুন।'}
                  </li>
                  <li>
                    {lang === 'en' ? 'Scroll down and tap ' : 'মেনু স্ক্রোল করে নিচে নামুন এবং '}
                    <span className="font-black text-indigo-400">{lang === 'en' ? '"Add to Home Screen"' : '"Add to Home Screen"'}</span>
                    {lang === 'en' ? '.' : ' অপশনটি সিলেক্ট করুন।'}
                  </li>
                  <li>{lang === 'en' ? 'Tap "Add" in the top right corner. The icon will appear on your home screen!' : 'ডানদিকের কোণে "Add" চাপুন। অ্যাপটি আপনার ফোনে ইনস্টল হয়ে যাবে!'}</li>
                </ol>
              </div>

              {/* Android Chrome */}
              <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/80 space-y-2.5">
                <h4 className="font-extrabold text-emerald-300 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {lang === 'en' ? 'Android (Chrome / Firefox)' : 'অ্যান্ড্রয়েড (Chrome / Firefox)'}
                </h4>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-300 font-medium leading-relaxed">
                  <li>{lang === 'en' ? 'Open this web link inside your mobile Google Chrome browser.' : 'Google Chrome ব্রাউজারে এই ওয়েব লিঙ্কটি খুলুন।'}</li>
                  <li>
                    {lang === 'en' ? 'Tap the ' : 'ডানদিকের কোণার '}
                    <span className="font-black text-emerald-400">{lang === 'en' ? '"3-dots menu" ' : '"৩-টি ডট মেনু" '}</span>
                    {lang === 'en' ? 'icon in the top right corner.' : 'আইকনে আলতো চাপুন।'}
                  </li>
                  <li>
                    {lang === 'en' ? 'Select ' : 'মেনু থেকে '}
                    <span className="font-black text-emerald-400">{lang === 'en' ? '"Install App" ' : '"Install App" '}</span>
                    {lang === 'en' ? 'or ' : 'অথবা '}
                    <span className="font-black text-emerald-400">{lang === 'en' ? '"Add to Home screen"' : '"Add to Home screen"'}</span>
                    {lang === 'en' ? ' সিলেক্ট করুন।' : '.'}
                  </li>
                  <li>{lang === 'en' ? 'Confirm by clicking "Install" on the dialog pop-up.' : 'পপআপে "Install" বাটনে ক্লিক করে ফোনে যোগ করুন।'}</li>
                </ol>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* AuthPage Footer */}
      <footer className="w-full mt-10 pb-8 text-[10px] text-slate-500 text-center animate-fadeIn flex flex-col justify-center items-center gap-2">
        <p className="flex items-center gap-1 text-slate-400 font-medium justify-center">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          {t.copyright}
        </p>
      </footer>

    </div>
  );
}
