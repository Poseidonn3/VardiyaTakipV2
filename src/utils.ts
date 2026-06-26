import { ShiftType, ShiftInfo, ThemeType } from './types';

export function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getShiftForDate(date: Date): { type: 'gunduz' | 'gece' | 'izin'; cycleIndex: number; label: string } {
  // Normalize date to local midnight
  const normalizedTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const normalizedAnchor = new Date(2026, 5, 26); // June 26, 2026 (Month index 5)
  
  // Calculate difference in days (handling daylight savings by rounding)
  const diffMs = normalizedTarget.getTime() - normalizedAnchor.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  
  // Cycle index (0 to 5)
  // On June 26, 2026, the index is 3 (Gece 2)
  let cycleIndex = (3 + diffDays) % 6;
  if (cycleIndex < 0) {
    cycleIndex += 6;
  }
  
  let type: 'gunduz' | 'gece' | 'izin';
  let label = '';
  
  if (cycleIndex === 0) {
    type = 'gunduz';
    label = 'Gündüz 1';
  } else if (cycleIndex === 1) {
    type = 'gunduz';
    label = 'Gündüz 2';
  } else if (cycleIndex === 2) {
    type = 'gece';
    label = 'Gece 1';
  } else if (cycleIndex === 3) {
    type = 'gece';
    label = 'Gece 2';
  } else if (cycleIndex === 4) {
    type = 'izin';
    label = 'İzin 1';
  } else {
    type = 'izin';
    label = 'İzin 2';
  }
  
  return { type, cycleIndex, label };
}

export const SHIFT_DETAILS: Record<ShiftType, Omit<ShiftInfo, 'type'>> = {
  gunduz: {
    label: 'Gündüz Vardiyası',
    shortLabel: 'Gündüz',
    colorClass: 'amber',
    bgClass: 'bg-amber-50 hover:bg-amber-100/60 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30',
    borderClass: 'border-amber-500',
    textColorClass: 'text-amber-800 dark:text-amber-400',
    icon: 'Sun'
  },
  gece: {
    label: 'Gece Nöbeti',
    shortLabel: 'Gece',
    colorClass: 'indigo',
    bgClass: 'bg-indigo-50 hover:bg-indigo-100/60 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/30',
    borderClass: 'border-indigo-500',
    textColorClass: 'text-indigo-800 dark:text-indigo-400',
    icon: 'Moon'
  },
  izin: {
    label: 'İzin Günü',
    shortLabel: 'İzin',
    colorClass: 'emerald',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/60 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30',
    borderClass: 'border-emerald-500',
    textColorClass: 'text-emerald-800 dark:text-emerald-400',
    icon: 'Coffee'
  },
  ek_gunduz: {
    label: 'Ek Gündüz Vardiyası',
    shortLabel: 'Ek Gündüz',
    colorClass: 'orange',
    bgClass: 'bg-orange-50 hover:bg-orange-100/60 border-orange-200 dark:bg-orange-950/20 dark:border-orange-900/30',
    borderClass: 'border-orange-500',
    textColorClass: 'text-orange-800 dark:text-orange-400',
    icon: 'PlusCircle'
  },
  ek_gece: {
    label: 'Ek Gece Nöbeti',
    shortLabel: 'Ek Gece',
    colorClass: 'violet',
    bgClass: 'bg-violet-50 hover:bg-violet-100/60 border-violet-200 dark:bg-violet-950/20 dark:border-violet-900/30',
    borderClass: 'border-violet-500',
    textColorClass: 'text-violet-800 dark:text-violet-400',
    icon: 'PlusCircle'
  }
};

export function getShiftDisplayInfo(date: Date, overrideShift: ShiftType | null): ShiftInfo {
  if (overrideShift) {
    return {
      type: overrideShift,
      ...SHIFT_DETAILS[overrideShift]
    };
  }
  
  const base = getShiftForDate(date);
  return {
    type: base.type,
    ...SHIFT_DETAILS[base.type],
    label: `${SHIFT_DETAILS[base.type].label} (${base.label})`
  };
}

export function getDaysInMonth(year: number, month: number): Date[] {
  const date = new Date(year, month, 1);
  const days: Date[] = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export const TURKISH_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export const TURKISH_WEEKDAYS = [
  'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'
];

export const TURKISH_WEEKDAYS_FULL = [
  'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'
];

export function getShiftThemeClasses(type: ShiftType, theme: ThemeType): { bg: string, border: string, text: string } {
  if (theme === 'dark') {
    switch (type) {
      case 'gunduz':
        return {
          bg: 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 backdrop-blur-md',
          border: 'border-amber-500/50',
          text: 'text-amber-300'
        };
      case 'gece':
        return {
          bg: 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/30 backdrop-blur-md',
          border: 'border-indigo-500/50',
          text: 'text-indigo-300'
        };
      case 'izin':
        return {
          bg: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 backdrop-blur-md',
          border: 'border-emerald-500/50',
          text: 'text-emerald-300'
        };
      case 'ek_gunduz':
        return {
          bg: 'bg-orange-500/10 hover:bg-orange-500/20 border-orange-500/30 backdrop-blur-md',
          border: 'border-orange-500/50',
          text: 'text-orange-300'
        };
      case 'ek_gece':
        return {
          bg: 'bg-violet-500/10 hover:bg-violet-500/20 border-violet-500/30 backdrop-blur-md',
          border: 'border-violet-500/50',
          text: 'text-violet-300'
        };
    }
  } else {
    // Light
    switch (type) {
      case 'gunduz':
        return {
          bg: 'bg-amber-50 hover:bg-amber-100/60 border-amber-200',
          border: 'border-amber-500',
          text: 'text-amber-800'
        };
      case 'gece':
        return {
          bg: 'bg-indigo-50 hover:bg-indigo-100/60 border-indigo-200',
          border: 'border-indigo-500',
          text: 'text-indigo-800'
        };
      case 'izin':
        return {
          bg: 'bg-emerald-50 hover:bg-emerald-100/60 border-emerald-200',
          border: 'border-emerald-500',
          text: 'text-emerald-800'
        };
      case 'ek_gunduz':
        return {
          bg: 'bg-orange-50 hover:bg-orange-100/60 border-orange-200',
          border: 'border-orange-500',
          text: 'text-orange-800'
        };
      case 'ek_gece':
        return {
          bg: 'bg-violet-50 hover:bg-violet-100/60 border-violet-200',
          border: 'border-violet-500',
          text: 'text-violet-800'
        };
    }
  }
}

export interface ActiveShiftPeriodInfo {
  shiftDate: Date;
  shiftPeriod: 'gunduz' | 'gece';
  startTime: Date;
  endTime: Date;
  percentComplete: number;
  remainingMinutes: number;
}

export function getActiveShiftPeriod(now: Date): ActiveShiftPeriodInfo {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();
  
  // Create times for today: 07:30 and 19:30
  const today0730 = new Date(currentYear, currentMonth, currentDate, 7, 30, 0);
  const today1930 = new Date(currentYear, currentMonth, currentDate, 19, 30, 0);
  
  let shiftDate: Date;
  let shiftPeriod: 'gunduz' | 'gece';
  let startTime: Date;
  let endTime: Date;
  
  if (now >= today0730 && now < today1930) {
    // Current time is between today 07:30 and today 19:30 -> Day Shift of today
    shiftDate = new Date(currentYear, currentMonth, currentDate);
    shiftPeriod = 'gunduz';
    startTime = today0730;
    endTime = today1930;
  } else if (now >= today1930) {
    // Current time is after today 19:30 -> Night Shift of today
    shiftDate = new Date(currentYear, currentMonth, currentDate);
    shiftPeriod = 'gece';
    startTime = today1930;
    
    // End is tomorrow at 07:30
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    endTime = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 7, 30, 0);
  } else {
    // Current time is before today 07:30 -> Night Shift of yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    shiftDate = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    shiftPeriod = 'gece';
    
    startTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 19, 30, 0);
    endTime = today0730;
  }
  
  const totalDuration = endTime.getTime() - startTime.getTime(); // 12 hours in ms
  const elapsed = now.getTime() - startTime.getTime();
  const percentComplete = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  const remainingMinutes = Math.max(0, Math.ceil((endTime.getTime() - now.getTime()) / (1000 * 60)));
  
  return {
    shiftDate,
    shiftPeriod,
    startTime,
    endTime,
    percentComplete,
    remainingMinutes
  };
}
