export type ShiftType = 'gunduz' | 'gece' | 'izin' | 'ek_gunduz' | 'ek_gece';
export type ThemeType = 'light' | 'dark';

export interface ShiftInfo {
  type: ShiftType;
  label: string;
  shortLabel: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  textColorClass: string;
  icon: string;
}

export interface HandoverLog {
  outgoingOfficer: string; // Nöbeti Devreden
  incomingOfficer: string; // Nöbeti Devralan
  radioStatus: string; // Telsiz/Teçhizat Durumu (Örn: "3 Telsiz eksiksiz, çalışır durumda")
  keysOk: boolean; // Giriş Kapıları / Çekici anahtarları teslim alındı mı?
  generalStatus: string; // Devredilen genel liman durumu ve açık talimatlar
}

export interface ShiftLog {
  date: string; // YYYY-MM-DD
  note: string;
  overrideShift: ShiftType | null;
  incidents: string[];
  handover?: HandoverLog;
  ispsLevel?: 1 | 2 | 3; // Liman Güvenlik Seviyesi (ISPS Code)
  updatedAt: string;
}

export interface MonthStats {
  gunduzCount: number;
  geceCount: number;
  izinCount: number;
  totalWorkingHours: number;
}
