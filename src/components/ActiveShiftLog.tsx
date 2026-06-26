import React, { useState, useEffect } from 'react';
import { ShiftLog, ShiftType, ThemeType, HandoverLog } from '../types';
import { getLocalDateString, getShiftForDate, getShiftDisplayInfo, TURKISH_WEEKDAYS_FULL, TURKISH_MONTHS, getShiftThemeClasses } from '../utils';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { 
  Save, 
  AlertTriangle, 
  Shield, 
  CheckCircle, 
  Trash2, 
  Plus, 
  CalendarRange, 
  Ship, 
  Users, 
  Key, 
  Radio, 
  FileText,
  Bookmark,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ActiveShiftLogProps {
  selectedDate: Date;
  log: ShiftLog | undefined;
  onSave: () => void;
  theme: ThemeType;
}

const QUICK_PORT_TEMPLATES = [
  { icon: "⚓", text: "Rıhtım & palamar bölgesi yanaşma emniyeti kontrol edildi, durum normal." },
  { icon: "🏗️", text: "Gantry vinçler ve konteyner sahası çevre emniyeti sağlandı." },
  { icon: "🚛", text: "Kantar tır giriş kapısı evrak, plaka ve mühür kontrolü yapıldı." },
  { icon: "🚢", text: "Yanaşan gemi mürettebatının liman giriş/çıkış izin vizeleri kontrol edildi." },
  { icon: "🛂", text: "ISPS Code Seviye güvenlik standartlarında çevre taraması tamamlandı." },
  { icon: "💡", text: "Liman projektörleri ve CCTV kameraları faal ve temiz olarak teyit edildi." },
  { icon: "🚪", text: "Gümrüklü saha kapıları ve gümrük mühürleri kontrol edildi, ihlal saptanmadı." },
  { icon: "📦", text: "Tehlikeli madde (IMDG) istif alanı sızıntı/emniyet taraması yapıldı." }
];

export default function ActiveShiftLog({ selectedDate, log, onSave, theme }: ActiveShiftLogProps) {
  const dateStr = getLocalDateString(selectedDate);
  const baseShift = getShiftForDate(selectedDate);
  const activeShift = getShiftDisplayInfo(selectedDate, log?.overrideShift || null);
  const activeShiftClasses = getShiftThemeClasses(activeShift.type, theme);

  // States
  const [activeTab, setActiveTab] = useState<'journal' | 'handover'>('journal');
  const [note, setNote] = useState('');
  const [overrideShift, setOverrideShift] = useState<ShiftType | 'default'>('default');
  const [incidents, setIncidents] = useState<string[]>([]);
  const [newIncident, setNewIncident] = useState('');
  const [ispsLevel, setIspsLevel] = useState<1 | 2 | 3>(1);

  // Handover state
  const [outgoingOfficer, setOutgoingOfficer] = useState('');
  const [incomingOfficer, setIncomingOfficer] = useState('');
  const [radioStatus, setRadioStatus] = useState('3 Telsiz, 2 El Feneri eksiksiz ve şarjda teslim alındı.');
  const [keysOk, setKeysOk] = useState(true);
  const [generalHandoverStatus, setGeneralHandoverStatus] = useState('Liman genelinde olağanüstü bir durum bulunmuyor.');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state with selectedDate / log
  useEffect(() => {
    setNote(log?.note || '');
    setOverrideShift(log?.overrideShift || 'default');
    setIncidents(log?.incidents || []);
    setIspsLevel(log?.ispsLevel || 1);
    
    // Sync Handover info
    setOutgoingOfficer(log?.handover?.outgoingOfficer || '');
    setIncomingOfficer(log?.handover?.incomingOfficer || '');
    setRadioStatus(log?.handover?.radioStatus || '3 Telsiz, 2 El Feneri eksiksiz ve şarjda teslim alındı.');
    setKeysOk(log?.handover?.keysOk !== undefined ? log.handover.keysOk : true);
    setGeneralHandoverStatus(log?.handover?.generalStatus || 'Liman genelinde olağanüstü bir durum bulunmuyor.');

    setNewIncident('');
    setSaveSuccess(false);
  }, [selectedDate, log]);

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const shiftDocRef = doc(db, 'shifts', dateStr);
      
      const isDefault = overrideShift === 'default';
      const hasNote = note.trim().length > 0;
      const hasIncidents = incidents.length > 0;
      
      // Handover validation or presence check
      const hasHandover = outgoingOfficer.trim().length > 0 || incomingOfficer.trim().length > 0;

      if (isDefault && !hasNote && !hasIncidents && !hasHandover && ispsLevel === 1) {
        // If everything is empty, delete document to clean up database
        await deleteDoc(shiftDocRef);
      } else {
        const payload: ShiftLog = {
          date: dateStr,
          note: note.trim(),
          overrideShift: isDefault ? null : (overrideShift as ShiftType),
          incidents: incidents,
          ispsLevel: ispsLevel,
          updatedAt: new Date().toISOString()
        };

        if (hasHandover) {
          payload.handover = {
            outgoingOfficer: outgoingOfficer.trim(),
            incomingOfficer: incomingOfficer.trim(),
            radioStatus: radioStatus.trim(),
            keysOk: keysOk,
            generalStatus: generalHandoverStatus.trim()
          };
        }
        
        await setDoc(shiftDocRef, payload);
      }
      
      setSaveSuccess(true);
      onSave();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Nöbet kaydedilemedi:', error);
      alert('Kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddIncident = (text: string) => {
    const formattedText = text.trim();
    if (formattedText.length === 0) return;
    setIncidents(prev => [...prev, formattedText]);
    setNewIncident('');
  };

  const handleRemoveIncident = (index: number) => {
    setIncidents(incidents.filter((_, i) => i !== index));
  };

  const formatSelectedDate = () => {
    const day = selectedDate.getDate();
    const month = TURKISH_MONTHS[selectedDate.getMonth()];
    const year = selectedDate.getFullYear();
    const weekday = TURKISH_WEEKDAYS_FULL[(selectedDate.getDay() + 6) % 7];
    return `${day} ${month} ${year}, ${weekday}`;
  };

  // Quick Template Helper Appender
  const handleApplyTemplate = (templateText: string) => {
    let textToAppend = templateText;
    if (templateText.includes("ISPS Code Seviye")) {
      textToAppend = templateText.replace("ISPS Code Seviye", `ISPS Code Seviye ${ispsLevel}`);
    }
    // Get hours/minutes
    const d = new Date();
    const hourPrefix = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    handleAddIncident(`${hourPrefix} - ${textToAppend}`);
  };

  // Theme styling definitions
  const containerClass = theme === 'dark'
    ? 'bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-full gap-5 text-slate-100'
    : 'bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col h-full gap-5 text-slate-800';

  const labelClass = `text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${theme === 'light' ? 'text-slate-500' : 'text-indigo-200'}`;
  const subtextClass = `text-[11px] font-medium ${theme === 'light' ? 'text-slate-400' : 'text-slate-400'}`;

  const inputClass = theme === 'dark'
    ? 'w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-semibold text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-slate-950/80 transition-all'
    : 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 focus:bg-white transition-all';

  const incidentRowClass = theme === 'dark'
    ? 'flex items-center justify-between gap-2 p-2 bg-slate-950 border border-slate-800/80 rounded-lg text-xs font-semibold text-slate-300'
    : 'flex items-center justify-between gap-2 p-2 bg-slate-50 border border-slate-100 rounded-lg text-xs font-semibold text-slate-600';

  const adviceBoxClass = theme === 'dark'
    ? 'p-4 rounded-xl border border-dashed flex items-start gap-3 bg-slate-950/40 border-slate-800 text-slate-300'
    : 'p-4 rounded-xl border border-dashed flex items-start gap-3 bg-slate-50 border-slate-200 text-slate-600';

  const tabButtonClass = (tab: 'journal' | 'handover') => {
    const isActive = activeTab === tab;
    if (theme === 'dark') {
      return `flex-1 py-2 rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-xs' 
          : 'bg-slate-950/40 border border-slate-800/80 text-slate-400 hover:text-slate-200'
      }`;
    } else {
      return `flex-1 py-2 rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-xs' 
          : 'bg-slate-100 text-slate-500 hover:text-slate-800'
      }`;
    }
  };

  const titleColor = theme === 'light' ? 'text-slate-800' : 'text-white';

  return (
    <div className={`${containerClass} theme-transition`} id="shift-log-editor">
      {/* Date and Shift Card */}
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Seçilen Tarih</span>
            <h3 className={`font-black ${titleColor} text-sm md:text-base leading-tight mt-0.5`}>{formatSelectedDate()}</h3>
          </div>
          <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shrink-0 ${activeShiftClasses.bg} ${activeShiftClasses.border} ${activeShiftClasses.text}`}>
            {activeShift.label}
          </span>
        </div>

        {/* Informative advice based on shift type */}
        <div className={adviceBoxClass}>
          <Shield className="w-5 h-5 shrink-0 mt-0.5 text-indigo-400" />
          <div className="text-[11px] font-medium leading-relaxed">
            {activeShift.type === 'gunduz' && "⚓ Liman Gündüz Vardiyası: Tır giriş kapısı (Kantar), palamar alanları ve ISPS güvenlik kontrolleri sıklaştırılmalıdır."}
            {activeShift.type === 'gece' && "🚢 Liman Gece Vardiyası: Gemi yanaşma alanları projektör aydınlatması, kapı kilit mühürleri ve telsiz kontrolleri aktiftir."}
            {activeShift.type === 'izin' && "☕ Bugün İzin Gününüz! Göreviniz bulunmamaktadır. İyi dinlenmeler dileriz."}
            {activeShift.type === 'ek_gunduz' && "⚓ Ek Gündüz Vardiyası: Ekstra operasyonlar ve yoğunluk için liman saha devriyesi arttırılmalıdır."}
            {activeShift.type === 'ek_gece' && "🚢 Ek Gece Vardiyası: Gece tır girişleri ve rıhtım çevre güvenlik hatları hassasiyetle taranmalıdır."}
          </div>
        </div>
      </div>

      {/* ISPS Security Level Selector */}
      <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400">
          <Ship className="w-4 h-4" />
          <div>
            <div>Liman ISPS Seviyesi</div>
            <div className="text-[9px] text-slate-400 font-medium font-sans">Uluslararası Liman Emniyeti</div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {([1, 2, 3] as const).map((lvl) => {
            const isSelected = ispsLevel === lvl;
            const lvlColors = lvl === 1 
              ? 'bg-emerald-500 text-white' 
              : lvl === 2 
                ? 'bg-amber-500 text-white' 
                : 'bg-rose-600 text-white animate-pulse';
            
            return (
              <button
                key={lvl}
                onClick={() => setIspsLevel(lvl)}
                className={`w-7 h-7 rounded-lg text-xs font-black transition-all flex items-center justify-center cursor-pointer ${
                  isSelected ? lvlColors : 'bg-slate-500/10 text-slate-400 hover:bg-slate-500/20'
                }`}
                title={`ISPS Seviye ${lvl}`}
              >
                S{lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Tabs (Journal & Handover) */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-500/5 border border-slate-500/10">
        <button
          onClick={() => setActiveTab('journal')}
          className={tabButtonClass('journal')}
        >
          <FileText className="w-3.5 h-3.5 inline mr-1" />
          Vardiya Raporu
        </button>
        <button
          onClick={() => setActiveTab('handover')}
          className={tabButtonClass('handover')}
        >
          <Users className="w-3.5 h-3.5 inline mr-1" />
          Nöbet Devir-Teslim
        </button>
      </div>

      {/* Tabs Content */}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-[360px] pr-1">
        {activeTab === 'journal' ? (
          /* JOURNAL TAB Content */
          <>
            {/* Vardiya Değişimi / Override */}
            <div className="flex flex-col gap-1.5">
              <label className={labelClass}>
                <CalendarRange className="w-3.5 h-3.5 text-indigo-400" />
                Vardiya Durumunu Ayarla
              </label>
              <select
                value={overrideShift}
                onChange={(e) => setOverrideShift(e.target.value as ShiftType | 'default')}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="default">Varsayılan Çevrim ({baseShift.label === 'Gündüz 1' || baseShift.label === 'Gündüz 2' ? 'Gündüz' : baseShift.label === 'Gece 1' || baseShift.label === 'Gece 2' ? 'Gece' : 'İzin'})</option>
                <option value="gunduz">Gündüz Vardiyası</option>
                <option value="gece">Gece Nöbeti</option>
                <option value="izin">İzin Günü</option>
                <option value="ek_gunduz">Ek Gündüz Vardiyası</option>
                <option value="ek_gece">Ek Gece Nöbeti</option>
              </select>
            </div>

            {/* Quick Patrol Templates (Hızlı Devriye) */}
            <div className="flex flex-col gap-1.5">
              <label className={labelClass}>
                <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
                Hızlı Liman Devriye Şablonları
              </label>
              <p className={subtextClass}>Sık kullanılan port kontrollerini tek tıklamayla ekleyin.</p>
              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_PORT_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyTemplate(tmpl.text)}
                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold text-left truncate transition-all cursor-pointer flex items-center gap-1.5 ${
                      theme === 'dark' 
                        ? 'bg-slate-950/40 border-slate-800/80 hover:bg-indigo-500/10 text-slate-300' 
                        : 'bg-slate-50 border-slate-200 hover:bg-indigo-50 text-slate-700'
                    }`}
                    title={tmpl.text}
                  >
                    <span className="shrink-0">{tmpl.icon}</span>
                    <span className="truncate">{tmpl.text.split("kontrol")[0].split("sağlandı")[0].split("yapıldı")[0].split("vizeleri")[0] || tmpl.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Devriye Raporları / Olaylar */}
            <div className="flex flex-col gap-2">
              <label className={labelClass}>
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
                Aktif Devriye & Olay Logu
              </label>

              {/* Add Incident Form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newIncident}
                  onChange={(e) => setNewIncident(e.target.value)}
                  placeholder="Örn: 08:30 - Rıhtım palamar sahası temizlendi."
                  className={inputClass}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddIncident(newIncident);
                    }
                  }}
                />
                <button
                  onClick={() => handleAddIncident(newIncident)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center shrink-0"
                >
                  Ekle
                </button>
              </div>

              {/* Incident List */}
              <div className="flex flex-col gap-1.5 max-h-[110px] overflow-y-auto pr-1">
                {incidents.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic py-1 text-center">Henüz devriye kaydı girilmedi. Yukarıdan şablonları veya elinizle ekleyin.</p>
                ) : (
                  incidents.map((inc, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={incidentRowClass}
                    >
                      <span className="break-all leading-tight">{inc}</span>
                      <button
                        onClick={() => handleRemoveIncident(index)}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Vardiya Notları */}
            <div className="flex flex-col gap-1.5">
              <label className={labelClass}>
                Ek Vardiya Notu
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Genel operasyonel detaylar, gemi yanaşma programları vb..."
                className={`${inputClass} h-16 resize-none`}
              />
            </div>
          </>
        ) : (
          /* HANDOVER TAB Content */
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Nöbeti Devreden Sorumlu</label>
                <input
                  type="text"
                  value={outgoingOfficer}
                  onChange={(e) => setOutgoingOfficer(e.target.value)}
                  placeholder="Gözcü Sicil Adı"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Nöbeti Devralan Sorumlu</label>
                <input
                  type="text"
                  value={incomingOfficer}
                  onChange={(e) => setIncomingOfficer(e.target.value)}
                  placeholder="Nöbetçi Sicil Adı"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Telsiz & Teçhizat Durumu</label>
              <div className="relative">
                <Radio className="absolute left-3 top-2.5 w-3.5 h-3.5 text-indigo-400" />
                <input
                  type="text"
                  value={radioStatus}
                  onChange={(e) => setRadioStatus(e.target.value)}
                  className={`${inputClass} pl-8`}
                />
              </div>
            </div>

            {/* Checkbox for Keys and Cards custody */}
            <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer select-none ${
              keysOk 
                ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                : 'bg-rose-500/5 border-rose-500/20 text-rose-400'
            }`}>
              <input
                type="checkbox"
                checked={keysOk}
                onChange={(e) => setKeysOk(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 cursor-pointer shrink-0"
              />
              <div className="flex-1">
                <div className="text-[11px] font-extrabold flex items-center gap-1">
                  <Key className="w-3.5 h-3.5" />
                  Rıhtım & Kantar Giriş Anahtarları Eksiksiz Teslim Edildi
                </div>
              </div>
            </label>

            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Açık Talimatlar ve Gemi Beklenti Notları</label>
              <textarea
                value={generalHandoverStatus}
                onChange={(e) => setGeneralHandoverStatus(e.target.value)}
                placeholder="Örn: Gece rıhtıma yanaşacak kuru yük gemisi için palamar ekibi hazır edilecek."
                className={`${inputClass} h-20 resize-none`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-auto pt-3 border-t border-slate-500/10">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs shadow-xs cursor-pointer disabled:opacity-50"
          id="save-shift-btn"
        >
          {saving ? 'Kaydediliyor...' : 'Tüm Değişiklikleri Kaydet'}
          <Save className="w-4 h-4" />
        </button>
        
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-3 py-2 rounded-xl border border-emerald-500/20 text-xs font-bold shrink-0"
            id="save-success-badge"
          >
            <CheckCircle className="w-4 h-4" />
            Başarılı
          </motion.div>
        )}
      </div>
    </div>
  );
}
