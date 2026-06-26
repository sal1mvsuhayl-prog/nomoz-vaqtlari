/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { getPrayerTimes, getHijriDate, PRAYER_CITIES } from "../utils/prayerTimes";
import { Calendar, Printer, Download, ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarTabProps {
  cityKey: string;
  cityName: string;
  isHanafiy: boolean;
}

const UZ_MONTHS = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"
];

const WEEKDAYS = [
  "Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"
];

export default function CalendarTab({ cityKey, cityName, isHanafiy }: CalendarTabProps) {
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth()); // 0-indexed

  // Generate days of the selected month
  const daysInMonth = useMemo(() => {
    const date = new Date(selectedYear, selectedMonth, 1);
    const list: Date[] = [];
    while (date.getMonth() === selectedMonth) {
      list.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return list;
  }, [selectedYear, selectedMonth]);

  // Handle month shifts
  const prevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(p => p - 1);
    } else {
      setSelectedMonth(p => p - 1);
    }
  };

  const nextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(p => p + 1);
    } else {
      setSelectedMonth(p => p + 1);
    }
  };

  // Check if a generated date is today
  const isToday = (d: Date) => {
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  };

  // Export current table to CSV
  const handleExportCSV = () => {
    const headers = ["Sana", "Hafta kuni", "Hijriy sana", "Bomdod", "Quyosh", "Peshin", "Asr", "Shom", "Xufton"];
    const rows = daysInMonth.map(date => {
      const pTimes = getPrayerTimes(date, cityKey, isHanafiy);
      const hijri = getHijriDate(date);
      const formattedDate = `${date.getDate()}-${UZ_MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
      const weekdayName = WEEKDAYS[date.getDay()];
      const hijriStr = `${hijri.day} ${hijri.monthName} ${hijri.year}`;
      
      return [
        formattedDate,
        weekdayName,
        hijriStr,
        pTimes.times.bomdod,
        pTimes.times.quyosh,
        pTimes.times.peshin,
        pTimes.times.asr,
        pTimes.times.shom,
        pTimes.times.xufton
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Namoz_Vaqtlari_${cityName}_${UZ_MONTHS[selectedMonth]}_${selectedYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger system print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fade-in max-w-container-max mx-auto px-gutter py-md flex flex-col gap-md print:p-0 print:bg-white">
      {/* Print-only CSS block to hide navigation and only show the calendar sheet */}
      <style>{`
        @media print {
          header, footer, .no-print, button, select {
            display: none !important;
          }
          main, .print\\:p-0 {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }
          .shadow-sm, .rounded-xl, .border {
            border: none !important;
            box-shadow: none !important;
          }
          table {
            border-collapse: collapse !important;
            width: 100% !important;
            font-size: 11px !important;
          }
          th, td {
            border: 1px solid #747873 !important;
            padding: 4px 6px !important;
            text-align: center !important;
          }
          th {
            background-color: #f3f4f5 !important;
            color: #191c1d !important;
          }
          .bg-primary-container\\/30 {
            background-color: transparent !important;
          }
        }
      `}</style>

      {/* Control panel & Month Selection */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-sm bg-surface-container-low p-md rounded-xl border border-outline-variant no-print">
        <div className="flex items-center gap-base">
          <Calendar className="w-5 h-5 text-secondary" />
          <h2 className="font-headline-md text-on-surface font-semibold">Taqvim va Jadval</h2>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-sm">
          <button 
            onClick={prevMonth}
            className="p-2 rounded-full hover:bg-surface-container-high text-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex gap-xs">
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-white border border-outline-variant text-on-surface text-sm font-medium focus:outline-none focus:border-secondary"
            >
              {UZ_MONTHS.map((m, idx) => (
                <option key={idx} value={idx}>{m}</option>
              ))}
            </select>

            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-white border border-outline-variant text-on-surface text-sm font-medium focus:outline-none focus:border-secondary"
            >
              {Array.from({ length: 8 }, (_, i) => 2024 + i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={nextMonth}
            className="p-2 rounded-full hover:bg-surface-container-high text-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-xs">
          <button 
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase bg-white hover:bg-surface-container px-3 py-2 rounded-lg border border-outline-variant text-primary transition-all shadow-xs"
            title="Excel formatida yuklab olish"
          >
            <Download className="w-4 h-4" />
            <span>Yuklab olish</span>
          </button>
          <button 
            onClick={handlePrint}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase bg-secondary text-white hover:bg-opacity-90 px-3 py-2 rounded-lg border border-secondary transition-all shadow-xs"
            title="Suhbatli jadvalni chop etish"
          >
            <Printer className="w-4 h-4" />
            <span>Chop etish</span>
          </button>
        </div>
      </div>

      {/* Main Timetable Sheet */}
      <div className="bg-white rounded-xl border border-outline-variant shadow-sm overflow-hidden p-1 print:p-0">
        <div className="p-4 border-b border-outline-variant text-center print:block hidden">
          <h1 className="font-display text-headline-md font-bold text-secondary">{cityName} Namoz Vaqtlari Jadvallari</h1>
          <p className="text-sm text-on-surface-variant font-medium mt-1">
            Sana: {UZ_MONTHS[selectedMonth]} {selectedYear} | Maktab: {isHanafiy ? "Hanafiy" : "Shofiy/Jafariy"}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant text-xs text-on-surface font-semibold">
                <th className="py-3 px-3 text-center w-12 font-bold">Kuni</th>
                <th className="py-3 px-3 w-32 font-bold">Milodiy Sana</th>
                <th className="py-3 px-3 w-40 font-bold">Hijriy Sana</th>
                <th className="py-3 px-3 text-center font-bold">Bomdod (Sahar)</th>
                <th className="py-3 px-3 text-center font-bold">Quyosh</th>
                <th className="py-3 px-3 text-center font-bold">Peshin</th>
                <th className="py-3 px-3 text-center font-bold">Asr</th>
                <th className="py-3 px-3 text-center font-bold">Shom (Iftor)</th>
                <th className="py-3 px-3 text-center font-bold">Xufton</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant text-sm">
              {daysInMonth.map((date) => {
                const pTimes = getPrayerTimes(date, cityKey, isHanafiy);
                const hijri = getHijriDate(date);
                const current = isToday(date);
                
                return (
                  <tr 
                    key={date.getDate()} 
                    className={`hover:bg-surface-container-low transition-colors ${
                      current ? "bg-primary-container/30 border-l-4 border-secondary font-medium" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center font-mono font-semibold text-primary">
                      {date.getDate()}
                    </td>
                    <td className="py-2.5 px-3 text-on-surface font-medium">
                      {date.getDate()}-{UZ_MONTHS[date.getMonth()].toLowerCase()}, {WEEKDAYS[date.getDay()].toLowerCase()}
                    </td>
                    <td className="py-2.5 px-3 text-on-surface-variant font-mono text-xs">
                      {hijri.day}-{hijri.monthName.toLowerCase()}, {hijri.year}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-on-surface">
                      {pTimes.times.bomdod}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-on-surface-variant">
                      {pTimes.times.quyosh}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-on-surface">
                      {pTimes.times.peshin}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-on-surface">
                      {pTimes.times.asr}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-secondary font-semibold">
                      {pTimes.times.shom}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-on-surface">
                      {pTimes.times.xufton}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center p-base text-xs text-on-surface-variant no-print italic">
        * Ushbu jadval astronomik hisob-kitoblar asosida aniq shakllantirilgan. Hijriy sanalar oy chiqishiga qarab o'zgarishi mumkin.
      </div>
    </div>
  );
}
