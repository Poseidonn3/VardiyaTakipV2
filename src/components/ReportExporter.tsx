import React, { useState } from 'react';
import { ShiftLog, ThemeType } from '../types';
import { getShiftDisplayInfo, getDaysInMonth, TURKISH_MONTHS, getLocalDateString } from '../utils';
import { Download, Printer, FileText, CheckCircle, Ship, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReportExporterProps {
  year: number;
  month: number;
  shiftLogs: Record<string, ShiftLog>;
  theme: ThemeType;
}

export default function ReportExporter({ year, month, shiftLogs, theme }: ReportExporterProps) {
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const days = getDaysInMonth(year, month);
  const monthName = TURKISH_MONTHS[month];

  // Prepare active log list for this month
  const monthlyLogs = days.map(day => {
    const dateStr = getLocalDateString(day);
    const log = shiftLogs[dateStr];
    const shift = getShiftDisplayInfo(day, log?.overrideShift || null);
    return {
      dateStr,
      day,
      shift,
      log
    };
  });

  // Handle Excel CSV Export with UTF-8 BOM
  const handleExportCSV = () => {
    // CSV Header row
    const headers = [
      'Tarih',
      'Haftanın Günü',
      'Vardiya Türü',
      'Çalışılan Saat',
      'ISPS Güvenlik Seviyesi',
      'Nöbeti Devreden',
      'Nöbeti Devralan',
      'Telsiz / Teçhizat Durumu',
      'Anahtar Teslim Onayı',
      'Genel Vardiya Notu',
      'Devriye ve Olay Günlüğü'
    ];

    const rows = monthlyLogs.map(item => {
      const weekday = item.day.toLocaleDateString('tr-TR', { weekday: 'long' });
      const hours = (item.shift.type !== 'izin') ? 12 : 0;
      const isps = item.log?.ispsLevel ? `Seviye ${item.log.ispsLevel}` : 'Seviye 1';
      const handover = item.log?.handover;
      const handoverOut = handover?.outgoingOfficer || '-';
      const handoverIn = handover?.incomingOfficer || '-';
      const radio = handover?.radioStatus || '-';
      const keys = handover?.keysOk ? 'Evet (Eksiksiz)' : 'Hayır / Belirtilmemiş';
      const note = item.log?.note ? item.log.note.replace(/"/g, '""') : '-';
      const incidents = item.log?.incidents && item.log.incidents.length > 0
        ? item.log.incidents.join(' | ').replace(/"/g, '""')
        : 'Sorunsuz devriye.';

      return [
        item.dateStr,
        weekday,
        item.shift.label,
        hours,
        isps,
        handoverOut,
        handoverIn,
        radio,
        keys,
        `"${note}"`,
        `"${incidents}"`
      ];
    });

    // Build CSV content
    const csvContent = "\uFEFF" + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Liman_Guvenlik_Nobet_Raporu_${monthName}_${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const containerClass = theme === 'light'
    ? 'bg-white border border-slate-100 rounded-2xl p-6 shadow-xs text-slate-800'
    : 'bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100';

  const previewPanelClass = theme === 'light'
    ? 'bg-slate-50 border border-slate-200 text-slate-800'
    : 'bg-slate-950 border border-slate-800 text-slate-100';

  return (
    <div className={`${containerClass} theme-transition`} id="report-exporter-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-extrabold flex items-center gap-2 text-base md:text-lg">
            <FileText className="w-5 h-5 text-indigo-500" />
            Liman Güvenlik Raporu ve Çıktı Merkezi
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {monthName} {year} dönemine ait vardiyaları, ISPS kontrollerini ve devir-teslimleri resmi rapor olarak aktarın.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            id="btn-export-csv"
          >
            <Download className="w-4 h-4" />
            Excel (CSV) İndir
          </button>

          <button
            onClick={() => setShowPrintPreview(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            id="btn-open-print"
          >
            <Printer className="w-4 h-4" />
            Yazdır / Resmi PDF Al
          </button>
        </div>
      </div>

      {/* Embedded Print Preview Overlay/Modal */}
      <AnimatePresence>
        {showPrintPreview && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="print-modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white text-slate-900 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Ship className="w-5 h-5 text-indigo-400" />
                  <span className="font-extrabold text-sm md:text-base">Resmi Nöbet Devir-Teslim Rapor Önizleme</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Hemen Yazdır / PDF
                  </button>
                  <button
                    onClick={() => setShowPrintPreview(false)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>
              </div>

              {/* Printable Area Container */}
              <div className="p-8 overflow-y-auto flex-1 bg-white" id="printable-report-area">
                
                {/* Official Report Header */}
                <div className="border-b-2 border-slate-900 pb-5 mb-6 flex items-start justify-between">
                  <div>
                    <h1 className="text-xl font-black uppercase tracking-tight text-slate-950">LİMAN GÜVENLİK DAİRESİ BAŞKANLIĞI</h1>
                    <h2 className="text-sm font-bold text-slate-600 tracking-wider">PORT SECURITY & GUARD PATROL DAILY LOG SHEET</h2>
                    <p className="text-xs text-slate-500 font-medium mt-1">Dönem: {monthName} {year} | Liman ISPS Güvenlik Teyit Formu</p>
                  </div>
                  <div className="text-right border border-slate-300 p-2.5 rounded-lg bg-slate-50">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Döküman No</span>
                    <span className="text-xs font-mono font-bold text-slate-800">PSD-LOG-{year}-{month + 1}</span>
                  </div>
                </div>

                {/* Info and Disclaimer */}
                <div className="grid grid-cols-3 gap-4 mb-6 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div>
                    <span className="font-bold text-slate-500 block">Sorumlu Bölge</span>
                    <span className="font-extrabold text-slate-800">Ana Rıhtım, Gantry Sahası ve Tır Kapısı</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 block">Güvenlik Standardı</span>
                    <span className="font-extrabold text-slate-800">ISPS Code Bölüm-A (Uluslararası Tüzük)</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 block">Vardiya Düzeni</span>
                    <span className="font-extrabold text-slate-800">12 Saatlik Sistem (07:30 - 19:30)</span>
                  </div>
                </div>

                {/* Table data sheet */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-extrabold">
                        <th className="p-2.5 border-r border-slate-200 w-24">Tarih</th>
                        <th className="p-2.5 border-r border-slate-200 w-24">Vardiya</th>
                        <th className="p-2.5 border-r border-slate-200 w-16 text-center">ISPS</th>
                        <th className="p-2.5 border-r border-slate-200">Devir Bilgileri (Devreden / Alan / Teçhizat)</th>
                        <th className="p-2.5">Olaylar ve Devriye Kayıt Notları</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {monthlyLogs.map(item => {
                        const weekday = item.day.toLocaleDateString('tr-TR', { weekday: 'short' });
                        const handover = item.log?.handover;
                        const incidentsList = item.log?.incidents || [];
                        const generalNote = item.log?.note;

                        if (item.shift.type === 'izin' && !generalNote && incidentsList.length === 0) {
                          return null; // Skip empty days to keep the report neat
                        }

                        return (
                          <tr key={item.dateStr} className="hover:bg-slate-50/50 align-top">
                            <td className="p-2.5 border-r border-slate-200 font-bold whitespace-nowrap">
                              {item.dateStr} <span className="text-[10px] text-slate-400 font-semibold">({weekday})</span>
                            </td>
                            <td className="p-2.5 border-r border-slate-200 font-semibold">
                              {item.shift.label}
                            </td>
                            <td className="p-2.5 border-r border-slate-200 text-center font-extrabold">
                              <span className="px-1.5 py-0.5 bg-slate-100 rounded-sm text-[10px]">
                                S{item.log?.ispsLevel || 1}
                              </span>
                            </td>
                            <td className="p-2.5 border-r border-slate-200">
                              {handover ? (
                                <div className="flex flex-col gap-0.5">
                                  <div><span className="text-slate-400 font-semibold">Devreden:</span> <span className="font-bold">{handover.outgoingOfficer || '-'}</span></div>
                                  <div><span className="text-slate-400 font-semibold">Devralan:</span> <span className="font-bold">{handover.incomingOfficer || '-'}</span></div>
                                  <div className="text-[10px] text-slate-500 mt-0.5 leading-tight italic">
                                    {handover.radioStatus} {handover.keysOk ? '• Anahtarlar Tam' : ''}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Vardiya devri işlenmemiş</span>
                              )}
                            </td>
                            <td className="p-2.5">
                              {incidentsList.length > 0 ? (
                                <ul className="list-disc pl-3.5 space-y-0.5 leading-tight mb-1 text-slate-800">
                                  {incidentsList.map((inc, index) => (
                                    <li key={index} className="text-[11px]">{inc}</li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-[10px] text-slate-400 italic block mb-1">Sorunsuz liman devriyesi tamamlandı.</span>
                              )}
                              {generalNote && (
                                <div className="text-[10px] text-indigo-900 bg-indigo-50 border border-indigo-100 p-1.5 rounded mt-1 font-medium leading-normal">
                                  <strong>Not: </strong>{generalNote}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Signature and Approval Area */}
                <div className="grid grid-cols-2 gap-8 mt-12 pt-12 border-t border-slate-300 text-xs">
                  <div className="text-center">
                    <span className="font-extrabold text-slate-500 block mb-12">Liman Güvenlik Amiri (Onay)</span>
                    <div className="w-48 border-b border-slate-400 mx-auto mb-1"></div>
                    <span className="text-[10px] text-slate-400 font-semibold">Kaşe / İmza / Tarih</span>
                  </div>
                  <div className="text-center">
                    <span className="font-extrabold text-slate-500 block mb-12">Nöbetçi Amiri (Kontrol)</span>
                    <div className="w-48 border-b border-slate-400 mx-auto mb-1"></div>
                    <span className="text-[10px] text-slate-400 font-semibold">İmza / Sicil No</span>
                  </div>
                </div>

              </div>

              {/* Modal Footer Controls */}
              <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-200">
                <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Yazıcı ayarlarında arka plan grafiklerini etkinleştirerek renkli yazdırma yapabilirsiniz.
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Resmi Log Dosyası Yazdır
                  </button>
                  <button
                    onClick={() => setShowPrintPreview(false)}
                    className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Geri Dön
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Styled Print styles to ensure only the preview is printed if open */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-modal-overlay, #printable-report-area, #printable-report-area * {
            visibility: visible;
          }
          #print-modal-overlay {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #printable-report-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          header, footer, main, #app-header, #app-footer, #alert-banner, button, select, input, textarea {
            display: none !important;
          }
        }
      `}</style>

    </div>
  );
}
