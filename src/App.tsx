import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { ShiftLog, ThemeType } from './types';
import { getLocalDateString, getShiftDisplayInfo, TURKISH_MONTHS, TURKISH_WEEKDAYS_FULL } from './utils';
import CalendarGrid from './components/CalendarGrid';
import StatsCard from './components/StatsCard';
import ActiveShiftLog from './components/ActiveShiftLog';
import CalculatorPanel from './components/CalculatorPanel';
import ShiftProgressPanel from './components/ShiftProgressPanel';
import FinanceCalculator from './components/FinanceCalculator';
import ReportExporter from './components/ReportExporter';
import { Shield, Bell, Clock, ShieldAlert, Heart, Sun, Moon, Anchor } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const today = new Date();
  
  // App States
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [shiftLogs, setShiftLogs] = useState<Record<string, ShiftLog>>({});
  const [loading, setLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState<string>('');

  // Theme State
  const [theme, setTheme] = useState<ThemeType>(() => {
    const saved = localStorage.getItem('app-theme');
    return (saved as ThemeType) || 'dark'; // Default to dark for premium look
  });

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  // Sync Shift Logs in Realtime from Firestore
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'shifts'),
      (snapshot) => {
        const logs: Record<string, ShiftLog> = {};
        snapshot.forEach((doc) => {
          logs[doc.id] = doc.data() as ShiftLog;
        });
        setShiftLogs(logs);
        setLoading(false);
      },
      (error) => {
        console.error('Firebase snapshot error:', error);
        setAlertMessage('Firebase bağlantısında bir sorun oluştu. Uygulama lokal modda çalışmaya devam ediyor.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Port Security specific professional advice rotation
  const advices = [
    "⚓ ISPS Code kuralları gereği, limana yanaşan gemilerin mürettebat kimliklerini ve vizelerini tam olarak kontrol edin.",
    "🏗️ Gantry vinçler ve konteyner sahaları çevresinde iş makinelerine dikkat edin, devriye sırasında yeleğinizi giyin.",
    "🚛 Kantar tır giriş kapısında gümrük mühürlerinin sağlamlığını ve evrak eşleşmelerini titizlikle teyit edin.",
    "🚢 Gemi palamar (bağlama) halat sahalarına kesinlikle yetkisiz kişilerin veya balıkçıların girmesine izin vermeyin.",
    "💡 Gece nöbetlerinde rıhtım aydınlatmalarını ve termal CCTV kameralarının görüş alanlarını sürekli izleyin.",
    "🌊 Denizden gelebilecek sızma veya kaçakçılık faaliyetlerine karşı rıhtım kenarlarını fenerle düzenli olarak tarayın."
  ];

  const [adviceIndex, setAdviceIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAdviceIndex((prev) => (prev + 1) % advices.length);
    }, 10000); // changes advice every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const todayStr = getLocalDateString(today);
  const todayLog = shiftLogs[todayStr];
  const todayShift = getShiftDisplayInfo(today, todayLog?.overrideShift || null);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
  };

  const selectedDateStr = getLocalDateString(selectedDate);
  const activeLog = shiftLogs[selectedDateStr];

  // Modern Theme styles with integrated high-end glassmorphic traits
  const appShellClass = theme === 'dark'
    ? 'min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col pb-12 antialiased relative overflow-x-hidden'
    : 'min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col pb-12 antialiased relative overflow-x-hidden';

  const headerClass = theme === 'dark'
    ? 'bg-slate-900/80 border-b border-slate-800/80 py-4 px-6 md:px-12 sticky top-0 z-40 backdrop-blur-md text-slate-100 shadow-xs'
    : 'bg-white/80 border-b border-slate-100 py-4 px-6 md:px-12 sticky top-0 z-40 backdrop-blur-md shadow-xs';

  const titleColorClass = theme === 'light' ? 'text-slate-950' : 'text-white';
  const subtitleColorClass = theme === 'light' ? 'text-indigo-600' : 'text-indigo-400';

  const headerBadgeClass = theme === 'dark'
    ? 'flex items-center gap-3 bg-slate-950/40 p-1.5 pr-4 rounded-xl border border-slate-800/80'
    : 'flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-xl border border-slate-100';

  const headerBadgeSpanClass = theme === 'dark'
    ? 'text-[10px] font-extrabold text-slate-400 bg-slate-900 border border-slate-800 px-2 py-1 rounded-lg'
    : 'text-[10px] font-bold text-slate-500 bg-white border border-slate-100 px-2 py-1 rounded-lg';

  const headerBadgeLabelClass = theme === 'light' ? 'text-slate-700 font-bold text-xs' : 'text-slate-200 font-bold text-xs';

  const tickerClass = theme === 'dark'
    ? 'bg-indigo-950/30 border border-indigo-900/40 text-indigo-50 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden backdrop-blur-xs'
    : 'bg-indigo-900 text-white rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden';

  const tickerIconWrapperClass = theme === 'dark'
    ? 'p-2.5 bg-indigo-900/40 rounded-xl border border-indigo-800 text-indigo-200 shrink-0 mt-0.5'
    : 'p-2.5 bg-indigo-800/60 rounded-xl border border-indigo-700 text-indigo-200 shrink-0 mt-0.5';

  const tickerBadgeClass = theme === 'dark'
    ? 'flex items-center gap-2 bg-indigo-900/30 border border-indigo-800/50 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-200 shrink-0 self-start md:self-auto'
    : 'flex items-center gap-2 bg-indigo-800/40 border border-indigo-700/50 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-100 shrink-0 self-start md:self-auto';

  const tickerLabelColorClass = 'text-indigo-300';
  const tickerDescColorClass = theme === 'light' ? 'text-indigo-50' : 'text-indigo-100';

  const themesList: { id: ThemeType; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'light', label: 'Aydınlık', icon: Sun },
    { id: 'dark', label: 'Koyu', icon: Moon }
  ];

  return (
    <div className={`${appShellClass} theme-transition`} id="main-app-shell">
      {/* Immersive Animated Background Blobs for integrated Liquid Glass Experience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute w-[450px] h-[450px] rounded-full blur-[100px] -top-20 -left-20 liquid-blob-1 ${
          theme === 'dark' ? 'bg-indigo-500/10' : 'bg-indigo-500/5'
        }`} />
        <div className={`absolute w-[500px] h-[500px] rounded-full blur-[110px] -bottom-20 -right-20 liquid-blob-2 ${
          theme === 'dark' ? 'bg-purple-500/15' : 'bg-purple-500/5'
        }`} />
        <div className={`absolute w-[400px] h-[400px] rounded-full blur-[90px] top-1/2 left-1/3 liquid-blob-3 ${
          theme === 'dark' ? 'bg-cyan-500/10' : 'bg-cyan-500/5'
        }`} />
      </div>

      {/* Dynamic Firebase Connection Alert */}
      {alertMessage && (
        <div className="bg-amber-500 text-white text-xs font-bold py-2.5 px-4 text-center flex items-center justify-center gap-2 z-50 relative" id="alert-banner">
          <ShieldAlert className="w-4 h-4" />
          <span>{alertMessage}</span>
        </div>
      )}

      {/* Modern Top Header Navigation bar */}
      <header className={`${headerClass} theme-transition z-40 relative`} id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs" id="logo-icon">
              <Anchor className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className={`text-base md:text-lg font-black tracking-tight leading-tight ${titleColorClass}`}>Liman Özel Güvenlik Nöbet Takip</h1>
              <p className={`text-[10px] md:text-[11px] font-bold tracking-wider uppercase ${subtitleColorClass}`}>ISPS Liman Emniyet & Devriye Günlüğü</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Today Status Indicator Badge */}
            <div className={headerBadgeClass} id="header-today-status">
              <span className={headerBadgeSpanClass}>Bugün</span>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${todayShift.type === 'gunduz' ? 'bg-amber-500' : todayShift.type === 'gece' ? 'bg-indigo-500' : 'bg-emerald-500'}`} />
                <span className={headerBadgeLabelClass}>{todayShift.label}</span>
              </div>
            </div>

            {/* Segmented layout slider */}
            <div className={`flex items-center gap-0.5 p-1 rounded-xl ${theme === 'light' ? 'bg-slate-100' : 'bg-slate-950/60 border border-slate-800/80'}`}>
              {themesList.map((t) => {
                const Icon = t.icon;
                const isActive = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className="relative px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                    id={`theme-btn-${t.id}`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeThemeBg"
                        className={`absolute inset-0 rounded-lg ${
                          theme === 'light'
                            ? 'bg-white shadow-xs'
                            : 'bg-indigo-500/20 border border-indigo-500/30'
                        }`}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1">
                      <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                      <span className={`${isActive ? (theme === 'light' ? 'text-slate-950' : 'text-white') : 'text-slate-500'}`}>{t.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 md:px-6 lg:px-8 mt-6 flex-1 flex flex-col gap-6 z-10 relative">
        
        {/* Active shift progress completion widget */}
        <ShiftProgressPanel shiftLogs={shiftLogs} theme={theme} />

        {/* Motivating Ticker Banner */}
        <div className={`${tickerClass} theme-transition`} id="advice-ticker">
          <div className="absolute right-0 bottom-0 translate-y-1/4 translate-x-1/10 opacity-5 pointer-events-none">
            <Shield className="w-64 h-64 text-white" />
          </div>
          <div className="flex items-start gap-4">
            <div className={tickerIconWrapperClass}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <span className={`text-[10px] font-bold tracking-widest uppercase ${tickerLabelColorClass}`}>Günün Emniyet Tavsiyesi (ISPS)</span>
              <AnimatePresence mode="wait">
                <motion.p
                  key={adviceIndex}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.3 }}
                  className={`text-xs md:text-sm font-semibold mt-1 leading-relaxed max-w-2xl ${tickerDescColorClass}`}
                >
                  {advices[adviceIndex]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className={tickerBadgeClass}>
            <Clock className="w-4 h-4 text-indigo-300" />
            <span>12 Saatlik Vardiya • 07:30 - 19:30</span>
          </div>
        </div>

        {/* Dashboard Grid split into Left & Right sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* LEFT: Calendar view + Month stats summary + Finance + Exporter (takes 2 columns) */}
          <div className="lg:col-span-2 flex flex-col gap-6 h-full">
            <div className="flex-1">
              {loading ? (
                <div className={`rounded-2xl p-12 flex flex-col items-center justify-center gap-4 h-[420px] ${theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-slate-100 shadow-xs'}`} id="calendar-loading">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-bold text-slate-500">Nöbet Verileri Yükleniyor...</p>
                </div>
              ) : (
                <CalendarGrid
                  year={currentYear}
                  month={currentMonth}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                  shiftLogs={shiftLogs}
                  theme={theme}
                />
              )}
            </div>

            <div>
              <StatsCard
                year={currentYear}
                month={currentMonth}
                shiftLogs={shiftLogs}
                theme={theme}
              />
            </div>

            {/* Overtime Pay & Working Hours Calculator */}
            <div>
              <FinanceCalculator
                year={currentYear}
                month={currentMonth}
                shiftLogs={shiftLogs}
                theme={theme}
              />
            </div>

            {/* PDF / Excel Report Exporter */}
            <div>
              <ReportExporter
                year={currentYear}
                month={currentMonth}
                shiftLogs={shiftLogs}
                theme={theme}
              />
            </div>
          </div>

          {/* RIGHT: Shift Log Details + Date Shift Calculator (takes 1 column) */}
          <div className="flex flex-col gap-6">
            
            {/* Shift Notes and Override Section */}
            <div id="active-shift-container">
              <ActiveShiftLog
                selectedDate={selectedDate}
                log={activeLog}
                onSave={() => {}}
                theme={theme}
              />
            </div>

            {/* Shift cycle calculator picker */}
            <div id="calculator-panel-container">
              <CalculatorPanel theme={theme} />
            </div>

          </div>

        </div>

      </main>

      {/* Footer credit branding block */}
      <footer className="mt-12 text-center text-xs text-slate-400 font-semibold max-w-7xl mx-auto px-6 w-full flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/20 pt-6 z-10 relative" id="app-footer">
        <div className="flex items-center gap-2 text-slate-400">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span>Vardiyalarınızda üstün başarılar dileriz. Kendinize dikkat edin.</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4 text-indigo-500" />
            <span>Liman Nöbet Takip v2.0.0</span>
          </div>
          <span className="text-slate-300">|</span>
          <span>ISPS Code Uyumlu</span>
        </div>
      </footer>
    </div>
  );
}
