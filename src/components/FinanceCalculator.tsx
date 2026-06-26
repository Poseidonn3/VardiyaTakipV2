import React, { useState, useEffect } from 'react';
import { ShiftLog, ThemeType } from '../types';
import { getShiftDisplayInfo, getDaysInMonth } from '../utils';
import { Calculator, Coins, TrendingUp, ShieldCheck, Hourglass, Landmark } from 'lucide-react';
import { motion } from 'motion/react';

interface FinanceCalculatorProps {
  year: number;
  month: number;
  shiftLogs: Record<string, ShiftLog>;
  theme: ThemeType;
}

export default function FinanceCalculator({ year, month, shiftLogs, theme }: FinanceCalculatorProps) {
  // Configurable rates saved in localStorage
  const [hourlyRate, setHourlyRate] = useState<number>(() => {
    const saved = localStorage.getItem('guard-hourly-rate');
    return saved ? Number(saved) : 120; // Default 120 TL/hour
  });

  const [overtimeMultiplier, setOvertimeMultiplier] = useState<number>(() => {
    const saved = localStorage.getItem('guard-ot-multiplier');
    return saved ? Number(saved) : 1.5; // Default 1.5x for extra shifts
  });

  const [nightPremium, setNightPremium] = useState<number>(() => {
    const saved = localStorage.getItem('guard-night-premium');
    return saved ? Number(saved) : 10; // Default 10% extra for night hours
  });

  useEffect(() => {
    localStorage.setItem('guard-hourly-rate', String(hourlyRate));
    localStorage.setItem('guard-ot-multiplier', String(overtimeMultiplier));
    localStorage.setItem('guard-night-premium', String(nightPremium));
  }, [hourlyRate, overtimeMultiplier, nightPremium]);

  // Calculate statistics for the selected month
  const days = getDaysInMonth(year, month);
  
  let regularHours = 0;
  let regularPay = 0;
  let overtimeHours = 0;
  let overtimePay = 0;
  let nightHoursCount = 0;
  let nightPayPremiumTotal = 0;

  days.forEach(day => {
    const dateStr = day.toISOString().split('T')[0];
    const log = shiftLogs[dateStr];
    const shiftInfo = getShiftDisplayInfo(day, log?.overrideShift || null);
    
    // Check if it's an extra shift (ek_gunduz or ek_gece) or regular
    const isExtra = shiftInfo.type === 'ek_gunduz' || shiftInfo.type === 'ek_gece';
    const isRegular = shiftInfo.type === 'gunduz' || shiftInfo.type === 'gece';
    const isNight = shiftInfo.type === 'gece' || shiftInfo.type === 'ek_gece';

    if (isRegular) {
      regularHours += 12;
      let shiftBasePay = 12 * hourlyRate;
      
      if (isNight) {
        nightHoursCount += 12;
        // Apply night premium
        const premium = (12 * hourlyRate) * (nightPremium / 100);
        nightPayPremiumTotal += premium;
        shiftBasePay += premium;
      }
      regularPay += shiftBasePay;
    } else if (isExtra) {
      overtimeHours += 12;
      let shiftOTPay = 12 * hourlyRate * overtimeMultiplier;
      
      if (isNight) {
        nightHoursCount += 12;
        // Apply night premium on top
        const premium = (12 * hourlyRate) * (nightPremium / 100);
        nightPayPremiumTotal += premium;
        shiftOTPay += premium;
      }
      overtimePay += shiftOTPay;
    }
  });

  const totalEarnings = regularPay + overtimePay;
  const totalHours = regularHours + overtimeHours;

  const containerClass = theme === 'light'
    ? 'bg-white border border-slate-100 rounded-2xl p-6 shadow-xs text-slate-800'
    : 'bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100';

  const titleColorClass = theme === 'light' ? 'text-slate-800' : 'text-slate-100';
  const labelColorClass = theme === 'light' ? 'text-slate-500' : 'text-slate-400';
  const valColorClass = theme === 'light' ? 'text-slate-800' : 'text-white';
  const dividerClass = theme === 'light' ? 'border-slate-100' : 'border-slate-800';
  const inputBgClass = theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-100';

  return (
    <div className={`${containerClass} theme-transition`} id="finance-calculator-panel">
      <div className="flex items-center justify-between mb-5">
        <h3 className={`font-extrabold flex items-center gap-2 text-base md:text-lg ${titleColorClass}`}>
          <Coins className="w-5 h-5 text-amber-500" />
          Mesai ve Maaş Hesaplayıcı (Liman Güvenlik)
        </h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-md">
          Aylık Hakediş
        </span>
      </div>

      {/* Hourly and OT Multipliers Configuration Inputs */}
      <div className="grid grid-cols-3 gap-3 mb-5 p-3 rounded-xl bg-slate-500/5 border border-slate-500/10">
        <div>
          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Saatlik Ücret</label>
          <div className="relative">
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value)))}
              className={`w-full rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${inputBgClass}`}
            />
            <span className="absolute right-2 top-2 text-[10px] font-black text-slate-400">TL</span>
          </div>
        </div>
        
        <div>
          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Ek Mesai Çarpanı</label>
          <div className="relative">
            <input
              type="number"
              step="0.1"
              value={overtimeMultiplier}
              onChange={(e) => setOvertimeMultiplier(Math.max(1, Number(e.target.value)))}
              className={`w-full rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${inputBgClass}`}
            />
            <span className="absolute right-2 top-2 text-[10px] font-black text-slate-400">Kat</span>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Gece Primi (%)</label>
          <div className="relative">
            <input
              type="number"
              value={nightPremium}
              onChange={(e) => setNightPremium(Math.max(0, Number(e.target.value)))}
              className={`w-full rounded-lg px-2 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${inputBgClass}`}
            />
            <span className="absolute right-2 top-2 text-[10px] font-black text-slate-400">%</span>
          </div>
        </div>
      </div>

      {/* Calculations Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Regular Shift details */}
        <div className={`p-4 rounded-xl border ${dividerClass} bg-slate-500/5`}>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mb-1">
            <Hourglass className="w-3.5 h-3.5 text-indigo-400" />
            <span>Normal Vardiya Payı</span>
          </div>
          <div className={`text-lg font-black ${valColorClass}`}>
            {regularPay.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL
          </div>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
            {regularHours} Saat Çalışma • Standart Tarife
          </p>
        </div>

        {/* Extra Shift Overtime details */}
        <div className={`p-4 rounded-xl border ${dividerClass} bg-slate-500/5`}>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
            <span>Ekstra Mesai Payı</span>
          </div>
          <div className={`text-lg font-black ${valColorClass}`}>
            {overtimePay.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL
          </div>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
            {overtimeHours} Saat Çalışma • {overtimeMultiplier}x Tarife
          </p>
        </div>

        {/* Night premium extra details */}
        <div className={`p-4 rounded-xl border ${dividerClass} bg-slate-500/5`}>
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mb-1">
            <Landmark className="w-3.5 h-3.5 text-purple-400" />
            <span>Gece Nöbet Primi</span>
          </div>
          <div className={`text-lg font-black ${valColorClass}`}>
            {nightPayPremiumTotal.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL
          </div>
          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
            {nightHoursCount} Saat Gece Çalışması • +%{nightPremium} Ek
          </p>
        </div>
      </div>

      <div className={`border-t ${dividerClass} pt-4 flex flex-col sm:flex-row items-center justify-between gap-4`}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Aylık Toplam Nöbet Süresi</div>
            <div className={`text-sm font-black ${valColorClass}`}>{totalHours} Saat Liman Nöbeti</div>
          </div>
        </div>

        <div className="text-right flex flex-col items-end">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Toplam Net Hakediş Hediye Dahil</span>
          <span className="text-xl md:text-2xl font-black text-indigo-500 bg-indigo-500/5 px-4 py-1 rounded-xl border border-indigo-500/20">
            {totalEarnings.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL
          </span>
        </div>
      </div>
    </div>
  );
}
