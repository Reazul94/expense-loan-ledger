import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  User, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  Eye,
  MapPin,
  Phone,
  Send,
  MessageSquare
} from 'lucide-react';
import { toBengaliDigits } from './LedgerSelector';
import ConfirmModal from './ConfirmModal';

const PAYMENT_METHODS = [
  { id: 'Cash', en: 'Cash', bn: 'নগদ' },
  { id: 'MFS', en: 'MFS', bn: 'মোবাইল ব্যাংকিং (MFS)' },
  { id: 'Account Paid', en: 'Account Paid', bn: 'ব্যাংক অ্যাকাউন্ট' }
];

const BANGLADESHI_MFS = [
  "bKash (বিকাশ)",
  "Nagad (নগদ)",
  "Rocket (রকেট)",
  "Upay (উপায়)",
  "mCash (এমক্যাশ)",
  "MyCash (মাইক্যাশ)",
  "tap (ট্যাপ)",
  "SureCash (সিওরক্যাশ)",
  "OK Wallet (ওকে ওয়ালেট)"
];

const BANGLADESHI_BANKS = [
  "BRAC Bank",
  "Sonali Bank",
  "Dutch-Bangla Bank (DBBL)",
  "Islami Bank Bangladesh",
  "City Bank",
  "Eastern Bank (EBL)",
  "Prime Bank",
  "Pubali Bank",
  "Janata Bank",
  "Agrani Bank",
  "Rupali Bank",
  "Dhaka Bank",
  "Mutual Trust Bank (MTB)",
  "Standard Chartered Bangladesh",
  "United Commercial Bank (UCB)",
  "AB Bank",
  "Al-Arafah Islami Bank",
  "Mercantile Bank",
  "One Bank",
  "Southeast Bank",
  "Other Bank"
];

export default function LoanManager({ 
  loans, 
  onAddLoan, 
  onUpdateLoan, 
  onDeleteLoan, 
  currentMonth, 
  lang, 
  t 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formMode, setFormMode] = useState('new'); // 'new' | 'update'
  const [dueReminders, setDueReminders] = useState([]);

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nearDue = loans.filter(item => {
      if (item.status === 'Settled' || !item.mobile) return false;
      const repayment = new Date(item.repaymentDate);
      repayment.setHours(0, 0, 0, 0);
      const diffTime = repayment.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays === 2;
    });
    setDueReminders(nearDue);
  }, [loans]);

  // Form states
  const [friendName, setFriendName] = useState('');
  const [type, setType] = useState('Lent'); // Lent or Borrowed
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [repaymentDate, setRepaymentDate] = useState('');
  const [status, setStatus] = useState('Pending'); // Pending or Settled
  const [mobile, setMobile] = useState('');
  const [place, setPlace] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [bankName, setBankName] = useState('');
  const [mfsName, setMfsName] = useState('');
  const [transactionId, setTransactionId] = useState('');

  // Installment states
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [instPaymentMethod, setInstPaymentMethod] = useState('Cash');
  const [instBankName, setInstBankName] = useState('');
  const [instMfsName, setInstMfsName] = useState('');
  const [instTransactionId, setInstTransactionId] = useState('');
  const [instPlace, setInstPlace] = useState('');

  // Detail popup breakdown state
  const [viewingLoanBreakdown, setViewingLoanBreakdown] = useState(null);

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false, title: '', message: '', confirmLabel: '', cancelLabel: '', variant: 'danger', onConfirm: null
  });

  const triggerConfirm = useCallback(({ title, message, confirmLabel, cancelLabel, variant = 'danger', onConfirm }) => {
    setConfirmModal({ isOpen: true, title, message, confirmLabel, cancelLabel, variant, onConfirm });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, onConfirm: null }));
  }, []);

  // Set default date when currentMonth changes or form opens
  useEffect(() => {
    if (currentMonth) {
      const today = new Date();
      const monthStr = String(today.getMonth() + 1).padStart(2, '0');
      const currentYearMonth = `${today.getFullYear()}-${monthStr}`;
      
      if (currentMonth === currentYearMonth) {
        setDate(today.toISOString().split('T')[0]);
      } else {
        setDate(`${currentMonth}-01`);
      }
    }
  }, [currentMonth, isOpen]);

  useEffect(() => {
    if (editItem) {
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setPaymentAmount('');
      setInstPaymentMethod('Cash');
      setInstBankName('');
      setInstMfsName('');
      setInstTransactionId('');
      setInstPlace('');
    }
  }, [editItem]);

  // Extract unique roommate names from database (ignoring case/spaces)
  const uniqueRoommates = Array.from(
    new Set(loans.map(item => (item.friendName || '').trim()))
  ).filter(Boolean);

  // Auto-fetch mobile number for existing roommates
  useEffect(() => {
    if (formMode === 'update' && friendName) {
      const match = loans.find(l => l.friendName && l.friendName.trim().toLowerCase() === friendName.trim().toLowerCase() && l.mobile);
      if (match) {
        setMobile(match.mobile);
      } else {
        setMobile('');
      }
    }
  }, [friendName, formMode, loans]);

  // View settings
  const [showPendingOnly, setShowPendingOnly] = useState(true);
  const [showAllMonths, setShowAllMonths] = useState(true);

  const handleStartEdit = (item) => {
    setEditItem(item);
    setFriendName(item.friendName);
    setType(item.type);
    setAmount(item.amount.toString());
    setDate(item.date);
    setRepaymentDate(item.repaymentDate || '');
    setStatus(item.status);
    setMobile(item.mobile || '');
    setPlace(item.place || '');
    setPaymentMethod(item.paymentMethod || 'Cash');
    setBankName(item.bankName || '');
    setMfsName(item.mfsName || '');
    setTransactionId(item.transactionId || '');
    setFormMode('update');
    setIsOpen(true);
  };

  const handleCloseForm = () => {
    setIsOpen(false);
    setEditItem(null);
    setFormMode('new');
    setFriendName('');
    setType('Lent');
    setAmount('');
    setRepaymentDate('');
    setStatus('Pending');
    setMobile('');
    setPlace('');
    setPaymentMethod('Cash');
    setBankName('');
    setMfsName('');
    setTransactionId('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!friendName.trim() || !type || isNaN(parsedAmount) || parsedAmount <= 0 || !date) return;

    const payload = {
      friendName: friendName.trim(),
      type,
      amount: parsedAmount,
      date,
      repaymentDate: repaymentDate || null,
      status,
      mobile: mobile.trim() || null,
      place: place.trim() || null,
      paymentMethod,
      bankName: paymentMethod === 'Account Paid' ? bankName : null,
      mfsName: paymentMethod === 'MFS' ? mfsName : null,
      transactionId: (paymentMethod === 'MFS' || paymentMethod === 'Account Paid') ? transactionId.trim() : null,
      payments: editItem ? (editItem.payments || []) : []
    };

    triggerConfirm({
      title: editItem
        ? (lang === 'en' ? 'Update Loan Record' : 'ঋণের রেকর্ড আপডেট করুন')
        : (lang === 'en' ? 'Add Loan Record' : 'নতুন ঋণ রেকর্ড যোগ করুন'),
      message: editItem
        ? (lang === 'en' ? 'Are you sure you want to save the changes to this loan record?' : 'আপনি কি নিশ্চিতভাবে এই ঋণের রেকর্ডটি আপডেট করতে চান?')
        : (lang === 'en' ? 'Are you sure you want to add this new loan record?' : 'আপনি কি নিশ্চিতভাবে এই নতুন ঋণের রেকর্ডটি যোগ করতে চান?'),
      confirmLabel: editItem ? (lang === 'en' ? 'Yes, Save Changes' : 'হ্যাঁ, সংরক্ষণ করুন') : (lang === 'en' ? 'Yes, Add Record' : 'হ্যাঁ, যোগ করুন'),
      cancelLabel: lang === 'en' ? 'Go Back' : 'ফিরে যান',
      variant: editItem ? 'info' : 'success',
      onConfirm: () => {
        if (editItem) { onUpdateLoan(editItem.id, payload); } else { onAddLoan(payload); }
        handleCloseForm();
      }
    });
  };

  const handleToggleStatus = (item) => {
    const nextStatus = item.status === 'Pending' ? 'Settled' : 'Pending';
    triggerConfirm({
      title: nextStatus === 'Settled'
        ? (lang === 'en' ? 'Mark as Settled' : 'নিষ্পত্তি হিসেবে চিহ্নিত করুন')
        : (lang === 'en' ? 'Re-open as Pending' : 'পুনরায় বাকি হিসেবে চিহ্নিত করুন'),
      message: nextStatus === 'Settled'
        ? (lang === 'en' ? 'Are you sure this loan has been fully settled? This will mark it as paid/closed.' : 'আপনি কি নিশ্চিত যে এই ঋণটি সম্পূর্ণরূপে পরিশোধ করা হয়েছে?')
        : (lang === 'en' ? 'Are you sure you want to re-open this loan as Pending?' : 'আপনি কি নিশ্চিতভাবে এই ঋণটিকে পুনরায় বাকি হিসেবে চিহ্নিত করতে চান?'),
      confirmLabel: nextStatus === 'Settled' ? (lang === 'en' ? 'Yes, Mark Settled' : 'হ্যাঁ, নিষ্পত্তি করুন') : (lang === 'en' ? 'Yes, Re-open' : 'হ্যাঁ, পুনরায় খুলুন'),
      cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল',
      variant: nextStatus === 'Settled' ? 'success' : 'warning',
      onConfirm: () => onUpdateLoan(item.id, { ...item, status: nextStatus })
    });
  };

  const getPendingAmount = (item) => {
    if (item.status === 'Settled') return 0;
    const paid = (item.payments || []).reduce((sum, p) => sum + p.amount, 0);
    return Math.max(0, item.amount - paid);
  };

  const handleAddPayment = (e) => {
    e.preventDefault();
    const amt = parseFloat(paymentAmount);
    if (isNaN(amt) || amt <= 0 || !paymentDate || !editItem) return;

    const newPayment = {
      id: Date.now().toString(),
      amount: amt,
      date: paymentDate,
      paymentMethod: instPaymentMethod,
      bankName: instPaymentMethod === 'Account Paid' ? instBankName : null,
      mfsName: instPaymentMethod === 'MFS' ? instMfsName : null,
      transactionId: (instPaymentMethod === 'MFS' || instPaymentMethod === 'Account Paid') ? instTransactionId.trim() : null,
      place: instPlace.trim() || null
    };

    const updatedPayments = [...(editItem.payments || []), newPayment];
    const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
    const newStatus = totalPaid >= editItem.amount ? 'Settled' : 'Pending';

    triggerConfirm({
      title: lang === 'en' ? 'Add Repayment Installment' : 'কিস্তি পরিশোধ যোগ করুন',
      message: lang === 'en'
        ? `Are you sure you want to add a repayment installment of ৳${amt.toFixed(0)}?`
        : `আপনি কি নিশ্চিতভাবে ৳${toBengaliDigits(amt.toFixed(0))} এর একটি কিস্তি পরিশোধ রেকর্ড করতে চান?`,
      confirmLabel: lang === 'en' ? 'Yes, Add Installment' : 'হ্যাঁ, যোগ করুন',
      cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল',
      variant: 'info',
      onConfirm: () => {
        onUpdateLoan(editItem.id, { ...editItem, payments: updatedPayments, status: newStatus });
        setEditItem(prev => ({ ...prev, payments: updatedPayments, status: newStatus }));
        setPaymentAmount('');
        setInstPaymentMethod('Cash');
        setInstBankName('');
        setInstMfsName('');
        setInstTransactionId('');
        setInstPlace('');
      }
    });
  };

  const handleDeletePayment = (paymentId) => {
    if (!editItem) return;
    triggerConfirm({
      title: lang === 'en' ? 'Delete Installment' : 'কিস্তি মুছুন',
      message: lang === 'en'
        ? 'Are you sure you want to permanently delete this payment installment? This cannot be undone.'
        : 'আপনি কি নিশ্চিতভাবে এই কিস্তির রেকর্ডটি চিরতরে মুছে ফেলতে চান? এই ক্রিয়াটি পূর্বাবস্থায় ফেরানো যাবে না।',
      confirmLabel: lang === 'en' ? 'Yes, Delete' : 'হ্যাঁ, মুছুন',
      cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল',
      variant: 'danger',
      onConfirm: () => {
        const updatedPayments = (editItem.payments || []).filter(p => p.id !== paymentId);
        const totalPaid = updatedPayments.reduce((sum, p) => sum + p.amount, 0);
        const newStatus = totalPaid >= editItem.amount ? 'Settled' : 'Pending';
        onUpdateLoan(editItem.id, { ...editItem, payments: updatedPayments, status: newStatus });
        setEditItem(prev => ({ ...prev, payments: updatedPayments, status: newStatus }));
      }
    });
  };

  // Filter loans based on filters
  const filteredLoans = loans.filter(item => {
    if (!showAllMonths) {
      const itemMonth = item.date.substring(0, 7);
      if (itemMonth !== currentMonth) return false;
    }
    if (showPendingOnly && getPendingAmount(item) === 0) {
      return false;
    }
    return true;
  });

  // Calculate unique roommate net balances (Lent minus Borrowed minus Repayments)
  const roommateBalances = uniqueRoommates.map(name => {
    const friendLoans = loans.filter(l => (l.friendName || '').trim().toLowerCase() === name.toLowerCase());
    
    let net = 0;
    let pendingLent = 0;
    let pendingBorrowed = 0;
    
    friendLoans.forEach(l => {
      const pending = getPendingAmount(l);
      if (l.type === 'Lent') {
        net += pending;
        pendingLent += pending;
      } else {
        net -= pending;
        pendingBorrowed += pending;
      }
    });
    
    return {
      name,
      net,
      pendingLent,
      pendingBorrowed
    };
  }).filter(r => r.pendingLent > 0 || r.pendingBorrowed > 0);

  // Global pending totals
  const totalLent = loans
    .filter(item => item.type === 'Lent')
    .reduce((sum, item) => sum + getPendingAmount(item), 0);

  const totalBorrowed = loans
    .filter(item => item.type === 'Borrowed')
    .reduce((sum, item) => sum + getPendingAmount(item), 0);

  const netBalance = totalLent - totalBorrowed;

  const getDayName = (dateStr) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    if (isNaN(dateObj.getTime())) return '';
    const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const daysBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const idx = dateObj.getDay();
    return lang === 'bn' ? daysBn[idx] : daysEn[idx];
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const dayName = getDayName(dateStr);
    const day = d.getDate();
    const month = d.getMonth() + 1;
    const year = d.getFullYear();
    
    if (lang === 'bn') {
      const bnDay = toBengaliDigits(day.toString());
      const bnMonth = toBengaliDigits(month.toString());
      const bnYear = toBengaliDigits(year.toString());
      return `${bnDay}/${bnMonth}/${bnYear} (${dayName})`;
    }
    return `${dateStr} (${dayName})`;
  };

  const formatCurrency = (amt) => {
    const val = Math.abs(amt).toFixed(2);
    const bnVal = toBengaliDigits(val);
    const sym = t.currency;
    return lang === 'bn' ? `${bnVal} ${sym}` : `${sym}${val}`;
  };

  const sendLoanReminder = (item, type = 'sms') => {
    if (!item.mobile) return;
    const pendingAmount = getPendingAmount(item);
    const dateStr = formatDate(item.repaymentDate);
    let text = '';
    if (item.type === 'Lent') {
      text = lang === 'en'
        ? `Assalamu Alaikum ${item.friendName}, this is a friendly reminder that the loan of ৳${item.amount} (expected by ${dateStr}) is due soon. Please clear the pending balance of ৳${pendingAmount} when possible. Jazakallah!`
        : `আসসালামু আলাইকুম ${item.friendName}, আপনার নিকট আমার ৳${item.amount} এর ধারের (সম্ভাব্য তারিখ: ${dateStr}) একটি বন্ধুত্বপূর্ণ রিমাইন্ডার। অনুগ্রহ করে বাকি ৳${pendingAmount} পরিশোধ করার ব্যবস্থা করবেন। জাজাকাল্লাহ!`;
    } else {
      text = lang === 'en'
        ? `Assalamu Alaikum ${item.friendName}, this is a reminder regarding the loan of ৳${item.amount} I borrowed from you. The expected date is ${dateStr}. I will clear the pending balance of ৳${pendingAmount} soon. Jazakallah!`
        : `আসসালামু আলাইকুম ${item.friendName}, আপনার নিকট থেকে নেওয়া আমার ৳${item.amount} ঋণের (সম্ভাব্য তারিখ: ${dateStr}) নোটিফিকেশন। আমি খুব শীঘ্রই বাকি ৳${pendingAmount} পরিশোধ করে দেব ইনশাআল্লাহ। জাজাকাল্লাহ!`;
    }
    const encodedText = encodeURIComponent(text);
    const cleanPhone = item.mobile.replace(/\D/g, '');
    const finalPhone = cleanPhone.startsWith('0') ? '88' + cleanPhone : cleanPhone;
    let url = '';
    if (type === 'whatsapp') {
      url = `https://api.whatsapp.com/send?phone=${finalPhone}&text=${encodedText}`;
    } else {
      url = `sms:${item.mobile}?body=${encodedText}`;
    }
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
            {t.loanManagerTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'en' ? "Manage money lent to or borrowed from family, friends, roommates, or any other person." : "পরিবার, আত্মীয়, বন্ধু বা অন্য যেকোনো ব্যক্তির সাথে দেনা-পাওনা ট্র্যাক করুন।"}
          </p>
        </div>

        <button 
          onClick={() => { if (isOpen) handleCloseForm(); else setIsOpen(true); }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-100 font-semibold text-sm active:scale-[0.98] transition-all shadow-lg shadow-amber-600/10 cursor-pointer border-0"
        >
          {isOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isOpen ? t.cancel : t.addLoan}
        </button>
      </div>

      {dueReminders.length > 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl space-y-3 animate-pulse shadow-lg shadow-amber-500/5">
          <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            {lang === 'en' ? '⏰ 2-Day Repayment Warnings' : '⏰ ২ দিন পর পরিশোধের নোটিশ'}
          </h3>
          <div className="space-y-2.5">
            {dueReminders.map(item => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                <div className="leading-relaxed">
                  <span className="font-extrabold text-slate-200">{item.friendName}</span>
                  <span className="text-slate-400">
                    {item.type === 'Lent' 
                      ? (lang === 'en' ? ' owes you ' : ' আপনার কাছে দেনাদার ') 
                      : (lang === 'en' ? ' you owe them ' : ' আপনি তাদের কাছে দেনাদার ')}
                  </span>
                  <span className="font-black text-amber-400">{formatCurrency(getPendingAmount(item))}</span>
                  <span className="text-slate-400">
                    {lang === 'en' ? ' on expected date ' : ' যার পরিশোধের তারিখ '}
                  </span>
                  <span className="font-extrabold text-slate-200">{formatDate(item.repaymentDate)}</span>
                </div>
                <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    onClick={() => sendLoanReminder(item, 'sms')}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-[10px] hover:bg-indigo-600/30 transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'SMS' : 'এসএমএস'}
                  </button>
                  <button
                    onClick={() => sendLoanReminder(item, 'whatsapp')}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] hover:bg-emerald-600/30 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'WhatsApp' : 'হোয়াটসঅ্যাপ'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-4 flex items-center gap-3 border border-emerald-500/10 glow-emerald">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wide">{t.totalOwedToYou}</p>
            <p className="text-base font-bold text-slate-100">{formatCurrency(totalLent)}</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 flex items-center gap-3 border border-rose-500/10 glow-rose">
          <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-rose-300 uppercase tracking-wide">{t.totalYouOwe}</p>
            <p className="text-base font-bold text-slate-100">{formatCurrency(totalBorrowed)}</p>
          </div>
        </div>

        <div className={`glass-card rounded-xl p-4 flex items-center gap-3 border ${netBalance >= 0 ? 'border-emerald-500/10 glow-emerald' : 'border-rose-500/10 glow-rose'}`}>
          <div className={`p-2.5 rounded-lg ${netBalance >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wide">{t.netBalance}</p>
            <p className={`text-base font-bold ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netBalance >= 0 ? '+' : '-'}{formatCurrency(netBalance)}
            </p>
          </div>
        </div>
      </div>

      {/* Roommate Balance Summary Grid */}
      {roommateBalances.length > 0 && (
        <div className="space-y-3 animate-fadeIn">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 pl-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            {lang === 'en' ? 'Net Position Summary (By Person)' : 'ব্যক্তিভিত্তিক দেনা-পাওনা সারাংশ (নিট পজিশন)'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {roommateBalances.map(r => (
              <div 
                key={r.name} 
                className={`glass-card rounded-xl p-3.5 border flex flex-col justify-between gap-1.5 transition-all hover:scale-[1.02] ${
                  r.net > 0 
                    ? 'border-emerald-500/20 shadow-lg shadow-emerald-500/5 bg-emerald-950/5' 
                    : 'border-rose-500/20 shadow-lg shadow-rose-500/5 bg-rose-950/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white bg-gradient-to-tr ${
                    r.net > 0 ? 'from-emerald-600 to-teal-500' : 'from-rose-600 to-pink-500'
                  }`}>
                    {r.name.charAt(0)}
                  </div>
                  <span className="font-extrabold text-xs text-slate-200 truncate max-w-[130px]">{r.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide block">
                    {r.net > 0 ? (lang === 'en' ? 'Owes You (Net):' : 'পাবেন (নিট):') : (lang === 'en' ? 'You Owe (Net):' : 'দেবেন (নিট):')}
                  </span>
                  <span className={`text-sm font-black ${r.net > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatCurrency(r.net)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Add/Edit Form */}
      {isOpen && (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 border border-amber-500/25 glow-indigo space-y-5 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              {editItem ? t.editLoan : t.addLoan}
            </h3>
            
            {/* New Borrower vs Update Borrower Tab Selector */}
            {!editItem && (
              <div className="flex p-0.5 bg-slate-950/50 rounded-lg border border-slate-800/40">
                <button
                  type="button"
                  onClick={() => { setFormMode('new'); setFriendName(''); }}
                  className={`px-3 py-1 text-[10px] font-extrabold uppercase rounded-md transition-all cursor-pointer border-0 ${
                    formMode === 'new' 
                      ? 'bg-amber-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang === 'en' ? 'New Borrower' : 'নতুন ব্যক্তি'}
                </button>
                <button
                  type="button"
                  onClick={() => { setFormMode('update'); setFriendName(''); }}
                  className={`px-3 py-1 text-[10px] font-extrabold uppercase rounded-md transition-all cursor-pointer border-0 ${
                    formMode === 'update' 
                      ? 'bg-amber-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang === 'en' ? 'Update Borrower' : 'বিদ্যমান ব্যক্তি'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Friend Name */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-amber-400" />
                {t.friendName}
              </label>
              {editItem ? (
                <input
                  type="text"
                  readOnly
                  disabled
                  value={friendName}
                  className="w-full px-3 py-2 text-sm rounded-lg opacity-70 bg-slate-950/40 cursor-not-allowed border-slate-800"
                />
              ) : formMode === 'new' ? (
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? 'e.g. Abdullah' : 'যেমন: আব্দুল্লাহ'}
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg"
                />
              ) : (
                <select
                  required
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-color)] text-[var(--text-color)]"
                >
                  <option value="">
                    {lang === 'en' ? '-- Select Person --' : '-- ব্যক্তি নির্বাচন করুন --'}
                  </option>
                  {uniqueRoommates.map(name => (
                    <option key={name} value={name} className="bg-[var(--bg-color)] text-[var(--text-color)]">
                      {name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Mobile Number */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                {lang === 'en' ? 'Mobile Number (Optional)' : 'মোবাইল নম্বর (ঐচ্ছিক)'}
              </label>
              <input
                type="text"
                maxLength={11}
                placeholder={lang === 'en' ? 'e.g. 01712345678' : 'যেমন: ০১৭১২৩৪৫৬৭৮'}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2 text-sm rounded-lg"
              />
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {t.loanType}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              >
                <option value="Lent" className="bg-[var(--bg-color)] text-[var(--text-color)]">{t.lentType}</option>
                <option value="Borrowed" className="bg-[var(--bg-color)] text-[var(--text-color)]">{t.borrowedType}</option>
              </select>
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                {t.amount}
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              />
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {t.date}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              />
            </div>

            {/* Expected Repayment */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {t.expectedRepayment}
              </label>
              <input
                type="date"
                value={repaymentDate}
                onChange={(e) => setRepaymentDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {lang === 'en' ? 'Payment Method' : 'পেমেন্ট পদ্ধতি'}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-color)] text-[var(--text-color)]"
              >
                {PAYMENT_METHODS.map(m => (
                  <option key={m.id} value={m.id} className="bg-[var(--bg-color)] text-[var(--text-color)]">
                    {lang === 'en' ? m.en : m.bn}
                  </option>
                ))}
              </select>
            </div>

            {/* MFS Operator (conditional) */}
            {paymentMethod === 'MFS' && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {lang === 'en' ? 'Select MFS Operator' : 'MFS অপারেটর নির্বাচন'}
                </label>
                <select
                  required
                  value={mfsName}
                  onChange={(e) => setMfsName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-color)] text-[var(--text-color)]"
                >
                  <option value="">{lang === 'en' ? '-- Select MFS --' : '-- MFS নির্বাচন --'}</option>
                  {BANGLADESHI_MFS.map(m => (
                    <option key={m} value={m} className="bg-[var(--bg-color)] text-[var(--text-color)]">{m}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Bank Name (conditional) */}
            {paymentMethod === 'Account Paid' && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {lang === 'en' ? 'Select Bank' : 'ব্যাংক নির্বাচন করুন'}
                </label>
                <select
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-color)] text-[var(--text-color)]"
                >
                  <option value="">{lang === 'en' ? '-- Select Bank --' : '-- ব্যাংক নির্বাচন --'}</option>
                  {BANGLADESHI_BANKS.map(b => (
                    <option key={b} value={b} className="bg-[var(--bg-color)] text-[var(--text-color)]">{b}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Transaction ID (conditional) */}
            {(paymentMethod === 'MFS' || paymentMethod === 'Account Paid') && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {lang === 'en' ? 'Transaction ID' : 'লেনদেন আইডি (Txn ID)'}
                </label>
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'e.g. TRX998877' : 'যেমন: TRX998877'}
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg"
                />
              </div>
            )}

            {/* Place */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {lang === 'en' ? 'Transaction Place' : 'লেনদেনের স্থান'}
              </label>
              <input
                type="text"
                placeholder={lang === 'en' ? 'e.g. Dhanmondi' : 'যেমন: ধানমন্ডি'}
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                {t.status}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg"
              >
                <option value="Pending" className="bg-[var(--bg-color)] text-[var(--text-color)]">{t.pending}</option>
                <option value="Settled" className="bg-[var(--bg-color)] text-[var(--text-color)]">{t.settled}</option>
              </select>
            </div>
          </div>

          {/* Edit Installment Section */}
          {editItem && (
            <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {lang === 'en' ? 'Repayments & Installments History' : 'পরিশোধের কিস্তি ও ইতিহাস'}
              </h4>

              {/* Pending and paid info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/40 p-3 rounded-xl border border-slate-800/40">
                <div>
                  <span className="text-slate-500 font-semibold block">{lang === 'en' ? 'Total Amount:' : 'মোট পরিমাণ:'}</span>
                  <span className="font-extrabold text-slate-200">{formatCurrency(editItem.amount)}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{lang === 'en' ? 'Total Paid:' : 'মোট পরিশোধিত:'}</span>
                  <span className="font-extrabold text-emerald-400">
                    {formatCurrency(editItem.amount - getPendingAmount(editItem))}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{lang === 'en' ? 'Pending Balance:' : 'বাকি পাওনা/দেনা:'}</span>
                  <span className={`font-extrabold ${getPendingAmount(editItem) > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {formatCurrency(getPendingAmount(editItem))}
                  </span>
                </div>
              </div>

              {/* Inline mini-form to record a repayment */}
              {getPendingAmount(editItem) > 0 ? (
                <div className="space-y-3 p-3 bg-slate-900/20 rounded-xl border border-slate-800/50">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {/* Amount */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Repayment Amount' : 'পরিশোধের পরিমাণ'}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40"
                      />
                    </div>
                    
                    {/* Date */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Payment Date' : 'পরিশোধের তারিখ'}
                      </label>
                      <input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40"
                      />
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Payment Method' : 'পেমেন্ট পদ্ধতি'}
                      </label>
                      <select
                        value={instPaymentMethod}
                        onChange={(e) => setInstPaymentMethod(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40 bg-[var(--bg-color)] text-[var(--text-color)]"
                      >
                        {PAYMENT_METHODS.map(m => (
                          <option key={m.id} value={m.id} className="bg-[var(--bg-color)] text-[var(--text-color)]">
                            {lang === 'en' ? m.en : m.bn}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Place */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Transaction Place' : 'লেনদেনের স্থান'}
                      </label>
                      <input
                        type="text"
                        placeholder={lang === 'en' ? 'e.g. Dhanmondi' : 'যেমন: ধানমন্ডি'}
                        value={instPlace}
                        onChange={(e) => setInstPlace(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40"
                      />
                    </div>
                  </div>

                  {/* MFS Operator Dropdown (conditional) */}
                  {instPaymentMethod === 'MFS' && (
                    <div className="space-y-1.5 max-w-xs animate-fadeIn">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Select MFS Operator' : 'MFS অপারেটর নির্বাচন'}
                      </label>
                      <select
                        required
                        value={instMfsName}
                        onChange={(e) => setInstMfsName(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40 bg-[var(--bg-color)] text-[var(--text-color)]"
                      >
                        <option value="">{lang === 'en' ? '-- Select MFS --' : '-- MFS নির্বাচন --'}</option>
                        {BANGLADESHI_MFS.map(m => (
                          <option key={m} value={m} className="bg-[var(--bg-color)] text-[var(--text-color)]">{m}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Bank Name Dropdown (conditional) */}
                  {instPaymentMethod === 'Account Paid' && (
                    <div className="space-y-1.5 max-w-xs animate-fadeIn">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Select Bank' : 'ব্যাংক নির্বাচন করুন'}
                      </label>
                      <select
                        required
                        value={instBankName}
                        onChange={(e) => setInstBankName(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40 bg-[var(--bg-color)] text-[var(--text-color)]"
                      >
                        <option value="">{lang === 'en' ? '-- Select Bank --' : '-- ব্যাংক নির্বাচন --'}</option>
                        {BANGLADESHI_BANKS.map(b => (
                          <option key={b} value={b} className="bg-[var(--bg-color)] text-[var(--text-color)]">{b}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Transaction ID (conditional) */}
                  {(instPaymentMethod === 'MFS' || instPaymentMethod === 'Account Paid') && (
                    <div className="space-y-1.5 max-w-xs animate-fadeIn">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {lang === 'en' ? 'Transaction ID' : 'লেনদেন আইডি (Txn ID)'}
                      </label>
                      <input
                        type="text"
                        placeholder={lang === 'en' ? 'e.g. TRX998877' : 'যেমন: TRX998877'}
                        value={instTransactionId}
                        onChange={(e) => setInstTransactionId(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500/40"
                      />
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleAddPayment}
                      className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer border-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Add Repayment' : 'কিস্তি যোগ'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center p-3.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-400 text-xs font-bold animate-fadeIn">
                  {lang === 'en' ? '✓ Fully Repaid & Settled' : '✓ সম্পূর্ণ পরিশোধিত ও মীমাংসিত'}
                </div>
              )}

              {/* Recorded repayments list */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {lang === 'en' ? 'Recorded Payments:' : 'পরিশোধের ইতিহাস:'}
                </span>
                {(editItem.payments || []).length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic pl-1 animate-fadeIn">
                    {lang === 'en' ? 'No installments recorded yet.' : 'এখনো কোনো কিস্তি পরিশোধের রেকর্ড নেই।'}
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                    {(editItem.payments || []).map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/30 border border-slate-900/60 text-xs font-mono text-slate-300 hover:bg-slate-950/50 transition-colors animate-fadeIn">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500 font-bold">
                            #{toBengaliDigits((idx + 1).toString())}
                          </span>
                          <span className="text-slate-400 font-sans">{formatDate(p.date)}</span>
                          <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-sans font-bold">
                            {p.paymentMethod === 'Account Paid' 
                              ? `${lang === 'en' ? 'Bank: ' : 'ব্যাংক: '}${p.bankName || ''}` 
                              : p.paymentMethod === 'MFS'
                                ? `${lang === 'en' ? 'MFS: ' : 'মোবাইল ব্যাংকিং: '}${p.mfsName || ''}`
                                : (PAYMENT_METHODS.find(m => m.id === p.paymentMethod)?.[lang] || p.paymentMethod)}
                          </span>
                          {p.transactionId && (
                            <span className="px-1 py-0.5 bg-slate-900 border border-slate-800 text-slate-500 text-[9px] rounded font-mono">
                              Txn: {p.transactionId}
                            </span>
                          )}
                          {p.place && (
                            <span className="text-slate-500 text-[10px] font-sans flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-indigo-500/60" />
                              {p.place}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-slate-200">{formatCurrency(p.amount)}</span>
                          <button
                            type="button"
                            onClick={() => handleDeletePayment(p.id)}
                            className="p-1 rounded text-rose-500/60 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer border-0 bg-transparent"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-800/60">
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-lg transition-colors cursor-pointer border-0 bg-transparent"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex items-center gap-1 px-4 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors cursor-pointer border-0"
            >
              <Check className="w-3.5 h-3.5" />
              {t.save}
            </button>
          </div>
        </form>
      )}

      {/* View Options & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 bg-slate-900/35 rounded-xl border border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-300">{lang === 'en' ? 'Filters:' : 'ফিল্টারসমূহ:'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          {/* Status Filter */}
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showPendingOnly}
              onChange={(e) => setShowPendingOnly(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 border-slate-700 bg-slate-950/60 focus:ring-0 focus:ring-offset-0 cursor-pointer"
            />
            {lang === 'en' ? 'Show Pending Loans Only' : 'শুধুমাত্র পেন্ডিং ঋণ দেখান'}
          </label>

          {/* Month Filter */}
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showAllMonths}
              onChange={(e) => setShowAllMonths(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 border-slate-700 bg-slate-950/60 focus:ring-0 focus:ring-offset-0 cursor-pointer"
            />
            {lang === 'en' ? 'Show All Months Data' : 'সব মাসের ঋণ একসঙ্গে দেখান'}
          </label>
        </div>
      </div>


      {/* Loans Table - Desktop View */}
      <div className="hidden md:block glass-card rounded-xl border border-slate-800/80 overflow-hidden animate-fadeIn">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-300 font-bold uppercase tracking-wider">
                <th className="px-4 py-3">{t.friendName}</th>
                <th className="px-4 py-3">{lang === 'en' ? 'Contact Mobile' : 'মোবাইল নম্বর'}</th>
                <th className="px-4 py-3">{t.loanType}</th>
                <th className="px-4 py-3">{t.amount}</th>
                <th className="px-4 py-3">{lang === 'en' ? 'Method & Place' : 'মাধ্যম ও স্থান'}</th>
                <th className="px-4 py-3">{t.date}</th>
                <th className="px-4 py-3">{t.expectedRepayment}</th>
                <th className="px-4 py-3 text-center">{t.status}</th>
                <th className="px-4 py-3 text-right">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-8 text-slate-400">
                    {t.noLoans}
                  </td>
                </tr>
              ) : (
                filteredLoans.map(item => (
                  <tr key={item.id} className="hover:bg-slate-900/30 transition-colors group">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-black text-white uppercase shadow-md shadow-indigo-600/10 shrink-0">
                          {item.friendName.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-100">{item.friendName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 font-mono">
                      {item.mobile ? toBengaliDigits(item.mobile) : '-'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase border ${item.type === 'Lent' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-rose-500/20 text-rose-400 bg-rose-500/10'}`}>
                        {item.type === 'Lent' ? (lang === 'en' ? 'Lent' : 'পাওনা') : (lang === 'en' ? 'Borrowed' : 'দেনা')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-extrabold text-slate-100">{formatCurrency(getPendingAmount(item))}</span>
                        {(item.payments || []).length > 0 && (
                          <span className="text-[10px] text-slate-500 font-semibold tracking-wide mt-0.5">
                            {lang === 'en' ? 'Paid: ' : 'পরিশোধ: '}{formatCurrency(item.amount - getPendingAmount(item))}
                            {' '}({lang === 'en' ? 'of ' : 'মোট '}{formatCurrency(item.amount)})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      <div className="flex flex-col">
                        <span className="font-semibold block text-slate-200">
                          {item.paymentMethod === 'Account Paid'
                            ? `${lang === 'en' ? 'Bank: ' : 'ব্যাংক: '}${item.bankName || ''}`
                            : item.paymentMethod === 'MFS'
                              ? `${lang === 'en' ? 'MFS: ' : 'মোবাইল: '}${item.mfsName || ''}`
                              : (PAYMENT_METHODS.find(m => m.id === item.paymentMethod)?.[lang] || item.paymentMethod || 'Cash')}
                        </span>
                        {item.place && (
                          <span className="text-[10px] text-slate-500 font-semibold mt-0.5">{item.place}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-400">{formatDate(item.date)}</td>
                    <td className="px-4 py-3.5 text-slate-400">{formatDate(item.repaymentDate)}</td>
                    <td className="px-4 py-3.5 text-center">
                      <button onClick={() => handleToggleStatus(item)} className={`mx-auto flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase transition-all ${item.status === 'Settled' ? 'border-emerald-500/35 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20' : item.type === 'Borrowed' ? 'border-rose-500/35 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 shadow-md shadow-rose-500/5' : 'border-amber-500/35 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 shadow-md shadow-amber-500/5'}`}>
                        {item.status === 'Settled' ? <><CheckCircle2 className="w-3 h-3" /> {t.settled}</> : item.type === 'Borrowed' ? <><ArrowDownLeft className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> {t.payLoanAction}</> : <><ArrowUpRight className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> {t.settleLoanAction}</>}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.mobile && item.status !== 'Settled' && (
                          <>
                            <button onClick={() => sendLoanReminder(item, 'sms')} className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={lang === 'en' ? 'Send SMS Reminder' : 'এসএমএস রিমাইন্ডার পাঠান'}><MessageSquare className="w-3.5 h-3.5" /></button>
                            <button onClick={() => sendLoanReminder(item, 'whatsapp')} className="p-1 rounded text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={lang === 'en' ? 'Send WhatsApp Reminder' : 'হোয়াটসঅ্যাপ রিমাইন্ডার পাঠান'}><Send className="w-3.5 h-3.5" /></button>
                          </>
                        )}
                        <button onClick={() => setViewingLoanBreakdown(item)} className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={lang === 'en' ? 'View Details' : 'বিস্তারিত বিবরণ'}><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleStartEdit(item)} className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={t.editLoan}><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => triggerConfirm({ title: lang === 'en' ? 'Delete Loan Record' : 'ঋণের রেকর্ড মুছুন', message: lang === 'en' ? 'Are you sure you want to permanently delete this loan record? This action cannot be undone.' : 'আপনি কি নিশ্চিতভাবে এই ঋণের রেকর্ডটি চিরতরে মুছে ফেলতে চান? এটি পূর্বাবস্থায় ফেরানো যাবে না।', confirmLabel: lang === 'en' ? 'Yes, Delete' : 'হ্যাঁ, মুছুন', cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল', variant: 'danger', onConfirm: () => onDeleteLoan(item.id) })} className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={t.delete}><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loans Mobile Card List View */}
      <div className="md:hidden space-y-4 animate-fadeIn">
        {filteredLoans.length === 0 ? (
          <div className="glass-card rounded-xl p-8 border border-slate-800/60 text-center text-slate-400 text-xs">
            {t.noLoans}
          </div>
        ) : (
          filteredLoans.map(item => (
            <div key={item.id} className="glass-card rounded-xl p-4 border border-slate-800/80 flex flex-col gap-3 relative overflow-hidden">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-black text-white uppercase shadow-md shadow-indigo-600/10 shrink-0">
                    {item.friendName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-100 text-xs truncate">{item.friendName}</h4>
                    <span className={`inline-block px-2 py-0.5 mt-1 rounded-full font-bold text-[9px] uppercase border ${item.type === 'Lent' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-rose-500/20 text-rose-400 bg-rose-500/10'}`}>
                      {item.type === 'Lent' ? (lang === 'en' ? 'Lent' : 'পাওনা') : (lang === 'en' ? 'Borrowed' : 'দেনা')}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0 ml-2">
                  <span className="font-extrabold text-slate-100 text-sm">{formatCurrency(getPendingAmount(item))}</span>
                  {(item.payments || []).length > 0 && (
                    <span className="text-[9px] text-slate-500 font-bold mt-0.5">
                      {lang === 'en' ? 'Paid: ' : 'পরিশোধ: '}{formatCurrency(item.amount - getPendingAmount(item))}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400 border-t border-slate-800/30 py-2">
                <div>
                  <span className="block text-slate-500 font-semibold mb-0.5">{t.date}</span>
                  <span>{formatDate(item.date)}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-semibold mb-0.5">{t.expectedRepayment}</span>
                  <span>{formatDate(item.repaymentDate)}</span>
                </div>
                <div>
                  <span className="block text-slate-500 font-semibold mb-0.5">{lang === 'en' ? 'Mobile' : 'মোবাইল'}</span>
                  <span className="font-mono">{item.mobile ? toBengaliDigits(item.mobile) : '-'}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 border-b border-slate-800/30 pb-2">
                <span className="text-slate-500 font-semibold">{lang === 'en' ? 'Method & Place: ' : 'মাধ্যম ও স্থান: '}</span>
                <span>
                  {item.paymentMethod === 'Account Paid'
                    ? `${lang === 'en' ? 'Bank: ' : 'ব্যাংক: '}${item.bankName || ''}`
                    : item.paymentMethod === 'MFS'
                      ? `${lang === 'en' ? 'MFS: ' : 'মোবাইল: '}${item.mfsName || ''}`
                      : (PAYMENT_METHODS.find(m => m.id === item.paymentMethod)?.[lang] || item.paymentMethod || 'Cash')}
                  {item.place ? ` (${item.place})` : ''}
                </span>
              </div>

              <div className="flex justify-between items-center mt-1">
                <button onClick={() => handleToggleStatus(item)} className={`flex items-center justify-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-extrabold uppercase transition-all ${item.status === 'Settled' ? 'border-emerald-500/35 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20' : item.type === 'Borrowed' ? 'border-rose-500/35 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 shadow-md shadow-rose-500/5' : 'border-amber-500/35 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 shadow-md shadow-amber-500/5'}`}>
                  {item.status === 'Settled' ? <><CheckCircle2 className="w-3.5 h-3.5" /> {t.settled}</> : item.type === 'Borrowed' ? <><ArrowDownLeft className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> {t.payLoanAction}</> : <><ArrowUpRight className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> {t.settleLoanAction}</>}
                </button>
                <div className="flex gap-2">
                  <button onClick={() => setViewingLoanBreakdown(item)} className="p-1.5 rounded bg-slate-800/40 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={lang === 'en' ? 'View Details' : 'বিস্তারিত বিবরণ'}><Eye className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleStartEdit(item)} className="p-1.5 rounded bg-slate-800/40 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={t.editLoan}><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => triggerConfirm({ title: lang === 'en' ? 'Delete Loan Record' : 'ঋণের রেকর্ড মুছুন', message: lang === 'en' ? 'Are you sure you want to permanently delete this loan record? This action cannot be undone.' : 'আপনি কি নিশ্চিতভাবে এই ঋণের রেকর্ডটি চিরতরে মুছে ফেলতে চান? এটি পূর্বাবস্থায় ফেরানো যাবে না।', confirmLabel: lang === 'en' ? 'Yes, Delete' : 'হ্যাঁ, মুছুন', cancelLabel: lang === 'en' ? 'Cancel' : 'বাতিল', variant: 'danger', onConfirm: () => onDeleteLoan(item.id) })} className="p-1.5 rounded bg-slate-800/40 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer border-0 bg-transparent" title={t.delete}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detailed Breakdown Popup Modal */}
      {viewingLoanBreakdown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="glass-card w-full max-w-2xl rounded-3xl border border-indigo-500/20 bg-slate-900/90 shadow-2xl p-6 relative flex flex-col max-h-[85vh] overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setViewingLoanBreakdown(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer border-0 bg-transparent"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Title */}
            <div className="flex items-center gap-2 pb-4 border-b border-slate-800/80">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white bg-gradient-to-tr ${
                viewingLoanBreakdown.type === 'Lent' ? 'from-emerald-600 to-teal-500 shadow-emerald-500/10' : 'from-rose-600 to-pink-500 shadow-rose-500/10'
              }`}>
                {viewingLoanBreakdown.friendName.charAt(0)}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-100">
                  {lang === 'en' ? 'Transaction Breakdown & History' : 'লেনদেনের বিস্তারিত কিস্তি ও ইতিহাস'}
                </h3>
                <p className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider">
                  {viewingLoanBreakdown.friendName}
                </p>
              </div>
            </div>

            {/* Modal Body Container */}
            <div className="flex-1 overflow-y-auto space-y-5 py-4 font-sans pr-1">
              {viewingLoanBreakdown.mobile && viewingLoanBreakdown.status !== 'Settled' && (
                <div className="p-3.5 bg-indigo-950/20 rounded-2xl border border-indigo-500/15 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md shadow-indigo-950/20 animate-fadeIn">
                  <span className="text-[11px] text-slate-300 font-semibold text-center sm:text-left leading-relaxed">
                    {lang === 'en' 
                      ? 'The expected repayment date is approaching. Send a quick mobile notification?' 
                      : 'পরিশোধের সময় আসন্ন। আপনি কি তাদের মোবাইলে রিমাইন্ডার পাঠাতে চান?'}
                  </span>
                  <div className="flex gap-2 w-full sm:w-auto shrink-0">
                    <button
                      onClick={() => sendLoanReminder(viewingLoanBreakdown, 'sms')}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-[10px] hover:bg-indigo-600/30 transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                      {lang === 'en' ? 'SMS' : 'এসএমএস'}
                    </button>
                    <button
                      onClick={() => sendLoanReminder(viewingLoanBreakdown, 'whatsapp')}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] hover:bg-emerald-600/30 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                      {lang === 'en' ? 'WhatsApp' : 'হোয়াটসঅ্যাপ'}
                    </button>
                  </div>
                </div>
              )}

              {/* Detailed Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-[11px] p-4 bg-slate-950/30 rounded-2xl border border-slate-800/60">
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Mobile' : 'মোবাইল'}</span>
                  <span className="font-extrabold text-slate-200 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-indigo-400 shrink-0" />
                    {viewingLoanBreakdown.mobile ? toBengaliDigits(viewingLoanBreakdown.mobile) : '-'}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Loan Type' : 'লেনদেনের ধরণ'}</span>
                  <span className={`font-extrabold ${viewingLoanBreakdown.type === 'Lent' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {viewingLoanBreakdown.type === 'Lent' ? (lang === 'en' ? 'Lent (You lent)' : 'পাওনা (দিয়েছেন)') : (lang === 'en' ? 'Borrowed (You owe)' : 'দেনা (নিয়েছেন)')}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Date' : 'লেনদেনের তারিখ'}</span>
                  <span className="font-extrabold text-slate-200">{formatDate(viewingLoanBreakdown.date)}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Location Place' : 'লেনদেনের স্থান'}</span>
                  <span className="font-extrabold text-slate-200 flex items-center gap-0.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    {viewingLoanBreakdown.place || '-'}
                  </span>
                </div>
                <div className="space-y-0.5 col-span-2">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Payment Details' : 'পেমেন্টের তথ্য'}</span>
                  <span className="font-extrabold text-slate-200">
                    {viewingLoanBreakdown.paymentMethod === 'Account Paid'
                      ? `${lang === 'en' ? 'Bank Account: ' : 'ব্যাংক অ্যাকাউন্ট: '}${viewingLoanBreakdown.bankName || ''}`
                      : viewingLoanBreakdown.paymentMethod === 'MFS'
                        ? `${lang === 'en' ? 'MFS Operator: ' : 'মোবাইল ব্যাংকিং: '}${viewingLoanBreakdown.mfsName || ''}`
                        : (PAYMENT_METHODS.find(m => m.id === viewingLoanBreakdown.paymentMethod)?.[lang] || viewingLoanBreakdown.paymentMethod || 'Cash')}
                    {viewingLoanBreakdown.transactionId && (
                      <span className="ml-2 px-1.5 py-0.5 bg-slate-950 border border-slate-800 text-[10px] text-slate-400 rounded font-mono">
                        Txn ID: {viewingLoanBreakdown.transactionId}
                      </span>
                    )}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Expected Repayment' : 'সম্ভাব্য পরিশোধ'}</span>
                  <span className="font-extrabold text-slate-200">{formatDate(viewingLoanBreakdown.repaymentDate)}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-bold block uppercase text-[9px]">{lang === 'en' ? 'Status' : 'অবস্থা'}</span>
                  <span className={`inline-block px-2 py-0.5 font-bold uppercase rounded-full text-[9px] border ${
                    viewingLoanBreakdown.status === 'Settled' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5' : 'border-rose-500/20 text-rose-400 bg-rose-500/5'
                  }`}>
                    {viewingLoanBreakdown.status === 'Settled' ? t.settled : t.pending}
                  </span>
                </div>
              </div>

              {/* Financial Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-300 px-1">
                  <span>{lang === 'en' ? 'Repayment Progress' : 'পরিশোধের অগ্রগতি'}</span>
                  <span>
                    {Math.round(
                      ((viewingLoanBreakdown.amount - getPendingAmount(viewingLoanBreakdown)) / viewingLoanBreakdown.amount) * 100
                    )}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        ((viewingLoanBreakdown.amount - getPendingAmount(viewingLoanBreakdown)) / viewingLoanBreakdown.amount) * 100
                      )}%`
                    }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-400 border-b border-slate-800/10 pb-4 pt-1">
                  <div>
                    <span className="text-slate-500 block font-semibold">{lang === 'en' ? 'Total Amount' : 'মোট আসল'}</span>
                    <span className="font-extrabold text-slate-200">{formatCurrency(viewingLoanBreakdown.amount)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">{lang === 'en' ? 'Total Repaid' : 'মোট পরিশোধ'}</span>
                    <span className="font-extrabold text-emerald-400">
                      {formatCurrency(viewingLoanBreakdown.amount - getPendingAmount(viewingLoanBreakdown))}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">{lang === 'en' ? 'Pending Due' : 'বাকি বকেয়া'}</span>
                    <span className={`font-extrabold ${getPendingAmount(viewingLoanBreakdown) > 0 ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`}>
                      {formatCurrency(getPendingAmount(viewingLoanBreakdown))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Installments History Table (popup row by row) */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5 pl-1">
                  {lang === 'en' ? 'Payment Installment Breakdown' : 'কিস্তিসমূহের বিস্তারিত বিবরণ'}
                </h4>
                {(viewingLoanBreakdown.payments || []).length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs italic bg-slate-950/20 rounded-xl border border-slate-800/40 animate-fadeIn">
                    {lang === 'en' ? 'No installments recorded yet.' : 'এখনো কোনো কিস্তি পরিশোধ করা হয়নি।'}
                  </div>
                ) : (
                  <div className="border border-slate-800/60 rounded-xl overflow-hidden bg-slate-950/25">
                    <table className="w-full text-left border-collapse text-[11px] font-sans">
                      <thead>
                        <tr className="bg-slate-950/50 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                          <th className="px-3.5 py-2.5 w-16 text-center">{lang === 'en' ? 'Inst #' : 'কিস্তি #'}</th>
                          <th className="px-3.5 py-2.5">{lang === 'en' ? 'Date & Day' : 'তারিখ ও দিন'}</th>
                          <th className="px-3.5 py-2.5">{lang === 'en' ? 'Method / Channel' : 'পদ্ধতি / ব্যাংক'}</th>
                          <th className="px-3.5 py-2.5">{lang === 'en' ? 'Place' : 'স্থান'}</th>
                          <th className="px-3.5 py-2.5 text-right">{lang === 'en' ? 'Amount' : 'পরিমাণ'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/30 text-slate-300">
                        {(viewingLoanBreakdown.payments || []).map((p, idx) => (
                          <tr key={p.id} className="hover:bg-slate-900/20 transition-colors">
                            <td className="px-3.5 py-2.5 font-bold text-center text-slate-500 bg-slate-950/10">
                              #{toBengaliDigits((idx + 1).toString())}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-slate-200">
                              {formatDate(p.date)}
                            </td>
                            <td className="px-3.5 py-2.5">
                              <div className="flex flex-col gap-0.5">
                                <span className="inline-block px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/10 text-indigo-400 rounded-md text-[10px] font-bold w-fit">
                                  {p.paymentMethod === 'Account Paid'
                                    ? `${lang === 'en' ? 'Bank: ' : 'ব্যাংক: '}${p.bankName || ''}`
                                    : p.paymentMethod === 'MFS'
                                      ? `${lang === 'en' ? 'MFS: ' : 'মোবাইল ব্যাংকিং: '}${p.mfsName || ''}`
                                      : (PAYMENT_METHODS.find(m => m.id === p.paymentMethod)?.[lang] || p.paymentMethod || 'Cash')}
                                </span>
                                {p.transactionId && (
                                  <span className="text-[9px] text-slate-500 font-mono pl-0.5">
                                    Txn ID: {p.transactionId}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-400 mt-0.5">
                              {p.place ? <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3 text-indigo-400 shrink-0" /> {p.place}</span> : '-'}
                            </td>
                            <td className="px-3.5 py-2.5 font-extrabold text-slate-100 text-right">
                              {formatCurrency(p.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end pt-3 border-t border-slate-800/80 mt-2">
              <button
                type="button"
                onClick={() => setViewingLoanBreakdown(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs active:scale-[0.98] transition-colors cursor-pointer border-0 bg-transparent"
              >
                {lang === 'en' ? 'Close' : 'বন্ধ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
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
