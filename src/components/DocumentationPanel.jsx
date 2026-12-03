import React, { useState } from 'react';
import { FileDown, ChevronDown, CheckCircle2, FileText, BookOpen, FileCode, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function DocumentationPanel({ lang = 'en', currentUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const [exported, setExported] = useState(null);

  const t = {
    en: {
      title: 'Project Documentation & Manual',
      subtitle: 'Download complete A-Z project outline, architecture specs, and user manual',
      pdf: 'Download Project Outline (PDF)',
      doc: 'Download Bilingual Manual (.DOC)',
      success: 'Downloaded successfully!',
      loading: 'Generating PDF...',
    },
    bn: {
      title: 'প্রকল্পের নথিপত্র ও ব্যবহারকারী ম্যানুয়াল',
      subtitle: 'সম্পূর্ণ এ-টু-জেড প্রজেক্ট আউটলাইন, আর্কিটেকচার স্পেসিফিকেশন এবং ব্যবহারকারী নির্দেশিকা ডাউনলোড করুন',
      pdf: 'প্রজেক্ট আউটলাইন ডাউনলোড (PDF)',
      doc: 'দ্বিভাষিক ম্যানুয়াল ডাউনলোড (.DOC)',
      success: 'সফলভাবে ডাউনলোড হয়েছে!',
      loading: 'পিডিএফ তৈরি হচ্ছে...',
    }
  };
  const tr = t[lang] || t.en;

  const todayStr = new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  const getDocHTMLContent = () => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>WalletLedger Hub — Project Outline & User Manual</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif, 'SolaimanLipi', Arial;
            line-height: 1.6;
            color: #0F172A;
            margin: 30px;
            background-color: #FFFFFF;
          }
          .title-section {
            text-align: center;
            padding: 30px 10px;
            border-bottom: 3px double #E2E8F0;
            margin-bottom: 35px;
          }
          .title {
            font-size: 28px;
            font-weight: bold;
            color: #312E81;
            margin-bottom: 8px;
          }
          .subtitle {
            font-size: 14px;
            color: #475569;
            margin-bottom: 25px;
          }
          .metadata-box {
            border: 1px solid #CBD5E1;
            padding: 20px;
            background-color: #F8FAFC;
            border-radius: 6px;
            max-width: 650px;
            margin: 0 auto;
            text-align: left;
          }
          .metadata-title {
            font-weight: bold;
            font-size: 13px;
            color: #312E81;
            border-bottom: 1.5px solid #CBD5E1;
            padding-bottom: 6px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .metadata-row {
            margin-bottom: 6px;
            font-size: 12px;
          }
          .metadata-label {
            font-weight: bold;
            color: #475569;
            display: inline-block;
            width: 170px;
          }
          .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #1E3A8A;
            border-bottom: 2px solid #3B82F6;
            padding-bottom: 4px;
            margin-top: 35px;
            margin-bottom: 15px;
          }
          .subsection-title {
            font-size: 14px;
            font-weight: bold;
            color: #4338CA;
            margin-top: 20px;
            margin-bottom: 8px;
          }
          p, li {
            font-size: 12.5px;
            color: #334155;
            text-align: justify;
          }
          ul, ol {
            margin-left: 20px;
            margin-bottom: 12px;
          }
          li {
            margin-bottom: 5px;
          }
          .code-block {
            font-family: Consolas, Monaco, monospace;
            background-color: #F1F5F9;
            border-left: 3px solid #64748B;
            padding: 8px 12px;
            font-size: 11px;
            margin: 12px 0;
            white-space: pre-wrap;
            color: #0F172A;
          }
          .warning-box {
            background-color: #FFF1F2;
            border: 1px solid #FDA4AF;
            border-left: 4px solid #F43F5E;
            padding: 12px 15px;
            margin: 18px 0;
            border-radius: 4px;
          }
          .warning-box p {
            color: #9F1239;
            margin: 0;
            font-weight: bold;
            font-size: 12.5px;
          }
          .bengali-section {
            font-family: 'SolaimanLipi', 'Kalpurush', 'Segoe UI', Arial, sans-serif;
            margin-top: 40px;
            border-top: 2px dashed #CBD5E1;
            padding-top: 30px;
          }
          .footer-note {
            font-size: 10px;
            color: #94A3B8;
            text-align: center;
            margin-top: 45px;
            border-top: 1px solid #E2E8F0;
            padding-top: 15px;
          }
        </style>
      </head>
      <body>
        <!-- Title Page Header Box (Continuous Flow) -->
        <div class="title-section">
          <div class="title">WalletLedger Hub</div>
          <div class="subtitle">Personal Monthly Expense Tracker & Roommate Debt Obligation Ledger</div>
          
          <div class="metadata-box">
            <div class="metadata-title">PROJECT SPECIFICATION AND SYSTEM OUTLINE</div>
            <div class="metadata-row"><span class="metadata-label">System Architecture:</span><span>Single-Page Application (SPA) / Offline-First Serverless PWA</span></div>
            <div class="metadata-row"><span class="metadata-label">Primary Stack:</span><span>React.js (v18.2), Tailwind CSS, Lucide Icons, Vite Builder</span></div>
            <div class="metadata-row"><span class="metadata-label">Database Model:</span><span>HTML5 LocalStorage Client-Side Namespaced Isolation</span></div>
            <div class="metadata-row"><span class="metadata-label">Report Formats:</span><span>Microsoft Excel (.xlsx), UTF-8 BOM CSV, Vector PDF</span></div>
            <div class="metadata-row"><span class="metadata-label">Lead Developer / Submitter:</span><span>Reazul Karim</span></div>
            <div class="metadata-row"><span class="metadata-label">Submission Date:</span><span>${todayStr}</span></div>
          </div>
        </div>

        <!-- Section 1 (English) -->
        <div class="section-title">1. Technology Stack & Architectural Specs</div>
        <p>WalletLedger Hub is designed as a serverless, client-side financial registry app that operates entirely on the user's device. By removing external database connections, the app achieves absolute privacy and runs at high speed even in offline environments. Below are details of the components utilized:</p>
        
        <div class="subsection-title">1.1 Core Frontend Stack</div>
        <ul>
          <li><b>React.js (v18.2):</b> Controls state variables, dynamic UI rendering, and user workflows.</li>
          <li><b>Tailwind CSS:</b> Governs the responsive grid layouts, color palettes, and interactive styling.</li>
          <li><b>Vite Bundler:</b> Fast hot-module replacement compiler for static assets.</li>
          <li><b>Lucide React:</b> Provides consistent, lightweight vector iconography.</li>
        </ul>

        <div class="subsection-title">1.2 Local Database Namespacing & Isolation</div>
        <p>To support multiple profiles on the same device without data leakage, the database maps structures to browser <i>localStorage</i> keys prefixed by each user's unique 11-digit mobile number. The keys are structured as follows:</p>
        <div class="code-block">
// Profile Directory Listing (Shared Global State)
localStorage.setItem('expense_hub_users', JSON.stringify(usersArray));

// User-Specific Isolated Namespaces
localStorage.setItem(\`expense_hub_\${mobileNumber}_expenses\`, JSON.stringify(expensesArray));
localStorage.setItem(\`expense_hub_\${mobileNumber}_loans\`, JSON.stringify(loansArray));
localStorage.setItem(\`expense_hub_\${mobileNumber}_incomes\`, JSON.stringify(incomesObject));
        </div>

        <div class="subsection-title">1.3 Multi-Installment Debt Netting & Alert Mathematics</div>
        <p>Loans support partial payments recorded in a nested <code>payments</code> array within each loan record. When repayments are committed, the app recalculates outstanding debt figures:</p>
        <div class="code-block">
Pending Balance = Principal Amount - SUM(Payments.amount)
        </div>
        <p>The system automatically aggregates net obligations per person (Lent vs Borrowed) and lists summaries in real-time. Marquee warning alerts are calculated using date difference arithmetic:</p>
        <div class="code-block">
Difference Days = CEIL((Expected Repayment Date - Current System Date) / Milliseconds Per Day)
        </div>
        <p>If the difference is less than or equal to 4 days, a warning appears in the scrolling alert marquee.</p>

        <div class="subsection-title">1.4 Web Deployment Pipeline & Hosting</div>
        <p>The application employs an automated build and release pipeline to compile resources and publish them to a production domain:</p>
        <ul>
          <li><b>Production Compilation:</b> The developer compiles localized JSX templates, CSS variables, and vendor dependencies into a minified assets folder using the Vite compiler configuration: <code>npm run build</code>.</li>
          <li><b>Deployment Execution:</b> Local compiled production assets in the <code>dist/</code> folder are automatically transferred to the remote GitHub repository's <code>gh-pages</code> deployment branch using the <code>gh-pages</code> package manager script: <code>npm run deploy</code>.</li>
          <li><b>Web Hosting Platform:</b> GitHub Pages serves the static web files directly from the <code>gh-pages</code> branch, allowing public access at the project domain.</li>
        </ul>

        <div class="subsection-title">1.5 Mobile Native Packaging (APK)</div>
        <p>The application is designed as an installable Progressive Web App (PWA). It is fully compatible with native wrapping protocols (such as Google's Bubblewrap or Capacitor). Developers can bundle the production <code>dist/</code> assets into a standard Android package (APK) using cloud wrappers (e.g. PWABuilder), enabling an offline launch icon and native-like standalone window operations on Android devices.</p>

        <!-- Section 2 (English) -->
        <div class="section-title">2. Operational User Manual</div>
        
        <div class="subsection-title">2.1 Setup and Registration</div>
        <p>Access the web application at <a href="https://Reazul94.github.io/expense-loan-ledger/" style="color: #2563EB; text-decoration: underline; font-weight: bold;">expense-loan-ledger</a>. Sign up by inputting your Name, Email, Mobile number, and password. This registration processes entirely offline. If you wish to switch profiles, log out and select another account from the Switch User dropdown. For temporary usage, select the <b>Guest Mode</b> button to bypass budgeting but retain full access to Quranic tools.</p>

        <div class="subsection-title">2.2 Expense Caching and Savings Tracker</div>
        <p>Set your monthly income on the dashboard. Add expenses using the "Add Expense" form, selecting standard categories (Food, Commute, Utilities, etc.). The app displays savings rates, progress bars, and flags warnings if your spending rate goes above recommended limits.</p>

        <div class="subsection-title">2.3 Multi-Installment Repayments & Obligation Summaries</div>
        <p>Log loan balances in the Loan tab. If you make or collect payments, tap the "Eye" detail icon to log partial payment installments. Specify dates, amounts, and payment methods (Cash, specific Banks, or MFS providers like bKash/Nagad). When fully paid, the loan settles automatically. Check the Net Position summary to review net outstanding amounts for each roommate/friend.</p>

        <div class="subsection-title">2.4 Offline Quran & Reflections</div>
        <p>Navigate to the Quran tab to browse all 114 Surahs offline. Select reciters (Al-Afasy, Al-Husary, Shatri), toggle English or Bengali text, and play recitations. Read daily Quran verses, Hadiths, and Duas displayed on the main dashboard for spiritual barakah in wealth.</p>

        <div class="warning-box">
          <p>⚠️ CRITICAL WARNING FOR DATA LOSS PREVENTION</p>
          <p style="font-weight: normal; margin-top: 5px; font-size: 12px; color: #7F1D1D;">
            Since all registered profiles and account balances are stored in browser localStorage, clearing your cookies, browser cache, or format history will permanently delete all records. Regularly download a full database backup file via <b>Settings -> Export All Data (JSON)</b>. You can restore this file on any device by clicking <b>Restore Backup</b> on the login screen.
          </p>
        </div>

        <!-- Section 3 (Bengali) -->
        <div class="bengali-section">
          <div class="section-title">৩. কারিগরি রূপরেখা ও প্রযুক্তিগত কাঠামো (Bengali Translation)</div>
          <p>WalletLedger Hub একটি সম্পূর্ণ সার্ভারহীন, অফলাইন আর্থিক হিসাবরক্ষণ অ্যাপ্লিকেশন হিসেবে ডিজাইন করা হয়েছে। এটি বাহ্যিক কোনো অনলাইন ডাটাবেজ ব্যবহার না করে ব্যবহারকারীর ব্রাউজারে সম্পূর্ণ লোকাল ডাটা প্রক্রিয়াজাত করে।</p>
          
          <div class="subsection-title">৩.১ মূল প্রযুক্তিগত কাঠামো</div>
          <ul>
            <li><b>React.js (v18.2):</b> স্টেট কন্ট্রোল, ডাইনামিক রেন্ডারিং এবং সামগ্রিক ইউজার ফ্লো নিয়ন্ত্রণ করে।</li>
            <li><b>Tailwind CSS:</b> রেসপনসিভ গ্রিড, থিম পরিবর্তন ও গ্লাস মরফিক ইন্টারফেস রেন্ডার করতে ব্যবহৃত হয়।</li>
            <li><b>HTML5 LocalStorage:</b> সম্পূর্ণ অফলাইনে ইউজার প্রোফাইল ও আর্থিক লেনদেন ক্যাশে জমা রাখে।</li>
            <li><b>jsPDF ও XLSX:</b> যথাক্রমে ভেক্টর PDF রিপোর্ট এবং এক্সেল স্প্রেডশিট এক্সপোর্ট করার জন্য ব্যবহৃত হয়।</li>
          </ul>

          <div class="subsection-title">৩.২ লোকাল ডাটাবেজ নিরাপত্তা ও প্রোফাইল বিভাজন</div>
          <p>একই ডিভাইসে একাধিক ব্যবহারকারীর ডাটার গোপনীয়তা বজায় রাখতে প্রতিটি ইউজারের ১১ ডিজিটের মোবাইল নম্বর প্রিফিক্স ব্যবহার করে আলাদা লোকাল স্টোরেজ কী (Key) তৈরি করা হয়। ফলে এক ব্যবহারকারীর ডাটা অন্য কেউ দেখতে পারে না।</p>
          <div class="code-block">
// প্রোফাইল ডিরেক্টরি লিস্টিং (গ্লোবাল স্টেট)
localStorage.setItem('expense_hub_users', JSON.stringify(usersArray));

// ব্যবহারকারী-নির্দিষ্ট ডাটাবেজ namespace
localStorage.setItem(\`expense_hub_\${mobileNumber}_expenses\`, JSON.stringify(expensesArray));
localStorage.setItem(\`expense_hub_\${mobileNumber}_loans\`, JSON.stringify(loansArray));
localStorage.setItem(\`expense_hub_\${mobileNumber}_incomes\`, JSON.stringify(incomesObject));
          </div>

          <div class="subsection-title">৩.৩ ঋণ পরিশোধের হিসাব ও সতর্কতা নোটিশ</div>
          <p>প্রতিটি ঋণের অভ্যন্তরে কিস্তির ইতিহাস সংরক্ষণের জন্য একটি nested <code>payments</code> অ্যারে রয়েছে। যখন কিস্তি প্রদান করা হয় তখন বাকি টাকার পরিমাণ এভাবে হিসাব করা হয়:</p>
          <div class="code-block">
বাকি ব্যালেন্স = মূল ঋণ - কিস্তিসমূহের মোট যোগফল
          </div>
          <p>ঋণ পরিশোধের সম্ভাব্য তারিখ এবং বর্তমান তারিখের ব্যবধান বের করে আসন্ন ৪ দিনের মধ্যে কোনো ঋণ বা ধার থাকলে হোম পেজের স্ক্রলিং সতর্ক বার্তায় সেটি স্বয়ংক্রিয়ভাবে প্রদর্শন করা হয়।</p>

          <div class="subsection-title">৩.৪ প্রজেক্ট ডিপ্লয়মেন্ট পদ্ধতি ও হোস্টিং ব্যবস্থাপনা</div>
          <p>অ্যাপ্লিকেশনটিকে ওয়েব সার্ভারে হোস্ট করার জন্য একটি স্বয়ংক্রিয় বিল্ড ও রিলিজ পাইপলাইন কনফিগার করা হয়েছে:</p>
          <ul>
            <li><b>প্রোডাকশন কম্পাইলেশন:</b> ডেভেলপার লোকাল কোড এবং প্রজেক্ট ফাইলসমূহকে Vite বিল্ড কনফিগারেশনের সাহায্যে একটি মিনিফাইড <code>dist/</code> ফোল্ডারে কম্পাইল করেন: <code>npm run build</code>।</li>
            <li><b>গিটহাব পেজ ডিপ্লয়মেন্ট:</b> কম্পাইল করা ফাইলসমূহ গিটহাব রিপোজিটরির <code>gh-pages</code> ব্রাঞ্চে আপলোড করে রিলিজ করতে <code>npm run deploy</code> কমান্ড চালানো হয়।</li>
            <li><b>হোস্টিং ও লাইভ অ্যাক্সেস:</b> গিটহাব পেজেস সার্ভিসটি উক্ত ব্রাঞ্চ থেকে ফাইলসমূহ সরাসরি রান করে এবং ব্যবহারকারীদের জন্য লাইভ অ্যাক্সেস নিশ্চিত করে।</li>
          </ul>

          <div class="subsection-title">৩.৫ মোবাইল অ্যাপ রূপান্তর (APK)</div>
          <p>অ্যাপ্লিকেশনটি একটি ইনস্টলযোগ্য প্রগ্রেসিভ ওয়েব অ্যাপ (PWA)। গুগলের বাবলর্যাপ প্রোটোকল অথবা PWABuilder ব্যবহার করে প্রজেক্টের প্রোডাকশন কোড ফোল্ডারটিকে (<code>dist/</code>) সহজেই একটি নেটিভ অ্যান্ড্রয়েড প্যাকেজ (APK) ফাইলে রূপান্তর করা সম্ভব। এর ফলে মোবাইলে একটি স্বতন্ত্র লঞ্চার আইকন এবং সম্পূর্ণ অফলাইন ব্যবহারের সুবিধা পাওয়া যায়।</p>
        </div>

        <!-- Section 4 (Bengali) -->
        <div class="bengali-section">
          <div class="section-title">৪. ধাপে ধাপে ব্যবহারকারী নির্দেশিকা</div>
          
          <div class="subsection-title">৪.১ রেজিস্ট্রেশন ও প্রোফাইল নির্বাচন</div>
          <p>প্রথমে আপনার ব্রাউজারে <a href="https://Reazul94.github.io/expense-loan-ledger/" style="color: #2563EB; text-decoration: underline; font-weight: bold;">expense-loan-ledger</a> লিঙ্কটি চালু করুন। আপনার নাম, মোবাইল নম্বর এবং পাসওয়ার্ড প্রদান করে রেজিস্টার করুন। এটি সম্পূর্ণ অফলাইনে ঘটে। একাধিক প্রোফাইল সচল থাকলে লগআউট করে "Switch User" বাটন ব্যবহার করে প্রোফাইল পরিবর্তন করতে পারবেন। হিসাব ছাড়া শুধু কুরআন পড়তে চাইলে "Guest Mode" বাটনটি সিলেক্ট করুন।</p>

          <div class="subsection-title">৪.২ দৈনিক খরচের হিসাব ও সঞ্চয় পর্যবেক্ষণ</div>
          <p>মাসের শুরুতে আপনার সম্ভাব্য আয় সেট করুন। এরপর দৈনিক খরচসমূহ উপযুক্ত ক্যাটাগরি ও বিবরণ দিয়ে যোগ করুন। প্রগ্রেস বার দেখে লক্ষ্য করুন আপনার খরচের হার নিয়ন্ত্রণ সীমার মধ্যে রয়েছে কি না।</p>

          <div class="subsection-title">৪.৩ কিস্তিতে ঋণ পরিশোধ ও ব্যক্তিভিত্তিক হিসাব</div>
          <p>ধার দেওয়া বা ঋণ নেওয়ার ক্ষেত্রে নতুন ব্যক্তির নাম লিখে এন্ট্রি করতে পারেন অথবা পূর্বে এন্ট্রি করা ব্যক্তির নাম সিলেক্ট করে লেনদেন যোগ করতে পারেন। আংশিক পরিশোধের ক্ষেত্রে ঋণ তালিকার পাশে থাকা "আই (Eye)" আইকনে ক্লিক করে সহজেই কিস্তি ও ব্যাংক/বিকাশ লেনদেন তথ্য যোগ করতে পারেন। সকল কিস্তি পরিশোধ হলে ঋণটি অটো "Settled" দেখাবে। ব্যক্তিভিত্তিক সারাংশ দেখে নিন কে আপনার কাছে টাকা পাবে বা কার কাছে আপনি পাবেন।</p>

          <div class="subsection-title">৪.৪ কুরআন ও আধ্যাত্মিক রিফ্লেকশন</div>
          <p>কুরআন ট্যাবে গিয়ে ইন্টারনেট ছাড়াই ১১৪টি সূরা পড়ুন। ক্বারী পরিবর্তন করে বাংলা অর্থসহ অডিও প্লে করুন। আপনার ব্যবসায় বরকতের জন্য প্রতিদিন হোম পেজে নতুন কুরআনের আয়াত, হাদিস ও দোয়া প্রদর্শন করা হয়।</p>

          <div class="warning-box">
            <p>⚠️ ডাটা হারানোর প্রতিরোধে বিশেষ সতর্কতা</p>
            <p style="font-weight: normal; margin-top: 5px; font-size: 12px; color: #7F1D1D;">
              যেহেতু আপনার সমস্ত তথ্য ব্রাউজারের ক্যাশ মেমোরিতে (localStorage) থাকে, ব্রাউজারের কুকিজ ও ক্যাশ ফাইল মুছে ফেললে অথবা হিস্টোরি পরিষ্কার করলে আপনার সমস্ত ডাটা ডিফল্টভাবে চিরতরে ডিলিট হয়ে যাবে। ডাটা সুরক্ষিত রাখতে নিয়মিত <b>Settings -> Export All Data (JSON)</b> বাটনে ক্লিক করে .json ব্যাকআপ ফাইলটি আপনার ড্রাইভে ডাউনলোড করে রাখুন। পরবর্তীতে মোবাইল বা ব্রাউজার পরিষ্কার করলে লগইন পেজের <b>Restore Backup</b> অপশন থেকে সেই ফাইলটি নির্বাচন করে সব ডাটা এক সেকেন্ডে পুনরুদ্ধার করতে পারবেন।
            </p>
          </div>
        </div>

        <div class="footer-note">
          WalletLedger Hub  •  Project Documentation & Manual  •  Reazul Karim © ${new Date().getFullYear()}
        </div>
      </body>
      </html>
    `;
  };

  const handleExportDOC = () => {
    const htmlString = getDocHTMLContent();
    const blob = new Blob([htmlString], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'WalletLedger_Hub_Project_Documentation_Manual.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExported('doc');
    setTimeout(() => setExported(null), 3000);
  };

  const handleExportPDF = async () => {
    setExported('pdf-loading');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    try {
      const pageElements = document.querySelectorAll('.pdf-page-render');
      if (pageElements.length > 0) {
        for (let i = 0; i < pageElements.length; i++) {
          if (i > 0) doc.addPage();
          const canvas = await html2canvas(pageElements[i], {
            scale: 2,
            useCORS: true,
            logging: false
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          doc.addImage(imgData, 'JPEG', 0, 0, W, H);
        }
      }
      doc.save('WalletLedger_Hub_Project_Documentation_Manual.pdf');
      setExported('pdf');
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setTimeout(() => setExported(null), 3000);
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-900/40 p-5 space-y-4">
      {/* Hidden container for rendering HTML to canvas-based PDF page blocks */}
      <div 
        style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '210mm' }}
        className="no-select pointer-events-none"
      >
        {/* PDF Page 1 */}
        <div id="p1" className="pdf-page-render" style={{ width: '210mm', height: '297mm', padding: '20mm', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Segoe UI, SolaimanLipi, Arial' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px solid #E2E8F0', paddingBottom: '10px', marginBottom: '20px' }}>
            <h1 style={{ fontSize: '26px', color: '#312e81', margin: '0 0 5px 0' }}>WalletLedger Hub</h1>
            <p style={{ fontSize: '11px', color: '#475569', margin: '0' }}>Personal Monthly Expense Tracker & Roommate Debt Obligation Ledger</p>
          </div>
          
          <div style={{ border: '1px solid #cbd5e1', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '12px', color: '#312e81', borderBottom: '1px solid #cbd5e1', paddingBottom: '5px', margin: '0 0 10px 0', textTransform: 'uppercase' }}>PROJECT OUTLINE SUMMARY</h3>
            <div style={{ fontSize: '11px', lineHeight: '1.8' }}>
              <div><b>System Architecture:</b> Single-Page Application (SPA) / Offline-First Serverless PWA</div>
              <div><b>Primary Stack:</b> React.js (v18.2), Tailwind CSS, Lucide Icons, Vite Builder</div>
              <div><b>Database Model:</b> HTML5 LocalStorage Client-Side Namespaced Isolation</div>
              <div><b>Report Formats:</b> Microsoft Excel (.xlsx), UTF-8 BOM CSV, Vector PDF</div>
              <div><b>Lead Developer:</b> Reazul Karim</div>
              <div><b>Submission Date:</b> {todayStr}</div>
            </div>
          </div>

          <h2 style={{ fontSize: '14px', color: '#1e3a8a', borderBottom: '1px solid #3b82f6', paddingBottom: '3px', margin: '20px 0 10px 0' }}>1. Technology Stack & Architectural Specs</h2>
          <p style={{ fontSize: '11.5px', margin: '0 0 10px 0', textAlign: 'justify' }}>WalletLedger Hub is designed as a serverless, client-side financial registry app that operates entirely on the user's device. By removing external database connections, the app achieves absolute privacy and runs at high speed even in offline environments.</p>
          
          <h3 style={{ fontSize: '12px', color: '#4338ca', margin: '10px 0 5px 0' }}>1.1 Core Frontend Stack</h3>
          <ul style={{ fontSize: '11.5px', margin: '0 0 10px 20px', padding: '0' }}>
            <li style={{ marginBottom: '3px' }}><b>React.js (v18.2):</b> Controls state variables, dynamic UI rendering, and user workflows.</li>
            <li style={{ marginBottom: '3px' }}><b>Tailwind CSS:</b> Governs the responsive grid layouts, color palettes, and interactive styling.</li>
            <li style={{ marginBottom: '3px' }}><b>Vite Bundler:</b> Fast hot-module replacement compiler for static assets.</li>
            <li style={{ marginBottom: '3px' }}><b>Lucide React:</b> Provides consistent, lightweight vector iconography.</li>
          </ul>
        </div>

        {/* PDF Page 2 */}
        <div id="p2" className="pdf-page-render" style={{ width: '210mm', height: '297mm', padding: '20mm', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Segoe UI, SolaimanLipi, Arial' }}>
          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '0 0 5px 0' }}>1.2 Local Database Namespacing & Isolation</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>To support multiple profiles on the same device without data leakage, the database maps structures to browser localStorage keys prefixed by each user's unique 11-digit mobile number:</p>
          <div style={{ fontFamily: 'monospace', backgroundColor: '#f1f5f9', padding: '8px', fontSize: '9.5px', borderLeft: '3px solid #64748b', margin: '0 0 12px 0' }}>
            // User-Specific Isolated Namespaces<br/>
            localStorage.setItem('expense_hub_[mobile]_expenses', ...);<br/>
            localStorage.setItem('expense_hub_[mobile]_loans', ...);<br/>
            localStorage.setItem('expense_hub_[mobile]_incomes', ...);
          </div>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>1.3 Multi-Installment Debt Netting & Alert Mathematics</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>Loans support partial payments recorded in a nested payments array. The system automatically aggregates net obligations per person (Lent vs Borrowed) and lists summaries in real-time. Marquee warning alerts are calculated using date difference arithmetic:</p>
          <div style={{ fontFamily: 'monospace', backgroundColor: '#f1f5f9', padding: '8px', fontSize: '9.5px', borderLeft: '3px solid #64748b', margin: '0 0 12px 0' }}>
            Difference Days = CEIL((Expected Date - System Date) / Milliseconds Per Day)
          </div>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>1.4 Web Deployment Pipeline & Hosting</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>The application employs an automated build and release pipeline to compile resources and publish them to a production domain:</p>
          <ul style={{ fontSize: '11.5px', margin: '0 0 10px 20px', padding: '0' }}>
            <li style={{ marginBottom: '3px' }}><b>Production Compilation:</b> Compiles JSX templates, CSS variables, and dependencies into a minified folder using Vite: <code>npm run build</code>.</li>
            <li style={{ marginBottom: '3px' }}><b>Deployment Execution:</b> Production assets in the <code>dist/</code> folder are transferred to GitHub's deployment branch using gh-pages: <code>npm run deploy</code>.</li>
            <li style={{ marginBottom: '3px' }}><b>Web Hosting Platform:</b> GitHub Pages serves static web files directly from the branch, allowing public access at the project domain.</li>
          </ul>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>1.5 Mobile Native Packaging (APK)</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>The application is designed as an installable Progressive Web App (PWA). It is fully compatible with native wrapping protocols (such as Google's Bubblewrap or Capacitor). Developers can bundle the production <code>dist/</code> assets into a standard Android package (APK) using cloud wrappers (e.g. PWABuilder), enabling an offline launch icon and native-like standalone window operations on Android devices.</p>
        </div>

        {/* PDF Page 3 */}
        <div id="p3" className="pdf-page-render" style={{ width: '210mm', height: '297mm', padding: '20mm', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Segoe UI, SolaimanLipi, Arial' }}>
          <h2 style={{ fontSize: '14px', color: '#1e3a8a', borderBottom: '1px solid #3b82f6', paddingBottom: '3px', margin: '0 0 10px 0' }}>2. Operational User Manual</h2>
          
          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>2.1 Setup and Registration</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>Access the web application at <a href="https://Reazul94.github.io/expense-loan-ledger/" style={{ color: '#2563eb', textDecoration: 'underline', fontWeight: 'bold' }}>expense-loan-ledger</a>. Sign up by inputting your Name, Email, Mobile number, and password. This registration processes entirely offline. For temporary usage, select the Guest Mode button to bypass budgeting but retain full access to Quranic tools.</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>2.2 Expense Caching and Savings Tracker</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>Set your monthly income on the dashboard. Add expenses using the "Add Expense" form, selecting categories. The app displays savings rates, progress bars, and flags warnings if your spending rate goes above recommended limits.</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>2.3 Multi-Installment Repayments & Obligation Summaries</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>Log loan balances in the Loan tab. If you make or collect payments, tap the "Eye" detail icon to log partial payment installments. Specify dates, amounts, and payment methods (Cash, Banks, or MFS). When fully paid, the loan settles automatically.</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>2.4 Offline Quran & Reflections</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>Navigate to the Quran tab to browse all 114 Surahs offline. Select reciters, toggle English or Bengali text, and play recitations. Read daily Quran verses, Hadiths, and Duas displayed on the main dashboard.</p>

          <div style={{ backgroundColor: '#fff1f2', border: '1px solid #fda4af', borderLeft: '4px solid #f43f5e', padding: '8px', borderRadius: '4px', marginTop: '12px' }}>
            <p style={{ color: '#9f1239', margin: '0', fontWeight: 'bold', fontSize: '11.5px' }}>⚠️ CRITICAL STORAGE POLICY & WARNING</p>
            <p style={{ color: '#9f1239', margin: '3px 0 0 0', fontSize: '11px' }}>Clearing cookies or browser history permanently deletes localStorage data. Export a backup regularly via settings to avoid data loss!</p>
          </div>
        </div>

        {/* PDF Page 4 */}
        <div id="p4" className="pdf-page-render" style={{ width: '210mm', height: '297mm', padding: '20mm', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Segoe UI, SolaimanLipi, Arial' }}>
          <h2 style={{ fontSize: '14px', color: '#1e3a8a', borderBottom: '1px solid #3b82f6', paddingBottom: '3px', margin: '0 0 10px 0' }}>৩. কারিগরি রূপরেখা ও প্রযুক্তিগত কাঠামো (Bengali Version)</h2>
          <p style={{ fontSize: '11.5px', margin: '0 0 10px 0', textAlign: 'justify' }}>WalletLedger Hub একটি সম্পূর্ণ সার্ভারহীন, অফলাইন আর্থিক হিসাবরক্ষণ অ্যাপ্লিকেশন হিসেবে ডিজাইন করা হয়েছে। এটি বাহ্যিক কোনো অনলাইন ডাটাবেজ ব্যবহার না করে ব্যবহারকারীর ব্রাউজারে সম্পূর্ণ লোকাল ডাটা প্রক্রিয়াজাত করে।</p>
          
          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৩.১ মূল প্রযুক্তিগত কাঠামো</h3>
          <ul style={{ fontSize: '11.5px', margin: '0 0 10px 20px', padding: '0' }}>
            <li style={{ marginBottom: '3px' }}><b>React.js (v18.2):</b> স্টেট কন্ট্রোল, ডাইনামিক রেন্ডারিং এবং সামগ্রিক ইউজার ফ্লো নিয়ন্ত্রণ করে।</li>
            <li style={{ marginBottom: '3px' }}><b>Tailwind CSS:</b> রেসপনসিভ গ্রিড, থিম পরিবর্তন ও গ্লাস মরফিক ইন্টারফেস রেন্ডার করতে ব্যবহৃত হয়।</li>
            <li style={{ marginBottom: '3px' }}><b>HTML5 LocalStorage:</b> সম্পূর্ণ অফলাইনে ইউজার প্রোফাইল ও আর্থিক লেনদেন ক্যাশে জমা রাখে।</li>
          </ul>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৩.২ লোকাল ডাটাবেজ নিরাপত্তা ও প্রোফাইল বিভাজন</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>একই ডিভাইসে একাধিক ব্যবহারকারীর ডাটার গোপনীয়তা বজায় রাখতে প্রতিটি ইউজারের ১১ ডিজিটের মোবাইল নম্বর প্রিফিক্স ব্যবহার করে আলাদা লোকাল স্টোরেজ কী (Key) তৈরি করা হয়। ফলে এক ব্যবহারকারীর ডাটা অন্য কেউ দেখতে পারে না।</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৩.৩ ঋণ পরিশোধের হিসাব ও সতর্কতা নোটিশ</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>ঋণ পরিশোধের সম্ভাব্য তারিখ এবং বর্তমান তারিখের ব্যবধান বের করে আসন্ন ৪ দিনের মধ্যে কোনো ঋণ বা ধার থাকলে হোম পেজের স্ক্রলিং সতর্ক বার্তায় সেটি স্বয়ংক্রিয়ভাবে প্রদর্শন করা হয়।</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৩.৪ প্রজেক্ট ডিপ্লয়মেন্ট পদ্ধতি ও হোস্টিং ব্যবস্থাপনা</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>ডেভেলপার লোকাল কোড এবং প্রজেক্ট ফাইলসমূহকে Vite বিল্ড কনফিগারেশনের সাহায্যে <code>npm run build</code> করে <code>dist/</code> ফোল্ডারে কম্পাইল করেন এবং <code>npm run deploy</code> কমান্ড চালিয়ে গিটহাবের <code>gh-pages</code> ব্রাঞ্চে আপলোড করে হোস্ট করেন।</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৩.৫ মোবাইল অ্যাপ রূপান্তর (APK)</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>অ্যাপ্লিকেশনটি একটি ইনস্টলযোগ্য প্রগ্রেসিভ ওয়েব অ্যাপ (PWA)। গুগলের বাবলর্যাপ প্রোটোকল অথবা PWABuilder ব্যবহার করে প্রজেক্টের প্রোডাকশন কোড ফোল্ডারটিকে (<code>dist/</code>) সহজেই একটি নেটিভ অ্যান্ড্রয়েড প্যাকেজ (APK) ফাইলে রূপান্তর করা সম্ভব। এর ফলে মোবাইলে একটি স্বতন্ত্র লঞ্চার আইকন এবং সম্পূর্ণ অফলাইন ব্যবহারের সুবিধা পাওয়া যায়।</p>
        </div>

        {/* PDF Page 5 */}
        <div id="p5" className="pdf-page-render" style={{ width: '210mm', height: '297mm', padding: '20mm', boxSizing: 'border-box', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Segoe UI, SolaimanLipi, Arial' }}>
          <h2 style={{ fontSize: '14px', color: '#1e3a8a', borderBottom: '1px solid #3b82f6', paddingBottom: '3px', margin: '0 0 10px 0' }}>৪. ধাপে ধাপে ব্যবহারকারী নির্দেশিকা</h2>
          
          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৪.১ রেজিস্ট্রেশন ও প্রোফাইল নির্বাচন</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>প্রথমে আপনার ব্রাউজারে <a href="https://Reazul94.github.io/expense-loan-ledger/" style={{ color: '#2563eb', textDecoration: 'underline', fontWeight: 'bold' }}>expense-loan-ledger</a> লিঙ্কটি চালু করুন। আপনার নাম, মোবাইল নম্বর এবং পাসওয়ার্ড প্রদান করে রেজিস্টার করুন। এটি সম্পূর্ণ অফলাইনে ঘটে। একাধিক প্রোফাইল সচল থাকলে লগআউট করে "Switch User" বাটন ব্যবহার করে প্রোফাইল পরিবর্তন করতে পারবেন।</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৪.২ দৈনিক খরচের হিসাব ও সঞ্চয় পর্যবেক্ষণ</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>মাসের শুরুতে আয়ের টার্গেট সেট করুন। এরপর দৈনিক খরচসমূহ ক্যাটাগরি ও বিবরণ দিয়ে যোগ করুন। প্রগ্রেস বার দেখে লক্ষ্য করুন খরচের হার নিয়ন্ত্রণ সীমার মধ্যে রয়েছে কি না।</p>

          <h3 style={{ fontSize: '12.5px', color: '#4338ca', margin: '10px 0 5px 0' }}>৪.৩ কিস্তিতে ঋণ পরিশোধ ও ব্যক্তিভিত্তিক হিসাব</h3>
          <p style={{ fontSize: '11.5px', margin: '0 0 8px 0', textAlign: 'justify' }}>লেনদেন যোগ করতে নতুন ব্যক্তি বা পূর্বে এন্ট্রি করা নাম সিলেক্ট করুন। আংশিক পরিশোধের ক্ষেত্রে "আই (Eye)" আইকনে ক্লিক করে কিস্তির তথ্য যোগ করুন। সব কিস্তি পরিশোধ হলে ঋণটি অটো "Settled" দেখাবে।</p>

          <div style={{ backgroundColor: '#fff1f2', border: '1px solid #fda4af', borderLeft: '4px solid #f43f5e', padding: '8px', borderRadius: '4px', marginTop: '15px' }}>
            <p style={{ color: '#9f1239', margin: '0', fontWeight: 'bold', fontSize: '11.5px' }}>⚠️ ডাটা হারানোর প্রতিরোধে বিশেষ সতর্কতা</p>
            <p style={{ color: '#9f1239', margin: '3px 0 0 0', fontSize: '11px' }}>ব্রাউজারের কুকিজ ও ক্যাশ ফাইল মুছে ফেললে localStorage ডাটা ডিফল্টভাবে চিরতরে ডিলিট হয়ে যাবে। ডাটা সুরক্ষিত রাখতে নিয়মিত Settings থেকে JSON ব্যাকআপ এক্সপোর্ট করে রাখুন।</p>
          </div>
          
          <div style={{ position: 'absolute', bottom: '20mm', left: '20mm', right: '20mm', textAlign: 'center', fontSize: '9px', color: '#94a3b8', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
            WalletLedger Hub  •  Project Documentation & Manual  •  Reazul Karim © {new Date().getFullYear()}
          </div>
        </div>
      </div>

      {/* Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between cursor-pointer border-0 bg-transparent group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/15 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider">{tr.title}</h4>
            <p className="text-[10px] text-slate-500">{tr.subtitle}</p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="space-y-4 animate-fadeIn pt-2 border-t border-slate-800/40">
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {lang === 'en'
              ? 'This panel downloads the complete project documentation, technology stack specifications, local storage schema parameters, and operational user guidelines for submission purposes.'
              : 'এই প্যানেল থেকে আপনার প্রজেক্ট সাবমিটের জন্য প্রয়োজনীয় প্রযুক্তিগত স্পেসিফিকেশন, ডেটাবেস স্কিমা ডিজাইন এবং ধাপে ধাপে ব্যবহারকারী নির্দেশিকা ডাউনলোড করুন।'}
          </p>

          {/* Export buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* PDF Download */}
            <button
              type="button"
              disabled={exported === 'pdf-loading'}
              onClick={handleExportPDF}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-xs hover:bg-indigo-600/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-wait"
            >
              {exported === 'pdf-loading' ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 text-indigo-400 animate-spin" />
                  {tr.loading}
                </>
              ) : exported === 'pdf' ? (
                <>
                  <CheckCircle2 className="w-4.5 h-4.5 text-indigo-400" />
                  {tr.success}
                </>
              ) : (
                <>
                  <FileText className="w-4.5 h-4.5 text-indigo-400" />
                  {tr.pdf}
                </>
              )}
            </button>

            {/* DOC Download */}
            <button
              type="button"
              onClick={handleExportDOC}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs hover:bg-emerald-600/30 transition-all cursor-pointer"
            >
              {exported === 'doc' ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" /> : <FileCode className="w-4.5 h-4.5 text-emerald-400" />}
              {exported === 'doc' ? tr.success : tr.doc}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
