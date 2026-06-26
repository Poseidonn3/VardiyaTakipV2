import React, { useState } from 'react';
import { ShiftType, ThemeType } from '../types';
import { getShiftForDate, SHIFT_DETAILS, getLocalDateString, TURKISH_WEEKDAYS_FULL, TURKISH_MONTHS, getShiftThemeClasses } from '../utils';
import { Calendar, Search, Sun, Moon, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CalculatorPanelProps {
  theme: ThemeType;
}

export default function CalculatorPanel({ theme }: CalculatorPanelProps) {
  const today = new Date();
  const [targetDateStr, setTargetDateStr] = useState(getLocalDateString(today));
  
  const targetDate = new Date(targetDateStr);
  const scheduledShift = getShiftForDate(targetDate);
  const shiftClasses = getShiftThemeClasses(scheduledShift.type, theme);

  const formatTargetDate = () => {
    const d = new Date(targetDateStr);
    if (isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = TURKISH_MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const weekday = TURKISH_WEEKDAYS_FULL[(d.getDay() + 6) % 7];
    return `${day} ${month} ${year}, ${weekday}`;
  };

  const setPresetDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    setTargetDateStr(getLocalDateString(d));
  };

  // Theme configuration
  const containerClass = theme === 'dark'
    ? 'bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-full gap-6 text-slate-100'
    : 'bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col h-full gap-6 text-slate-800';

  const titleColor = theme === 'light' ? 'text-slate-800' : 'text-white';
  const labelColor = theme === 'light' ? 'text-slate-500' : 'text-indigo-200';

  const inputClass = theme === 'dark'
    ? 'w-full bg-slate-950 border border-slate-800 text-slate-100 pl-11 pr-4 py-3 text-sm font-semibold rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500'
    : 'w-full bg-slate-50 border border-slate-200 text-slate-700 pl-11 pr-4 py-3 text-sm font-semibold rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all';

  const presetBtnClass = theme === 'dark'
    ? 'text-xs font-bold px-3 py-2 bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition-all cursor-pointer'
    : 'text-xs font-bold px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-100 text-slate-600 rounded-xl transition-all cursor-pointer';

  const iconWrapperClass = theme === 'dark'
    ? 'p-2 rounded-xl bg-slate-950/80 border border-slate-800'
    : 'p-2 rounded-xl bg-white/85 border border-indigo-100 shadow-2xs';

  const cardTitleColor = theme === 'light' ? 'text-slate-800' : 'text-white';
  const cardLabelColor = theme === 'light' ? 'text-slate-500' : 'text-indigo-200/85';
  const cardDescColor = theme === 'light' ? 'text-slate-500' : 'text-indigo-100/70';

  return (
    <div className={`${containerClass} theme-transition`} id="calculator-panel">
      <div>
        <h3 className={`font-extrabold flex items-center gap-2 text-base md:text-lg ${titleColor}`}>
          <Calendar className="w-5 h-5 text-indigo-500" />
          Nöbet Sorgulama & Planlama
        </h3>
        <p className="text-xs font-medium text-slate-400 mt-0.5">
          Gelecek veya geçmişteki herhangi bir tarihte hangi nöbette olduğunuzu sorgulayın.
        </p>
      </div>

      {/* Target Date Picker */}
      <div className="flex flex-col gap-2">
        <label className={`text-xs font-bold uppercase tracking-wider ${labelColor}`}>Tarih Seçin</label>
        <div className="relative">
          <input
            type="date"
            value={targetDateStr}
            onChange={(e) => setTargetDateStr(e.target.value)}
            className={`${inputClass} cursor-pointer`}
            id="calculator-date-picker"
          />
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2" id="calculator-presets">
        <button
          onClick={() => setPresetDate(7)}
          className={presetBtnClass}
        >
          +1 Hafta Sonra
        </button>
        <button
          onClick={() => setPresetDate(15)}
          className={presetBtnClass}
        >
          +15 Gün Sonra
        </button>
        <button
          onClick={() => setPresetDate(30)}
          className={presetBtnClass}
        >
          +1 Ay Sonra
        </button>
        <button
          onClick={() => setPresetDate(90)}
          className={presetBtnClass}
        >
          +3 Ay Sonra
        </button>
      </div>

      {/* Calculation Result */}
      <AnimatePresence mode="wait">
        <motion.div
          key={targetDateStr}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`flex-1 rounded-xl p-5 border flex flex-col justify-between min-h-[160px] ${shiftClasses.bg} ${shiftClasses.border}`}
          id="calculator-result-card"
        >
          <div className="flex items-start justify-between w-full">
            <div>
              <span className={`text-[10px] font-bold tracking-wider uppercase opacity-75 ${cardLabelColor}`}>Planlanan Durum</span>
              <h4 className={`font-bold ${cardTitleColor} text-base mt-0.5`}>{formatTargetDate()}</h4>
            </div>
            
            <div className={iconWrapperClass}>
              {scheduledShift.type === 'gunduz' && <Sun className="w-5 h-5 text-amber-500" />}
              {scheduledShift.type === 'gece' && <Moon className="w-5 h-5 text-indigo-400" />}
              {scheduledShift.type === 'izin' && <Coffee className="w-5 h-5 text-emerald-400" />}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className={`text-xl md:text-2xl font-black tracking-tight ${shiftClasses.text}`}>
                {SHIFT_DETAILS[scheduledShift.type].label}
              </span>
              <span className="text-[10px] font-bold text-slate-400">({scheduledShift.label})</span>
            </div>
            <p className={`text-xs ${cardDescColor} font-medium leading-relaxed mt-1`}>
              {scheduledShift.type === 'gunduz' && 'Gündüz vardiyası standart 07:30 - 19:30 saatleri arasındadır.'}
              {scheduledShift.type === 'gece' && 'Gece vardiyası standart 19:30 - 07:30 saatleri arasındadır.'}
              {scheduledShift.type === 'izin' && 'Yasal dinlenme izninizdir. Ailenize ve kendinize vakit ayırın.'}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
