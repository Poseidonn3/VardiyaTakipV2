import React from 'react';
import { ShiftLog, ThemeType } from '../types';
import { 
  getDaysInMonth, 
  getShiftDisplayInfo, 
  getLocalDateString, 
  TURKISH_WEEKDAYS,
  TURKISH_MONTHS,
  getShiftThemeClasses
} from '../utils';
import { Sun, Moon, Coffee, PlusCircle, ChevronLeft, ChevronRight, MessageSquare, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface CalendarGridProps {
  year: number;
  month: number;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  shiftLogs: Record<string, ShiftLog>;
  theme: ThemeType;
}

export default function CalendarGrid({
  year,
  month,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  shiftLogs,
  theme
}: CalendarGridProps) {
  const days = getDaysInMonth(year, month);
  const firstDay = days[0];
  
  // Padding count (how many blank boxes to render before day 1)
  // getDay() is 0 (Sun), 1 (Mon), ..., 6 (Sat)
  // We want: 0 (Mon), 1 (Tue), 2 (Wed), 3 (Thu), 4 (Fri), 5 (Sat), 6 (Sun)
  const paddingCount = (firstDay.getDay() + 6) % 7;
  
  const todayStr = getLocalDateString(new Date());
  const selectedStr = getLocalDateString(selectedDate);

  const renderIcon = (type: string) => {
    switch (type) {
      case 'gunduz':
        return <Sun className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'gece':
        return <Moon className="w-4 h-4 text-indigo-400 shrink-0" />;
      case 'izin':
        return <Coffee className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'ek_gunduz':
        return <PlusCircle className="w-4 h-4 text-orange-400 shrink-0" />;
      case 'ek_gece':
        return <PlusCircle className="w-4 h-4 text-violet-400 shrink-0" />;
      default:
        return null;
    }
  };

  const containerClass = theme === 'dark'
    ? 'bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex flex-col h-full text-slate-100'
    : 'bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-xs flex flex-col h-full text-slate-800';

  return (
    <div className={`${containerClass} theme-transition`} id="calendar-container">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black tracking-tight flex items-center gap-1">
            {TURKISH_MONTHS[month]} <span className={`font-semibold ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>{year}</span>
          </h2>
          <p className={`text-xs font-medium mt-0.5 ${theme === 'light' ? 'text-slate-400' : 'text-slate-400'}`}>Nöbetlerinizi ve vardiyalarınızı takip edin</p>
        </div>
        <div className={`flex items-center gap-1 p-1 rounded-xl ${theme === 'light' ? 'bg-slate-50' : 'bg-slate-950/40 border border-slate-800/60'}`}>
          <button
            onClick={onPrevMonth}
            className={`p-2 rounded-lg transition-all cursor-pointer ${theme === 'light' ? 'hover:bg-white text-slate-600 hover:shadow-xs' : 'hover:bg-slate-800 text-slate-400'}`}
            title="Önceki Ay"
            id="prev-month-btn"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNextMonth}
            className={`p-2 rounded-lg transition-all cursor-pointer ${theme === 'light' ? 'hover:bg-white text-slate-600 hover:shadow-xs' : 'hover:bg-slate-800 text-slate-400'}`}
            title="Sonraki Ay"
            id="next-month-btn"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-2 mb-2 text-center">
        {TURKISH_WEEKDAYS.map((day) => (
          <div key={day} className={`text-[10px] font-bold py-1 uppercase tracking-widest ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2 flex-1">
        {/* Render Blank Squares */}
        {Array.from({ length: paddingCount }).map((_, index) => (
          <div key={`empty-${index}`} className={`aspect-square rounded-xl border border-transparent ${theme === 'light' ? 'bg-slate-50/40' : 'bg-slate-950/20'}`} />
        ))}

        {/* Render Days */}
        {days.map((day) => {
          const dateStr = getLocalDateString(day);
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedStr;
          const log = shiftLogs[dateStr];
          
          const shiftInfo = getShiftDisplayInfo(day, log?.overrideShift || null);
          const shiftClasses = getShiftThemeClasses(shiftInfo.type, theme);
          
          const hasNotes = log && log.note && log.note.trim().length > 0;
          const hasIncidents = log && log.incidents && log.incidents.length > 0;
          const isOverridden = log && log.overrideShift !== null;

          // Selection Rings
          let selectionStyle = '';
          if (isSelected) {
            selectionStyle = theme === 'light'
              ? 'ring-2 ring-indigo-600 ring-offset-2 scale-102 z-10'
              : 'ring-2 ring-indigo-500 ring-offset-slate-900 scale-102 z-10 border-indigo-500';
          } else if (isToday) {
            selectionStyle = theme === 'light'
              ? 'border-indigo-500 font-bold'
              : 'border-indigo-500 font-bold';
          } else {
            selectionStyle = theme === 'light' ? 'border-slate-100/50' : 'border-slate-800/40';
          }

          // Today Badge Style
          const todayBadgeStyle = isToday
            ? theme === 'dark'
              ? 'bg-indigo-500 text-white w-6 h-6 rounded-full flex items-center justify-center -mt-1 -ml-1 text-xs'
              : 'bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center -mt-1 -ml-1 text-xs'
            : theme === 'light'
              ? 'text-slate-700'
              : 'text-slate-300';

          return (
            <motion.button
              key={dateStr}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectDate(day)}
              className={`
                relative aspect-square rounded-xl border p-2 flex flex-col justify-between transition-all text-left cursor-pointer
                ${shiftClasses.bg}
                ${selectionStyle}
              `}
              id={`day-${day.getDate()}`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-xs font-semibold ${todayBadgeStyle}`}>
                  {day.getDate()}
                </span>
                
                {renderIcon(shiftInfo.type)}
              </div>

              <div className="flex items-end justify-between w-full mt-auto">
                <span className={`text-[9px] md:text-[10px] font-extrabold tracking-tight ${shiftClasses.text} opacity-90 uppercase`}>
                  {shiftInfo.shortLabel}
                </span>

                <div className="flex items-center gap-0.5 shrink-0">
                  {isOverridden && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-xs" title="Değiştirilmiş Vardiya" />
                  )}
                  {hasIncidents && (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  {hasNotes && !hasIncidents && (
                    <MessageSquare className={`w-3 h-3 shrink-0 ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`} />
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Legend / Bilgilendirme */}
      <div className={`grid grid-cols-5 gap-1 mt-6 pt-6 border-t text-[10px] font-bold text-center ${theme === 'light' ? 'border-slate-100 text-slate-500' : 'border-slate-800 text-slate-400'}`}>
        <div className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border ${theme === 'light' ? 'bg-amber-50/50 border-amber-100/50' : 'bg-amber-950/20 border-amber-900/40'}`}>
          <Sun className="w-3.5 h-3.5 text-amber-500" />
          <span>Gündüz</span>
        </div>
        <div className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border ${theme === 'light' ? 'bg-indigo-50/50 border-indigo-100/50' : 'bg-indigo-950/20 border-indigo-900/40'}`}>
          <Moon className="w-3.5 h-3.5 text-indigo-400" />
          <span>Gece</span>
        </div>
        <div className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border ${theme === 'light' ? 'bg-emerald-50/50 border-emerald-100/50' : 'bg-emerald-950/20 border-emerald-900/40'}`}>
          <Coffee className="w-3.5 h-3.5 text-emerald-400" />
          <span>İzin</span>
        </div>
        <div className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border ${theme === 'light' ? 'bg-orange-50/50 border-orange-100/50' : 'bg-orange-950/20 border-orange-900/40'}`}>
          <PlusCircle className="w-3.5 h-3.5 text-orange-400" />
          <span>Ek Gündüz</span>
        </div>
        <div className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border ${theme === 'light' ? 'bg-violet-50/50 border-violet-100/50' : 'bg-violet-950/20 border-violet-900/40'}`}>
          <PlusCircle className="w-3.5 h-3.5 text-violet-400" />
          <span>Ek Gece</span>
        </div>
      </div>
    </div>
  );
}
