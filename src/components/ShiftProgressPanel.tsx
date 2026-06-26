import React, { useState, useEffect } from 'react';
import { ShiftLog, ThemeType } from '../types';
import { 
  getActiveShiftPeriod, 
  getLocalDateString, 
  getShiftDisplayInfo,
  getShiftThemeClasses,
  TURKISH_MONTHS,
  TURKISH_WEEKDAYS_FULL
} from '../utils';
import { Clock, Shield, Sparkles, CheckCircle, Moon, Sun, Coffee } from 'lucide-react';
import { motion } from 'motion/react';

interface ShiftProgressPanelProps {
  shiftLogs: Record<string, ShiftLog>;
  theme: ThemeType;
}

export default function ShiftProgressPanel({ shiftLogs, theme }: ShiftProgressPanelProps) {
  const [now, setNow] = useState(new Date());

  // Update current time every second for a lively experience
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const period = getActiveShiftPeriod(now);
  const shiftDateStr = getLocalDateString(period.shiftDate);
  const log = shiftLogs[shiftDateStr];
  
  // Get what's scheduled/overridden for the user on this calculated shiftDate
  const scheduledShift = getShiftDisplayInfo(period.shiftDate, log?.overrideShift || null);
  const shiftClasses = getShiftThemeClasses(scheduledShift.type, theme);

  // Determine user duty status
  let dutyStatus: 'active' | 'resting_before' | 'resting_after' | 'off' = 'off';
  let dutyStatusLabel = '';
  let dutyStatusDesc = '';
  let statusBadgeColor = '';

  const isDayPeriod = period.shiftPeriod === 'gunduz';
  const userShiftType = scheduledShift.type;

  if (userShiftType === 'izin') {
    dutyStatus = 'off';
    dutyStatusLabel = 'İzinli / Dinlenmede';
    dutyStatusDesc = 'Şu an resmi dinlenme gününüzdesiniz. İyi tatiller!';
    statusBadgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (isDayPeriod) {
    if (userShiftType === 'gunduz' || userShiftType === 'ek_gunduz') {
      dutyStatus = 'active';
      dutyStatusLabel = 'Aktif Görevde';
      dutyStatusDesc = 'Gündüz vardiyası nöbetiniz devam ediyor. Dikkatli görevler!';
      statusBadgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    } else {
      // User has night shift (gece / ek_gece) but it is day period
      dutyStatus = 'resting_before';
      dutyStatusLabel = 'Nöbet Öncesi İstirahat';
      dutyStatusDesc = 'Bu akşam 19:30\'da nöbetiniz başlayacak. İyi dinlenmeler.';
      statusBadgeColor = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    }
  } else {
    // Night Period
    if (userShiftType === 'gece' || userShiftType === 'ek_gece') {
      dutyStatus = 'active';
      dutyStatusLabel = 'Aktif Görevde';
      dutyStatusDesc = 'Gece nöbetiniz devam ediyor. Çevre emniyetine dikkat edin.';
      statusBadgeColor = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    } else {
      // User worked day shift (gunduz / ek_gunduz) but it is night period
      dutyStatus = 'resting_after';
      dutyStatusLabel = 'Nöbet Sonrası İstirahat';
      dutyStatusDesc = 'Gündüz vardiyanız bitti, şu an istirahattesiniz. İyi uykular!';
      statusBadgeColor = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    }
  }

  // Format shift date nicely
  const formatShiftDate = () => {
    const day = period.shiftDate.getDate();
    const month = TURKISH_MONTHS[period.shiftDate.getMonth()];
    const year = period.shiftDate.getFullYear();
    const weekday = TURKISH_WEEKDAYS_FULL[(period.shiftDate.getDay() + 6) % 7];
    return `${day} ${month} ${year}, ${weekday}`;
  };

  // Format remaining time
  const formatRemainingTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins} dakika kaldı`;
    return `${hours} saat ${mins} dakika kaldı`;
  };

  // Theme styling configurations
  const containerClass = theme === 'dark'
    ? 'bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex flex-col md:flex-row items-center gap-6 text-slate-100'
    : 'bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs flex flex-col md:flex-row items-center gap-6 text-slate-800';

  const progressBgClass = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100';
  const titleColor = theme === 'light' ? 'text-slate-950' : 'text-white';
  const subtitleColor = theme === 'light' ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className={`${containerClass} theme-transition`} id="shift-progress-panel">
      {/* Visual background elements */}
      {theme === 'dark' && (
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
      )}

      {/* Circle progress or stats meter */}
      <div className="relative flex-shrink-0 flex items-center justify-center w-28 h-28" id="progress-circle-container">
        {/* SVG Circle Progress */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="56"
            cy="56"
            r="48"
            className={`${theme === 'light' ? 'text-slate-100' : 'text-slate-800/40'} stroke-current`}
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="56"
            cy="56"
            r="48"
            className="text-indigo-500 stroke-current"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 48}
            animate={{
              strokeDashoffset: 2 * Math.PI * 48 * (1 - period.percentComplete / 100)
            }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-xl font-black tracking-tight ${titleColor}`}>
            %{Math.round(period.percentComplete)}
          </span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Tamamlandı</span>
        </div>
      </div>

      {/* Text Info */}
      <div className="flex-1 w-full flex flex-col justify-between gap-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${statusBadgeColor}`}>
                {dutyStatusLabel}
              </span>
              <span className="text-xs text-slate-400 font-semibold">• {formatShiftDate()}</span>
            </div>

            <h3 className={`text-base md:text-lg font-black tracking-tight leading-tight mt-1.5 ${titleColor}`}>
              Mevcut Nöbet Periyodu: {isDayPeriod ? 'Sabah Vardiyası' : 'Gece Vardiyası'}
            </h3>
            
            <p className={`text-xs font-medium mt-1 leading-relaxed ${subtitleColor}`}>
              {dutyStatusDesc}
            </p>
          </div>

          <div className="flex-shrink-0 flex items-center gap-2 text-right self-start md:self-auto">
            <div className={`p-2 rounded-xl border ${theme === 'light' ? 'bg-slate-50 border-slate-100' : 'bg-slate-950/40 border-slate-800'}`}>
              <Clock className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-left md:text-right">
              <div className={`text-xs font-bold ${titleColor}`}>
                {isDayPeriod ? '07:30 - 19:30' : '19:30 - 07:30'}
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">Vardiya Zaman Dilimi</div>
            </div>
          </div>
        </div>

        {/* Linear progress bar and numeric stats */}
        <div className="flex flex-col gap-2">
          <div className={`w-full h-2.5 rounded-full overflow-hidden ${progressBgClass}`}>
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${period.percentComplete}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
            <span>Başlangıç: {isDayPeriod ? '07:30' : '19:30'}</span>
            <span className="text-indigo-400 font-black">{formatRemainingTime(period.remainingMinutes)}</span>
            <span>Bitiş: {isDayPeriod ? '19:30' : '07:30'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
