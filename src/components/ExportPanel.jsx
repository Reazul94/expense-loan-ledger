import React, { useState } from 'react';
import { FileSpreadsheet, FileDown, Calendar, Filter, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
}
function getDayName(dateStr) {
  if (!dateStr) return '';
  return DAY_NAMES[new Date(dateStr).getDay()];
}

export default function ExportPanel({ expenses = [], loans = [], lang = 'en', currentUser }) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [exportType, setExportType] = useState('both'); // 'expenses' | 'loans' | 'both'
  const [isOpen, setIsOpen] = useState(false);
  const [exported, setExported] = useState(null);

  const t = {
    en: {
      title: 'Export Reports',
      subtitle: 'Download PDF or Excel with custom date range',
      from: 'From Date',
      to: 'To Date',
      what: 'What to Export',
      expenses: 'Expenses',
      loans: 'Loans',
      both: 'Both',
      excel: 'Download Excel (.xlsx)',
      pdf: 'Download PDF Report',
      noData: 'No records in selected date range.',
      success: 'File downloaded successfully!',
    },
    bn: {
      title: 'রিপোর্ট ডাউনলোড',
      subtitle: 'কাস্টম তারিখ পরিসীমা সহ PDF বা Excel ডাউনলোড করুন',
      from: 'শুরু তারিখ',
      to: 'শেষ তারিখ',
      what: 'কী এক্সপোর্ট করবেন',
      expenses: 'খরচ',
      loans: 'দেনা-পাওনা',
      both: 'উভয়',
      excel: 'Excel ডাউনলোড (.xlsx)',
      pdf: 'PDF রিপোর্ট ডাউনলোড',
      noData: 'নির্বাচিত তারিখে কোনো রেকর্ড নেই।',
      success: 'ফাইল সফলভাবে ডাউনলোড হয়েছে!',
    },
  };
  const tr = t[lang] || t.en;

  const filterByDate = (records) => {
    return records.filter(r => {
      const d = r.date || r.createdAt || '';
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    });
  };

  const filteredExpenses = filterByDate(expenses);
  const filteredLoans = filterByDate(loans);

  const getPendingAmount = (item) => {
    if (item.status === 'Settled') return 0;
    const paid = (item.payments || []).reduce((s, p) => s + p.amount, 0);
    return Math.max(0, item.amount - paid);
  };

  const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const totalLent = filteredLoans.filter(l => l.type === 'Lent').reduce((s, l) => s + l.amount, 0);
  const totalBorrowed = filteredLoans.filter(l => l.type === 'Borrowed').reduce((s, l) => s + l.amount, 0);
  const pendingLent = filteredLoans.filter(l => l.type === 'Lent').reduce((s, l) => s + getPendingAmount(l), 0);
  const pendingBorrowed = filteredLoans.filter(l => l.type === 'Borrowed').reduce((s, l) => s + getPendingAmount(l), 0);

  const userName = currentUser?.name || 'User';
  const today = new Date();
  const todayStr = formatDateDisplay(today.toISOString().split('T')[0]);
  const rangeLabel = fromDate || toDate
    ? `${fromDate ? formatDateDisplay(fromDate) : '...'} to ${toDate ? formatDateDisplay(toDate) : '...'}`
    : 'All Records';

  const getFileName = (ext) => {
    const cleanName = userName.trim().replace(/[^a-zA-Z0-9]/g,'_');
    const day = String(today.getDate()).padStart(2,'0');
    const mon = String(today.getMonth()+1).padStart(2,'0');
    const yr = today.getFullYear();
    return `${cleanName}_Report_${day}-${mon}-${yr}.${ext}`;
  };

  // ────────────────────────────────────────────
  //  EXCEL EXPORT
  // ────────────────────────────────────────────
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    // --- Expenses Sheet ---
    if (exportType !== 'loans' && filteredExpenses.length > 0) {
      const expData = [
        ['WalletLedger Hub — Expense Report'],
        [`User: ${userName}  |  Period: ${rangeLabel}  |  Generated: ${todayStr}`],
        [],
        ['#', 'Date', 'Day', 'Category', 'Amount (৳)', 'Description'],
        ...filteredExpenses.map((e, i) => [
          i + 1,
          formatDateDisplay(e.date),
          getDayName(e.date),
          e.category || '',
          e.amount,
          e.description || '',
        ]),
        [],
        ['', '', '', 'TOTAL', totalExpenses, ''],
      ];
      const wsExp = XLSX.utils.aoa_to_sheet(expData);
      // Column widths
      wsExp['!cols'] = [{ wch: 4 }, { wch: 13 }, { wch: 12 }, { wch: 22 }, { wch: 13 }, { wch: 35 }];
      // Merge title cells
      wsExp['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } }];
      XLSX.utils.book_append_sheet(wb, wsExp, 'Expenses');
    }

    // --- Loans Sheet ---
    if (exportType !== 'expenses' && filteredLoans.length > 0) {
      const loanData = [
        ['WalletLedger Hub — Loan & Debt Report'],
        [`User: ${userName}  |  Period: ${rangeLabel}  |  Generated: ${todayStr}`],
        [],
        ['#', 'Person Name', 'Mobile', 'Type', 'Principal (৳)', 'Paid (৳)', 'Pending (৳)', 'Status', 'Date', 'Repayment Date', 'Place', 'Payment Method'],
        ...filteredLoans.map((l, i) => {
          const paid = (l.payments || []).reduce((s, p) => s + p.amount, 0);
          return [
            i + 1,
            l.friendName || '',
            l.mobile || '',
            l.type,
            l.amount,
            paid,
            getPendingAmount(l),
            l.status,
            formatDateDisplay(l.date),
            l.repaymentDate ? formatDateDisplay(l.repaymentDate) : '',
            l.place || '',
            l.paymentMethod || '',
          ];
        }),
        [],
        ['', '', '', 'Total Lent', totalLent, '', pendingLent, '', '', '', '', ''],
        ['', '', '', 'Total Borrowed', totalBorrowed, '', pendingBorrowed, '', '', '', '', ''],
      ];
      const wsLoan = XLSX.utils.aoa_to_sheet(loanData);
      wsLoan['!cols'] = [{ wch: 4 }, { wch: 18 }, { wch: 14 }, { wch: 10 }, { wch: 14 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 13 }, { wch: 15 }, { wch: 16 }, { wch: 16 }];
      wsLoan['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 11 } }];
      XLSX.utils.book_append_sheet(wb, wsLoan, 'Loans');
    }

    // --- Summary Sheet ---
    const summaryData = [
      ['WalletLedger Hub — Summary Report'],
      [`User: ${userName}  |  Period: ${rangeLabel}  |  Generated: ${todayStr}`],
      [],
      ['Category', 'Value (৳)'],
      ['Total Expenses', totalExpenses],
      ['Total Lent (Principal)', totalLent],
      ['Total Borrowed (Principal)', totalBorrowed],
      ['Pending to Collect (Lent)', pendingLent],
      ['Pending to Pay (Borrowed)', pendingBorrowed],
      ['Net Position (Lent - Borrowed)', pendingLent - pendingBorrowed],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    wsSummary['!cols'] = [{ wch: 32 }, { wch: 18 }];
    wsSummary['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

    XLSX.writeFile(wb, getFileName('xlsx'));
    setExported('excel');
    setTimeout(() => setExported(null), 3000);
  };

  // ────────────────────────────────────────────
  //  PDF EXPORT
  // ────────────────────────────────────────────
  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    let y = 15;

    // ---- Header ----
    // Gradient bar
    doc.setFillColor(67, 56, 202); // indigo-700
    doc.rect(0, 0, W, 28, 'F');
    doc.setFillColor(109, 40, 217); // violet
    doc.rect(W * 0.5, 0, W * 0.5, 28, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('WalletLedger Hub', 14, 11);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Financial Report', 14, 17);
    doc.setFontSize(8);
    doc.text(`User: ${userName}`, W - 14, 9, { align: 'right' });
    doc.text(`Period: ${rangeLabel}`, W - 14, 15, { align: 'right' });
    doc.text(`Generated: ${todayStr}`, W - 14, 21, { align: 'right' });

    y = 36;

    // ---- Summary Box ----
    doc.setFillColor(15, 23, 42); // slate-900
    doc.roundedRect(10, y, W - 20, 32, 3, 3, 'F');
    doc.setDrawColor(99, 102, 241); // indigo
    doc.roundedRect(10, y, W - 20, 32, 3, 3, 'D');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(165, 180, 252); // indigo-300
    doc.text('FINANCIAL SUMMARY', 16, y + 7);

    const sumItems = [
      { label: 'Total Expenses', val: `BDT ${totalExpenses.toLocaleString()}`, color: [251, 113, 133] },
      { label: 'Total Lent', val: `BDT ${totalLent.toLocaleString()}`, color: [251, 191, 36] },
      { label: 'Total Borrowed', val: `BDT ${totalBorrowed.toLocaleString()}`, color: [129, 140, 248] },
      { label: 'Pending (Net)', val: `BDT ${Math.abs(pendingLent - pendingBorrowed).toLocaleString()}`, color: pendingLent >= pendingBorrowed ? [52, 211, 153] : [251, 113, 133] },
    ];
    const colW = (W - 24) / 4;
    sumItems.forEach((item, i) => {
      const cx = 12 + i * colW;
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(item.label, cx, y + 17);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...item.color);
      doc.text(item.val, cx, y + 25);
    });

    y += 40;

    // ---- Expenses Table ----
    if (exportType !== 'loans' && filteredExpenses.length > 0) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(99, 102, 241);
      doc.text('EXPENSE RECORDS', 14, y);
      y += 2;

      autoTable(doc, {
        startY: y,
        head: [['#', 'Date', 'Day', 'Category', 'Amount (BDT)', 'Description']],
        body: filteredExpenses.map((e, i) => [
          i + 1,
          formatDateDisplay(e.date),
          getDayName(e.date),
          e.category || '',
          `BDT ${e.amount.toLocaleString()}`,
          e.description || '',
        ]),
        foot: [['', '', '', 'TOTAL', `BDT ${totalExpenses.toLocaleString()}`, '']],
        headStyles: { fillColor: [67, 56, 202], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
        footStyles: { fillColor: [30, 27, 75], textColor: [165, 180, 252], fontStyle: 'bold', fontSize: 8 },
        alternateRowStyles: { fillColor: [15, 23, 42] },
        bodyStyles: { fillColor: [30, 41, 59], textColor: [203, 213, 225], fontSize: 7.5 },
        columnStyles: { 0: { cellWidth: 8 }, 4: { halign: 'right', fontStyle: 'bold', textColor: [251, 113, 133] } },
        margin: { left: 10, right: 10 },
        tableLineColor: [51, 65, 85],
        tableLineWidth: 0.1,
        showFoot: 'lastPage',
        didDrawPage: (data) => { y = data.cursor.y + 10; },
      });
      y = (doc.lastAutoTable?.finalY ?? y) + 12;
    }

    // ---- Loans Table ----
    if (exportType !== 'expenses' && filteredLoans.length > 0) {
      // Check if new page needed
      if (y > 220) { doc.addPage(); y = 20; }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(139, 92, 246); // violet
      doc.text('LOAN & DEBT RECORDS', 14, y);
      y += 2;

      autoTable(doc, {
        startY: y,
        head: [['#', 'Person', 'Type', 'Principal', 'Paid', 'Pending', 'Status', 'Date', 'Repayment']],
        body: filteredLoans.map((l, i) => {
          const paid = (l.payments || []).reduce((s, p) => s + p.amount, 0);
          const pending = getPendingAmount(l);
          return [
            i + 1,
            l.friendName || '',
            l.type,
            `BDT ${l.amount.toLocaleString()}`,
            `BDT ${paid.toLocaleString()}`,
            `BDT ${pending.toLocaleString()}`,
            l.status,
            formatDateDisplay(l.date),
            l.repaymentDate ? formatDateDisplay(l.repaymentDate) : '—',
          ];
        }),
        foot: [
          ['', 'Total Lent', '', `BDT ${totalLent.toLocaleString()}`, '', `BDT ${pendingLent.toLocaleString()}`, '', '', ''],
          ['', 'Total Borrowed', '', `BDT ${totalBorrowed.toLocaleString()}`, '', `BDT ${pendingBorrowed.toLocaleString()}`, '', '', ''],
        ],
        headStyles: { fillColor: [109, 40, 217], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
        footStyles: { fillColor: [30, 27, 75], textColor: [167, 139, 250], fontStyle: 'bold', fontSize: 7.5 },
        alternateRowStyles: { fillColor: [15, 23, 42] },
        bodyStyles: { fillColor: [30, 41, 59], textColor: [203, 213, 225], fontSize: 7 },
        columnStyles: {
          0: { cellWidth: 8 },
          2: {
            fontStyle: 'bold',
            // Color coded per row via didParseCell
          },
          6: { fontStyle: 'bold' },
        },
        didParseCell: (data) => {
          if (data.section === 'body') {
            if (data.column.index === 2) {
              data.cell.styles.textColor = data.cell.raw === 'Lent' ? [251, 191, 36] : [251, 113, 133];
            }
            if (data.column.index === 6) {
              data.cell.styles.textColor = data.cell.raw === 'Settled' ? [52, 211, 153] : [251, 113, 133];
            }
            if (data.column.index === 5) {
              data.cell.styles.textColor = [251, 191, 36];
              data.cell.styles.fontStyle = 'bold';
            }
          }
        },
        margin: { left: 10, right: 10 },
        tableLineColor: [51, 65, 85],
        tableLineWidth: 0.1,
        showFoot: 'lastPage',
      });
    }

    // ---- Footer on each page ----
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFillColor(15, 23, 42);
      doc.rect(0, doc.internal.pageSize.getHeight() - 10, W, 10, 'F');
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('WalletLedger Hub  •  Confidential Financial Report', 14, doc.internal.pageSize.getHeight() - 3.5);
      doc.text(`Page ${i} of ${pageCount}`, W - 14, doc.internal.pageSize.getHeight() - 3.5, { align: 'right' });
    }

    doc.save(getFileName('pdf'));
    setExported('pdf');
    setTimeout(() => setExported(null), 3000);
  };

  return (
    <div className="rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-950/40 via-slate-900/60 to-slate-900/40 p-4 space-y-4">
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between cursor-pointer border-0 bg-transparent group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 flex items-center justify-center">
            <FileDown className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-extrabold text-sky-300 uppercase tracking-wider">{tr.title}</h4>
            <p className="text-[10px] text-slate-500">{tr.subtitle}</p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="space-y-4 animate-fadeIn">
          {/* Date Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {tr.from}
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                className="w-full bg-slate-800/60 border border-slate-700/60 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500/50 focus:border-sky-500/50"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {tr.to}
              </label>
              <input
                type="date"
                value={toDate}
                onChange={e => setToDate(e.target.value)}
                className="w-full bg-slate-800/60 border border-slate-700/60 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500/50 focus:border-sky-500/50"
              />
            </div>
          </div>

          {/* What to export */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Filter className="w-3 h-3" /> {tr.what}
            </label>
            <div className="flex gap-2">
              {[
                { id: 'both', label: tr.both },
                { id: 'expenses', label: tr.expenses },
                { id: 'loans', label: tr.loans },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExportType(opt.id)}
                  className={`flex-1 px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all border cursor-pointer ${
                    exportType === opt.id
                      ? 'bg-sky-600/30 border-sky-500/50 text-sky-300'
                      : 'bg-slate-800/40 border-slate-700/40 text-slate-400 hover:text-slate-300 hover:bg-slate-700/30'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Record counts */}
          <div className="flex gap-3">
            {exportType !== 'loans' && (
              <div className="flex-1 bg-slate-800/40 rounded-lg px-3 py-2 text-center border border-slate-700/30">
                <p className="text-rose-400 text-xs font-extrabold">{filteredExpenses.length}</p>
                <p className="text-[9px] text-slate-500">{tr.expenses}</p>
              </div>
            )}
            {exportType !== 'expenses' && (
              <div className="flex-1 bg-slate-800/40 rounded-lg px-3 py-2 text-center border border-slate-700/30">
                <p className="text-indigo-400 text-xs font-extrabold">{filteredLoans.length}</p>
                <p className="text-[9px] text-slate-500">{tr.loans}</p>
              </div>
            )}
          </div>

          {/* Export buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={(exportType === 'expenses' && filteredExpenses.length === 0) || (exportType === 'loans' && filteredLoans.length === 0) || (exportType === 'both' && filteredExpenses.length === 0 && filteredLoans.length === 0)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] hover:bg-emerald-600/30 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported === 'excel' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <FileSpreadsheet className="w-4 h-4" />}
              {exported === 'excel' ? tr.success : tr.excel}
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              disabled={(exportType === 'expenses' && filteredExpenses.length === 0) || (exportType === 'loans' && filteredLoans.length === 0) || (exportType === 'both' && filteredExpenses.length === 0 && filteredLoans.length === 0)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-400 font-bold text-[10px] hover:bg-rose-600/30 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {exported === 'pdf' ? <CheckCircle2 className="w-4 h-4 text-rose-400" /> : <FileDown className="w-4 h-4" />}
              {exported === 'pdf' ? tr.success : tr.pdf}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
