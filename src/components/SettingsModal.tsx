/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Settings, Sliders, Bell, Globe, HelpCircle, Volume2, Info } from "lucide-react";
import { PRAYER_CITIES } from "../utils/prayerTimes";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cityKey: string;
  setCityKey: (key: string) => void;
  isHanafiy: boolean;
  setIsHanafiy: (val: boolean) => void;
  hijriOffset: number;
  setHijriOffset: (val: number) => void;
  is24Hour: boolean;
  setIs24Hour: (val: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (val: boolean) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  cityKey,
  setCityKey,
  isHanafiy,
  setIsHanafiy,
  hijriOffset,
  setHijriOffset,
  is24Hour,
  setIs24Hour,
  notificationsEnabled,
  setNotificationsEnabled
}: SettingsModalProps) {
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  if (!isOpen) return null;

  // Synthesize a beautiful zen sound using Web Audio API to test notification alert
  const playTestAlert = () => {
    if (isPlayingTest) return;
    setIsPlayingTest(true);

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Beautiful layered chords to make a peaceful bell chime
      const freqs = [329.63, 440.00, 554.37, 659.25]; // E4, A4, C#5, E5 (A Major harmony)
      
      freqs.forEach((f, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, audioCtx.currentTime);
        
        // Stagger entrance slightly for arpeggio bell effect
        const delay = index * 0.15;
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 1.8);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 2);
      });

      setTimeout(() => {
        setIsPlayingTest(false);
      }, 2000);
    } catch (e) {
      setIsPlayingTest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-outline-variant flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant bg-surface-container-low">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-secondary" />
            <h3 className="font-headline-md text-secondary font-bold">Sozlamalar va Moslashtirish</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          
          {/* 1. Location Settings */}
          <div className="flex flex-col gap-sm border-b border-surface-container pb-md">
            <div className="flex items-center gap-2 text-secondary font-bold text-sm uppercase tracking-wider">
              <Globe className="w-4 h-4" />
              <span>Hudud / Shahar</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-1">Hozirgi joylashuvingizni tanlang. Namoz vaqtlari avtomatik moslashtiriladi.</p>
            <select
              value={cityKey}
              onChange={(e) => setCityKey(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant text-on-surface text-sm font-medium focus:outline-none focus:border-secondary"
            >
              {PRAYER_CITIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name} {c.offsetMinutes !== 0 ? `(${c.offsetMinutes > 0 ? "+" : ""}${c.offsetMinutes} daqiqa)` : " (Standart)"}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Jurisprudence (Asr School) */}
          <div className="flex flex-col gap-sm border-b border-surface-container pb-md">
            <div className="flex items-center gap-2 text-secondary font-bold text-sm uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>Mazhab (Asr namozi vaqti)</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-1">
              Asr namozi vaqtini aniqlash maktabini tanlang. O'zbekistonda ko'p hollarda Hanafiy mazhabi qo'llaniladi.
            </p>
            
            <div className="grid grid-cols-2 gap-sm mt-1">
              <button
                type="button"
                onClick={() => setIsHanafiy(true)}
                className={`py-2 px-4 rounded-lg border font-semibold text-xs uppercase tracking-wider transition-all ${
                  isHanafiy 
                    ? "bg-secondary-container text-on-secondary-container border-secondary" 
                    : "bg-surface border-outline-variant hover:border-secondary text-on-surface-variant"
                }`}
              >
                Hanafiy (Ikki soya)
              </button>
              <button
                type="button"
                onClick={() => setIsHanafiy(false)}
                className={`py-2 px-4 rounded-lg border font-semibold text-xs uppercase tracking-wider transition-all ${
                  !isHanafiy 
                    ? "bg-secondary-container text-on-secondary-container border-secondary" 
                    : "bg-surface border-outline-variant hover:border-secondary text-on-surface-variant"
                }`}
              >
                Shofiy / Jafariy (Bir soya)
              </button>
            </div>
          </div>

          {/* 3. Hijri Offset */}
          <div className="flex flex-col gap-sm border-b border-surface-container pb-md">
            <div className="flex items-center gap-2 text-secondary font-bold text-sm uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Hijriy taqvimni moslash</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-1">
              Oy ko'rinishiga qarab Hijriy sanani 1 yoki 2 kunga o'zgartirishingiz mumkin.
            </p>
            
            <div className="flex items-center gap-md mt-1">
              <input 
                type="range" 
                min="-2" 
                max="2" 
                step="1"
                value={hijriOffset}
                onChange={(e) => setHijriOffset(Number(e.target.value))}
                className="flex-1 accent-secondary h-2 bg-surface-container rounded-full"
              />
              <span className="w-16 text-center text-sm font-bold bg-surface-container-high px-2.5 py-1 rounded-lg text-secondary">
                {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset} kun
              </span>
            </div>
          </div>

          {/* 4. Display & Clock settings */}
          <div className="flex flex-col gap-sm border-b border-surface-container pb-md">
            <span className="font-bold text-sm text-secondary uppercase tracking-wider">Soat formati</span>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-on-surface">24 soatlik soat formati</p>
                <p className="text-xs text-on-surface-variant">Vaqtlarni 24h formatida (masalan, 17:15 vs 05:15 PM) ko'rsatish.</p>
              </div>
              <button
                type="button"
                onClick={() => setIs24Hour(!is24Hour)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${
                  is24Hour ? "bg-secondary" : "bg-surface-container-highest"
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-xs transition-transform duration-300 transform ${
                  is24Hour ? "translate-x-6" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>

          {/* 5. Alerts & Notifications */}
          <div className="flex flex-col gap-sm">
            <div className="flex items-center gap-2 text-secondary font-bold text-sm uppercase tracking-wider">
              <Bell className="w-4 h-4" />
              <span>Bildirishnomalar va Tovush</span>
            </div>
            <p className="text-xs text-on-surface-variant -mt-1">
              Namoz vaqti bo'lganda chiroyli muloyim ovozli chashka chalinishini faollashtirish.
            </p>

            <div className="flex items-center justify-between mt-1">
              <span className="text-sm font-medium text-on-surface">Namoz vaqtlari tovushli ogohlantirishi</span>
              <button
                type="button"
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${
                  notificationsEnabled ? "bg-secondary" : "bg-surface-container-highest"
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-xs transition-transform duration-300 transform ${
                  notificationsEnabled ? "translate-x-6" : "translate-x-0"
                }`} />
              </button>
            </div>

            {notificationsEnabled && (
              <div className="flex items-center justify-between p-sm bg-primary-container/40 rounded-lg border border-secondary-container/40 mt-sm animate-fade-in">
                <span className="text-xs text-on-primary-container font-medium">Tovush balandligini sinab ko'ring:</span>
                <button
                  type="button"
                  onClick={playTestAlert}
                  disabled={isPlayingTest}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase bg-secondary text-white hover:bg-opacity-95 disabled:bg-opacity-50 px-3 py-1.5 rounded-lg shadow-xs transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isPlayingTest ? "Chalinmoqda..." : "Sinash"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant flex justify-end gap-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-secondary text-white font-bold text-xs uppercase tracking-wider hover:bg-opacity-95 rounded-lg border border-secondary shadow-xs transition-all"
          >
            Tasdiqlash
          </button>
        </div>
      </div>
    </div>
  );
}
