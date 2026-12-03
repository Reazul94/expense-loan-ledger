import React, { useState, useEffect } from 'react';
import { Calendar, Clock as ClockIcon } from 'lucide-react';

export default function ClockWidget({ lang }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  // Time calculations for hands
  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours();
  
  const secondDegrees = (seconds / 60) * 360;
  const minuteDegrees = ((minutes + seconds / 60) / 60) * 360;
  const hourDegrees = ((hours % 12 + minutes / 60) / 12) * 360;

  // Digital time formatting
  const digitalTime = time.toLocaleTimeString(lang === 'en' ? 'en-US' : 'bn-BD', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const fullDate = time.toLocaleDateString(lang === 'en' ? 'en-US' : 'bn-BD', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-6 border border-indigo-500/20 bg-slate-900/60 backdrop-blur-xl relative overflow-hidden group">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 opacity-50 pointer-events-none" />
      <div className="absolute -left-10 top-0 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/20 transition-all duration-700 pointer-events-none" />

      {/* Analog Clock Canvas */}
      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border-4 border-slate-800 bg-slate-950/80 shadow-inner drop-shadow-[0_0_15px_rgba(79,70,229,0.2)]" />
        
        {/* Center dot */}
        <div className="absolute w-2 h-2 rounded-full bg-indigo-400 z-20 shadow-[0_0_5px_rgba(129,140,248,0.8)]" />

        {/* Hour Hand */}
        <div 
          className="absolute w-1 h-8 bg-slate-200 rounded-full origin-bottom bottom-1/2 left-[calc(50%-2px)] z-10 transition-transform duration-200 ease-out"
          style={{ transform: `rotate(${hourDegrees}deg)` }}
        />
        
        {/* Minute Hand */}
        <div 
          className="absolute w-0.5 h-10 bg-indigo-300 rounded-full origin-bottom bottom-1/2 left-[calc(50%-1px)] z-10 transition-transform duration-200 ease-out"
          style={{ transform: `rotate(${minuteDegrees}deg)` }}
        />
        
        {/* Second Hand */}
        <div 
          className="absolute w-px h-11 bg-rose-400 origin-bottom bottom-1/2 left-[calc(50%-0.5px)] z-10 transition-transform duration-200 ease-out shadow-[0_0_8px_rgba(251,113,133,0.5)]"
          style={{ transform: `rotate(${secondDegrees}deg)` }}
        />
        
        {/* Markings (12, 3, 6, 9) */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0.5 h-1.5 bg-slate-500" />
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0.5 h-1.5 bg-slate-500" />
        <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-0.5 bg-slate-500" />
        <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-0.5 bg-slate-500" />
      </div>

      {/* Digital Info */}
      <div className="flex-1 flex flex-col justify-center text-center md:text-left z-10">
        <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-br from-indigo-100 via-slate-100 to-indigo-300 bg-clip-text text-transparent tracking-widest font-mono">
          {digitalTime}
        </h2>
        <div className="flex items-center justify-center md:justify-start gap-2 mt-2 text-indigo-300/80 font-semibold text-xs uppercase tracking-widest">
          <Calendar className="w-3.5 h-3.5" />
          <span>{fullDate}</span>
        </div>
      </div>
    </div>
  );
}
