import React, { useState, useEffect } from 'react';
import { BookOpen, Search, ArrowLeft, Loader2, ChevronDown, ChevronRight, Hash, Bookmark } from 'lucide-react';

const SIHAH_SITTAH = [
  { id: 'bukhari', nameEn: 'Sahih al-Bukhari', nameBn: 'সহীহ বুখারী' },
  { id: 'muslim', nameEn: 'Sahih Muslim', nameBn: 'সহীহ মুসলিম' },
  { id: 'abudawud', nameEn: 'Sunan Abu Dawud', nameBn: 'সুনান আবু দাউদ' },
  { id: 'tirmidhi', nameEn: 'Jami at-Tirmidhi', nameBn: 'জামে আত-তিরমিযী' },
  { id: 'nasai', nameEn: 'Sunan an-Nasai', nameBn: 'সুনান আন-নাসায়ী' },
  { id: 'ibnmajah', nameEn: 'Sunan Ibn Majah', nameBn: 'সুনান ইবনে মাজাহ' }
];

export default function HadithReader({ lang, onBack }) {
  const [selectedBook, setSelectedBook] = useState(SIHAH_SITTAH[0]);
  const [sections, setSections] = useState([]); // Chapters/Sections of the book
  const [activeSection, setActiveSection] = useState(null);
  
  const [hadiths, setHadiths] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [error, setError] = useState('');

  // Fetch sections/chapters metadata for the selected book
  useEffect(() => {
    let isMounted = true;
    const fetchMetadata = async () => {
      setLoadingSections(true);
      setError('');
      try {
        // Fetch the English edition to extract metadata (sections/chapters mapping)
        const res = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-${selectedBook.id}.json`);
        if (!res.ok) throw new Error('Failed to load metadata');
        const data = await res.json();
        
        if (isMounted) {
          // The API has metadata.sections { "1": "Revelation", ... }
          if (data.metadata && data.metadata.sections) {
            const sectionArray = Object.keys(data.metadata.sections).map(key => ({
              id: key,
              title: data.metadata.sections[key] || `Section ${key}`
            })).filter(s => s.title !== "");
            setSections(sectionArray);
            if (sectionArray.length > 0) {
              setActiveSection(sectionArray[0].id);
            }
          }
        }
      } catch (err) {
        if (isMounted) setError(lang === 'en' ? 'Error loading chapters.' : 'অধ্যায় লোড করতে ত্রুটি হয়েছে।');
      } finally {
        if (isMounted) setLoadingSections(false);
      }
    };
    fetchMetadata();
    return () => { isMounted = false; };
  }, [selectedBook, lang]);

  // Fetch the actual hadiths for the selected section in Arabic, Bengali, and English
  useEffect(() => {
    let isMounted = true;
    if (!activeSection) return;

    const fetchSectionHadiths = async () => {
      setLoading(true);
      setHadiths([]);
      setError('');
      try {
        const [resAr, resBn, resEn] = await Promise.all([
          fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${selectedBook.id}/sections/${activeSection}.json`).catch(() => null),
          fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ben-${selectedBook.id}/sections/${activeSection}.json`).catch(() => null),
          fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-${selectedBook.id}/sections/${activeSection}.json`).catch(() => null)
        ]);

        const dataAr = resAr && resAr.ok ? await resAr.json() : null;
        const dataBn = resBn && resBn.ok ? await resBn.json() : null;
        const dataEn = resEn && resEn.ok ? await resEn.json() : null;

        if (isMounted) {
          if (!dataEn || !dataEn.hadiths) {
             throw new Error('Data not available');
          }
          
          // Map them together by hadithnumber
          const merged = dataEn.hadiths.map(hEn => {
            const hAr = dataAr?.hadiths?.find(h => h.hadithnumber === hEn.hadithnumber);
            const hBn = dataBn?.hadiths?.find(h => h.hadithnumber === hEn.hadithnumber);
            return {
              hadithnumber: hEn.hadithnumber,
              arabicnumber: hEn.arabicnumber,
              textEn: hEn.text,
              textAr: hAr ? hAr.text : '',
              textBn: hBn ? hBn.text : ''
            };
          });

          setHadiths(merged);
        }
      } catch (err) {
        if (isMounted) setError(lang === 'en' ? 'Error loading hadiths.' : 'হাদিস লোড করতে ত্রুটি হয়েছে।');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSectionHadiths();
    return () => { isMounted = false; };
  }, [selectedBook, activeSection, lang]);

  return (
    <div className="flex flex-col h-full min-h-[85vh] animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 sticky top-0 bg-slate-950/80 backdrop-blur-md py-4 z-10 border-b border-slate-800/80">
        <button
          onClick={onBack}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-emerald-200 via-slate-100 to-emerald-300 bg-clip-text text-transparent flex items-center gap-2 uppercase tracking-wide">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            {lang === 'en' ? 'Hadith Explorer' : 'হাদিস এক্সপ্লোরার'}
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            {lang === 'en' ? 'Sihah Sittah (The Reliable Six)' : 'সিহাহ সিত্তাহ (৬টি নির্ভরযোগ্য কিতাব)'}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 relative">
        {/* Sidebar - Book & Section Selection */}
        <div className="w-full lg:w-72 shrink-0 space-y-4 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-8rem)] flex flex-col">
          {/* Book Dropdown */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider pl-1">
              {lang === 'en' ? 'Select Collection' : 'হাদিস গ্রন্থ নির্বাচন করুন'}
            </label>
            <div className="relative">
              <select
                value={selectedBook.id}
                onChange={(e) => setSelectedBook(SIHAH_SITTAH.find(b => b.id === e.target.value))}
                className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm font-bold text-slate-200 outline-none focus:border-emerald-500/50 transition-colors cursor-pointer shadow-inner"
              >
                {SIHAH_SITTAH.map(book => (
                  <option key={book.id} value={book.id}>
                    {lang === 'en' ? book.nameEn : book.nameBn}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Sections List */}
          <div className="flex-1 bg-slate-900/50 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col min-h-[300px]">
            <div className="p-3 border-b border-slate-800/80 bg-slate-900 font-bold text-[11px] uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>{lang === 'en' ? 'Chapters' : 'অধ্যায়সমূহ'}</span>
              <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded-full text-[9px]">{sections.length}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {loadingSections ? (
                <div className="p-8 flex justify-center text-emerald-500">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : (
                sections.map(section => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all border-0 cursor-pointer flex items-center gap-2 group ${
                      activeSection === section.id 
                        ? 'bg-emerald-600/20 text-emerald-300 font-bold border border-emerald-500/30' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 font-medium'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-[10px] ${activeSection === section.id ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500 group-hover:bg-slate-700'}`}>
                      {section.id}
                    </span>
                    <span className="truncate leading-relaxed">{section.title}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Hadiths Content Area */}
        <div className="flex-1 bg-slate-900/30 border border-slate-800/80 rounded-3xl p-4 sm:p-6 overflow-hidden flex flex-col relative min-h-[500px]">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-emerald-500 space-y-4">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-xs font-bold uppercase tracking-wider animate-pulse">
                {lang === 'en' ? 'Loading Hadiths...' : 'হাদিস লোড হচ্ছে...'}
              </p>
            </div>
          ) : error ? (
            <div className="flex-1 flex items-center justify-center text-rose-400 text-sm font-bold p-8 text-center border-2 border-dashed border-rose-500/20 rounded-2xl">
              {error}
            </div>
          ) : (
            <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
              <div className="sticky top-0 bg-slate-950/90 backdrop-blur-md pb-4 z-10">
                <h3 className="text-lg font-black text-slate-100 flex items-center gap-2 border-b border-slate-800/80 pb-4">
                  <Bookmark className="w-5 h-5 text-emerald-400" />
                  {sections.find(s => s.id === activeSection)?.title || (lang === 'en' ? 'Chapter' : 'অধ্যায়')}
                </h3>
              </div>

              {hadiths.map((hadith, index) => (
                <div key={index} className="p-5 sm:p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg hover:border-emerald-500/30 transition-colors space-y-5">
                  
                  {/* Hadith Number Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/50">
                    <span className="px-3 py-1 bg-emerald-600/10 text-emerald-400 text-[10px] font-black uppercase tracking-wider rounded-lg border border-emerald-500/10">
                      {lang === 'en' ? 'Hadith' : 'হাদিস'} {hadith.hadithnumber}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      Arabic No. {hadith.arabicnumber}
                    </span>
                  </div>

                  {/* Arabic Text */}
                  {hadith.textAr && (
                    <div className="text-right">
                      <p className="text-xl sm:text-2xl leading-[2.5] font-arabic text-slate-100 selection:bg-emerald-500/30 font-medium" dir="rtl">
                        {hadith.textAr}
                      </p>
                    </div>
                  )}

                  {/* Divider */}
                  {(hadith.textAr && (hadith.textBn || hadith.textEn)) && (
                    <div className="w-full flex justify-center py-2">
                      <div className="w-12 h-px bg-slate-800/80" />
                    </div>
                  )}

                  {/* Bengali Text */}
                  {hadith.textBn && (
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold uppercase text-emerald-400 tracking-wider">Bengali</span>
                      <p className="text-sm sm:text-base leading-relaxed text-slate-300 font-medium">
                        {hadith.textBn}
                      </p>
                    </div>
                  )}

                  {/* English Text */}
                  {hadith.textEn && (
                    <div className="space-y-1 pt-2">
                      <span className="text-[9px] font-extrabold uppercase text-emerald-400 tracking-wider">English</span>
                      <p className="text-[13px] sm:text-sm leading-relaxed text-slate-400 font-medium">
                        {hadith.textEn}
                      </p>
                    </div>
                  )}

                </div>
              ))}
              
              {hadiths.length === 0 && !loading && !error && (
                <div className="text-center py-12 text-slate-500 text-sm">
                  {lang === 'en' ? 'No hadiths found in this chapter.' : 'এই অধ্যায়ে কোনো হাদিস পাওয়া যায়নি।'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
