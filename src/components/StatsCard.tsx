import React from 'react';
import { ShiftLog, ThemeType } from '../types';
import { getShiftDisplayInfo, getDaysInMonth } from '../utils';
import { Sun, Moon, Coffee, Clock, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface StatsProps {
  year: number;
  month: number;
  shiftLogs: Record<string, ShiftLog>;
  theme: ThemeType;
}

export default function StatsCard({ year, month, shiftLogs, theme }: StatsProps) {
  const days = getDaysInMonth(year, month);
  
  // Calculate statistics
  let gunduzCount = 0;
  let geceCount = 0;
  let izinCount = 0;
  let incidentCount = 0;
  
  days.forEach(day => {
    const dateStr = day.toISOString().split('T')[0];
    const log = shiftLogs[dateStr];
    const shiftInfo = getShiftDisplayInfo(day, log?.overrideShift || null);
    
    if (shiftInfo.type === 'gunduz' || shiftInfo.type === 'ek_gunduz') {
      gunduzCount++;
    } else if (shiftInfo.type === 'gece' || shiftInfo.type === 'ek_gece') {
      geceCount++;
    } else if (shiftInfo.type === 'izin') {
      izinCount++;
    }
    
    if (log && log.incidents && log.incidents.length > 0) {
      incidentCount += log.incidents.length;
    }
  });

  const totalWorkingHours = (gunduzCount + geceCount) * 12;

  const statItems = [
    {
      id: 'stat-gunduz',
      label: 'Gündüz Vardiyası',
      value: `${gunduzCount} Gün`,
      hours: `${gunduzCount * 12} Saat`,
      icon: Sun,
      color: theme === 'light'
        ? 'text-amber-600 bg-amber-50'
        : 'text-amber-400 bg-amber-500/10 border border-amber-500/20',
    },
    {
      id: 'stat-gece',
      label: 'Gece Nöbeti',
      value: `${geceCount} Nöbet`,
      hours: `${geceCount * 12} Saat`,
      icon: Moon,
      color: theme === 'light'
        ? 'text-indigo-600 bg-indigo-50'
        : 'text-indigo-400 bg-indigo-500/10 border border-indigo-500/20',
    },
    {
      id: 'stat-izin',
      label: 'İzin Günü',
      value: `${izinCount} Gün`,
      hours: 'Dinlenme',
      icon: Coffee,
      color: theme === 'light'
        ? 'text-emerald-600 bg-emerald-50'
        : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20',
    },
    {
      id: 'stat-hours',
      label: 'Toplam Çalışma',
      value: `${totalWorkingHours} Saat`,
      hours: 'Aylık Toplam',
      icon: Clock,
      color: theme === 'light'
        ? 'text-slate-600 bg-slate-50'
        : 'text-indigo-300 bg-indigo-500/15 border border-indigo-500/25',
    }
  ];

  const containerClass = theme === 'dark'
    ? 'bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100'
    : 'bg-white border border-slate-100 rounded-2xl p-6 shadow-xs text-slate-800';

  const itemBorderClass = theme === 'dark'
    ? 'border-slate-800 bg-slate-950/20'
    : 'border-slate-100 bg-slate-50/20';

  const titleColorClass = theme === 'light' ? 'text-slate-800' : 'text-slate-100';
  const labelColorClass = theme === 'light' ? 'text-slate-500' : 'text-slate-400';
  const valColorClass = theme === 'light' ? 'text-slate-800' : 'text-white';
  const hrsColorClass = theme === 'light' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`${containerClass} theme-transition`} id="stats-container">
      <div className="flex items-center justify-between mb-6">
        <h3 className={`font-extrabold flex items-center gap-2 text-base md:text-lg ${titleColorClass}`}>
          <Clock className="w-5 h-5 text-indigo-500" />
          Aylık Vardiya Özet Bilgisi
        </h3>
        {incidentCount > 0 && (
          <span className="text-xs font-bold px-3 py-1 bg-rose-500/10 text-rose-400 rounded-full flex items-center gap-1 border border-rose-500/20">
            <ShieldAlert className="w-3.5 h-3.5" />
            {incidentCount} Olay Raporu
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`p-4 rounded-xl border flex flex-col gap-2 ${itemBorderClass}`}
            id={item.id}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${labelColorClass}`}>{item.label}</span>
              <div className={`p-1.5 rounded-lg shrink-0 ${item.color}`}>
                <item.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-1">
              <div className={`text-xl md:text-2xl font-black tracking-tight ${valColorClass}`}>{item.value}</div>
              <div className={`text-xs font-bold mt-0.5 ${hrsColorClass}`}>{item.hours}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
