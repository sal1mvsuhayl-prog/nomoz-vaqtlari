/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  getPrayerTimes, 
  getHijriDateString, 
  getUzbekDateString, 
  getNextPrayer, 
  PRAYER_CITIES 
} from "./utils/prayerTimes";
import { HIKMATS } from "./utils/hikmats";

import { 
  MapPin, 
  Calendar as CalendarIcon, 
  Sunrise, 
  SunDim, 
  Sun, 
  CloudSun, 
  Sunset, 
  Moon, 
  Compass, 
  ArrowRight, 
  Sparkles,
  Settings,
  Bell,
  Volume2,
  ChevronDown
} from "lucide-react";

import QiblaCompass from "./components/QiblaCompass";
import CalendarTab from "./components/CalendarTab";
import DuoGuideTab from "./components/DuoGuideTab";
import SettingsModal from "./components/SettingsModal";

export default function App() {
  // --- Persistent & Local States ---
  const [activeTab, setActiveTab] = useState<"home" | "calendar" | "duas">("home");
  const [cityKey, setCityKey] = useState("tashkent");
  const [isHanafiy, setIsHanafiy] = useState(true);
  const [hijriOffset, setHijriOffset] = useState(0);
  const [is24Hour, setIs24Hour] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  
  // Modals
  const [isCompassOpen, setIsCompassOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);

  // Time & Hikmats
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hikmatIndex, setHikmatIndex] = useState(0);
  const [hikmatFade, setHikmatFade] = useState(true);

  const prevMinuteRef = useRef<number>(-1);

  // --- Real-time Clock Effect ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Check if a prayer time has just been reached (minute changes)
      const currentMin = now.getMinutes();
      if (prevMinuteRef.current !== currentMin) {
        prevMinuteRef.current = currentMin;
        checkPrayerTimeReached(now);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [cityKey, isHanafiy, notificationsEnabled]);

  // --- Calculations ---
  const prayerData = getPrayerTimes(currentTime, cityKey, isHanafiy);
  const nextPrayer = getNextPrayer(currentTime, prayerData);

  const selectedCityName = prayerData.city;
  const gregorianDateStr = getUzbekDateString(currentTime);
  const hijriDateStr = getHijriDateString(currentTime, hijriOffset);

  // Countdown calculations
  const [countdownStr, setCountdownStr] = useState("00:00:00");
  const [progressPercent, setProgressPercent] = useState(66);

  useEffect(() => {
    const targetMs = nextPrayer.targetDate.getTime();
    const prevMs = nextPrayer.prevDate.getTime();
    const currentMs = currentTime.getTime();

    const diffMs = targetMs - currentMs;

    if (diffMs > 0) {
      const totalSecs = Math.floor(diffMs / 1000);
      const h = Math.floor(totalSecs / 3600);
      const m = Math.floor((totalSecs % 3600) / 60);
      const s = totalSecs % 60;
      setCountdownStr(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      );

      // Calculate progress between previous prayer and next prayer
      const totalInterval = targetMs - prevMs;
      const elapsed = currentMs - prevMs;
      if (totalInterval > 0 && elapsed > 0) {
        const ratio = (elapsed / totalInterval) * 100;
        setProgressPercent(Math.max(5, Math.min(95, ratio)));
      } else {
        setProgressPercent(50);
      }
    } else {
      setCountdownStr("00:00:00");
      setProgressPercent(100);
    }
  }, [currentTime, nextPrayer]);

  // --- Alarm Sound Trigger ---
  const checkPrayerTimeReached = (now: Date) => {
    if (!notificationsEnabled) return;

    const formatTime = (d: Date) => {
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };

    const nowStr = formatTime(now);
    const { times } = prayerData;

    // Check if current hour:minute matches any of the prayer times
    const matched = Object.entries(times).find(([key, val]) => val === nowStr);
    if (matched) {
      triggerPeacefulBellChime(matched[0]);
    }
  };

  const triggerPeacefulBellChime = (prayerName: string) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const freqs = [329.63, 440.00, 554.37, 659.25]; // A Major beautiful harmony
      
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, audioCtx.currentTime);
        const delay = idx * 0.12;
        
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 2.5);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 3.0);
      });
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  // --- Interactive Hikmat Cycler ---
  const handleHikmatClick = () => {
    setHikmatFade(false);
    setTimeout(() => {
      setHikmatIndex(prev => (prev + 1) % HIKMATS.length);
      setHikmatFade(true);
    }, 200);
  };

  return (
    <div className="text-on-surface bg-background min-h-screen flex flex-col justify-between select-none">
      
      {/* 1. Header / TopAppBar */}
      <header className="bg-surface border-b border-outline-variant w-full top-0 sticky z-40 shadow-xs print:hidden">
        <div className="flex justify-between items-center px-gutter py-sm max-w-container-max mx-auto relative">
          
          {/* Interactive City Selector Header */}
          <div className="relative">
            <button 
              onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
              className="flex items-center gap-base hover:bg-surface-container-low px-3 py-1.5 rounded-xl transition-all cursor-pointer group"
            >
              <MapPin className="w-5 h-5 text-secondary group-hover:scale-110 transition-transform" />
              <h1 className="font-display text-headline-md font-semibold text-secondary flex items-center gap-1">
                {selectedCityName}, O'zbekiston
                <ChevronDown className="w-4 h-4 text-secondary shrink-0 transition-transform group-hover:translate-y-0.5" />
              </h1>
            </button>

            {/* Quick dropdown for city switcher */}
            {cityDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setCityDropdownOpen(false)}
                />
                <div className="absolute left-3 mt-2 w-56 rounded-xl bg-white border border-outline-variant shadow-lg z-50 overflow-hidden py-1 animate-fade-in">
                  <span className="px-4 py-2 block text-[10px] font-bold text-primary uppercase border-b border-surface-container mb-1">
                    Shaharni tanlang
                  </span>
                  <div className="max-h-60 overflow-y-auto">
                    {PRAYER_CITIES.map((c) => (
                      <button
                        key={c.key}
                        onClick={() => {
                          setCityKey(c.key);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm font-medium transition-colors hover:bg-primary-container hover:text-secondary ${
                          cityKey === c.key ? "bg-primary-container text-secondary font-bold" : "text-on-surface"
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-md">
            <nav className="hidden md:flex gap-lg items-center">
              <button 
                onClick={() => setActiveTab("home")}
                className={`font-label-md font-bold transition-all py-2 cursor-pointer ${
                  activeTab === "home" 
                    ? "text-secondary border-b-2 border-secondary" 
                    : "text-on-surface-variant hover:text-secondary"
                }`}
              >
                Bosh sahifa
              </button>
              <button 
                onClick={() => setActiveTab("calendar")}
                className={`font-label-md font-bold transition-all py-2 cursor-pointer ${
                  activeTab === "calendar" 
                    ? "text-secondary border-b-2 border-secondary" 
                    : "text-on-surface-variant hover:text-secondary"
                }`}
              >
                Taqvim
              </button>
              <button 
                onClick={() => setActiveTab("duas")}
                className={`font-label-md font-bold transition-all py-2 cursor-pointer ${
                  activeTab === "duas" 
                    ? "text-secondary border-b-2 border-secondary" 
                    : "text-on-surface-variant hover:text-secondary"
                }`}
              >
                Duo qo'llanma
              </button>
            </nav>

            {/* Quick access button */}
            <button 
              onClick={() => setActiveTab("calendar")}
              className="p-2.5 rounded-full hover:bg-secondary-container text-primary transition-colors cursor-pointer"
              title="Taqvimni ochish"
            >
              <CalendarIcon className="w-5 h-5 text-secondary" />
            </button>

            {/* Quick settings gear button */}
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 rounded-full hover:bg-surface-container-high text-primary transition-colors cursor-pointer"
              title="Sozlamalarni ochish"
            >
              <Settings className="w-5 h-5 text-secondary" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main content router */}
      <main className="flex-1 max-w-container-max mx-auto w-full">
        
        {/* HOME VIEW ("Bosh sahifa") */}
        {activeTab === "home" && (
          <div className="px-gutter pt-lg pb-xl flex flex-col gap-xl">
            
            {/* Hero Section: Current Status */}
            <section className="grid grid-cols-1 md:grid-cols-12 gap-lg items-center fade-in">
              <div className="md:col-span-7">
                <div className="mb-sm">
                  <span className="font-label-md text-secondary uppercase tracking-widest font-bold">Hozirgi vaqt</span>
                  <h2 className="font-display text-display block mt-xs text-on-surface font-semibold" id="current-time">
                    {currentTime.toLocaleTimeString("uz-UZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: !is24Hour
                    })}
                  </h2>
                </div>
                <div className="mb-md">
                  <p className="font-body-lg text-on-surface-variant font-medium">
                    {gregorianDateStr} ({hijriDateStr})
                  </p>
                </div>
                
                {/* Countdown Card Widget */}
                <div className="p-lg bg-surface-container-low rounded-xl border border-outline-variant flex flex-col gap-md">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="font-label-sm text-primary uppercase font-bold tracking-wider">Keyingi namoz</span>
                      <h3 className="font-headline-lg text-secondary capitalize font-bold">
                        {nextPrayer.label}ga
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="font-headline-lg text-on-surface font-mono font-bold" id="countdown">
                        {countdownStr}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1 bg-primary-container rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${progressPercent}%` }}
                      className="h-full bg-secondary transition-all duration-1000 ease-out" 
                      id="progress-bar"
                    />
                  </div>
                </div>
              </div>

              {/* Right side Mosque image block */}
              <div className="md:col-span-5 relative h-80 md:h-full min-h-[320px] rounded-xl overflow-hidden group shadow-sm">
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0kTfOORSIqXmc4_5S9DG8fIgPI5k6oFpSFfXEjJ_cjcq4sniJ7LtPI0zKzb011loE3_8XOb2WlUaLqbydcSePelBIq_r5gAvzmJwisTZC9RNkAhTydCneQ1kjuNjbQraVTada3rZiCLi0rZatECf5iMIYocRJYIEMsPdH8ciT8iecKSdmzb5ffhvhVQp3alhJNhGECws_WajsvWnyToYxW2vwI9sFoe0ZvC80f-bRyve1wgRQeJwWp-r6EJMmGTATu184i6cUoAnN')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-md left-md text-white">
                  <p className="font-label-sm uppercase tracking-wider opacity-90 font-bold">Minor Masjidi</p>
                  <p className="font-body-md font-semibold">{selectedCityName}, O'zbekiston</p>
                </div>
              </div>
            </section>

            {/* Prayer Grid */}
            <section className="fade-in" style={{ animationDelay: "0.2s" }}>
              <div className="flex justify-between items-center mb-md">
                <h2 className="font-headline-md text-on-surface font-semibold">Bugungi namoz vaqtlari</h2>
                <div className="flex gap-xs">
                  {/* Clickable Hanafi badge toggles jurisprudence */}
                  <button 
                    onClick={() => setIsHanafiy(!isHanafiy)}
                    className="inline-flex items-center px-4 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm font-bold cursor-pointer transition-transform hover:scale-105 shadow-xs"
                  >
                    {isHanafiy ? "Hanafiy" : "Shofiy/Jafariy"}
                  </button>
                </div>
              </div>

              {/* 6 Grid Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-md">
                
                {/* Bomdod */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm ${
                  nextPrayer.key === "bomdod" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "bomdod" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <Sunrise className={`w-8 h-8 ${nextPrayer.key === "bomdod" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "bomdod" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Bomdod</span>
                  <span className={`font-headline-md ${nextPrayer.key === "bomdod" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.bomdod}</span>
                  <span className="px-2.5 py-0.5 rounded-sm bg-surface-variant text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Saharlik</span>
                </div>

                {/* Quyosh */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm ${
                  nextPrayer.key === "quyosh" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "quyosh" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <SunDim className={`w-8 h-8 ${nextPrayer.key === "quyosh" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "quyosh" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Quyosh</span>
                  <span className={`font-headline-md ${nextPrayer.key === "quyosh" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.quyosh}</span>
                  <span className="px-2.5 py-0.5 rounded-sm bg-error-container text-[10px] font-bold text-on-error-container uppercase tracking-wider">Makruh</span>
                </div>

                {/* Peshin */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm ${
                  nextPrayer.key === "peshin" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "peshin" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <Sun className={`w-8 h-8 ${nextPrayer.key === "peshin" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "peshin" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Peshin</span>
                  <span className={`font-headline-md ${nextPrayer.key === "peshin" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.peshin}</span>
                  <span className="px-2.5 py-0.5 rounded-sm bg-secondary-container text-[10px] font-bold text-on-secondary-container uppercase tracking-wider">Sunnat</span>
                </div>

                {/* Asr */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm relative ${
                  nextPrayer.key === "asr" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "asr" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <CloudSun className={`w-8 h-8 ${nextPrayer.key === "asr" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "asr" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Asr</span>
                  <span className={`font-headline-md ${nextPrayer.key === "asr" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.asr}</span>
                  <span className={`px-2.5 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider ${
                    nextPrayer.key === "asr" ? "bg-white text-secondary" : "bg-surface-variant text-on-surface-variant"
                  }`}>Hozir</span>
                </div>

                {/* Shom */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm ${
                  nextPrayer.key === "shom" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "shom" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <Sunset className={`w-8 h-8 ${nextPrayer.key === "shom" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "shom" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Shom</span>
                  <span className={`font-headline-md ${nextPrayer.key === "shom" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.shom}</span>
                  <span className="px-2.5 py-0.5 rounded-sm bg-surface-variant text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Iftorlik</span>
                </div>

                {/* Xufton */}
                <div className={`p-md rounded-xl flex flex-col items-center text-center gap-sm ${
                  nextPrayer.key === "xufton" ? "active-prayer-card" : "prayer-card bg-surface-container-lowest"
                }`}>
                  {nextPrayer.key === "xufton" && (
                    <div className="absolute -top-2 px-3 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">Keyingi</div>
                  )}
                  <Moon className={`w-8 h-8 ${nextPrayer.key === "xufton" ? "text-secondary" : "text-primary"}`} />
                  <span className={`font-label-md ${nextPrayer.key === "xufton" ? "text-secondary font-bold" : "text-on-surface-variant"}`}>Xufton</span>
                  <span className={`font-headline-md ${nextPrayer.key === "xufton" ? "text-secondary font-bold" : "text-on-surface"}`}>{prayerData.times.xufton}</span>
                  <span className="px-2.5 py-0.5 rounded-sm bg-surface-variant text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Farz</span>
                </div>

              </div>
            </section>

            {/* Extra Info Section: Qibla & Hikmat */}
            <section className="mt-xl grid grid-cols-1 md:grid-cols-2 gap-lg fade-in" style={{ animationDelay: "0.4s" }}>
              
              {/* Qibla Indicator Card */}
              <div className="bg-surface-container-high rounded-xl p-lg flex items-center gap-lg border border-outline-variant shadow-xs">
                <div className="bg-white p-4 rounded-full shadow-sm text-secondary shrink-0">
                  <Compass className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="font-headline-md text-on-surface font-semibold">Qibla yo'nalishi</h3>
                  <p className="font-body-md text-on-surface-variant mt-xs">
                    {selectedCityName} uchun: {PRAYER_CITIES.find(c => c.key === cityKey)?.lat ? (
                      cityKey === "tashkent" ? "254.4° G'arbiy-Janub" :
                      cityKey === "samarkand" ? "256.1° G'arbiy-Janub" :
                      cityKey === "bukhara" ? "258.2° G'arbiy-Janub" :
                      cityKey === "khiva" ? "261.4° G'arbiy-Janub" :
                      cityKey === "andijan" ? "251.8° G'arbiy-Janub" :
                      cityKey === "namangan" ? "252.3° G'arbiy-Janub" :
                      cityKey === "fergana" ? "252.1° G'arbiy-Janub" :
                      cityKey === "qarshi" ? "257.5° G'arbiy-Janub" :
                      cityKey === "nukus" ? "262.2° G'arbiy-Janub" : "256.8° G'arbiy-Janub"
                    ) : "254.4° G'arbiy-Janub"}
                  </p>
                  <button 
                    onClick={() => setIsCompassOpen(true)}
                    className="inline-flex items-center gap-xs font-label-md text-secondary mt-sm hover:underline font-bold cursor-pointer"
                  >
                    Kompastni ochish
                    <ArrowRight className="w-4 h-4 text-secondary shrink-0" />
                  </button>
                </div>
              </div>

              {/* Hikmat Card (Interactive cycling on click) */}
              <div 
                onClick={handleHikmatClick}
                className="bg-primary-container rounded-xl p-lg flex items-center gap-lg cursor-pointer border border-secondary-container hover:shadow-md transition-all relative overflow-hidden group select-none"
              >
                <div className="absolute top-2 right-2 p-1 bg-white/20 rounded-full text-secondary opacity-0 group-hover:opacity-100 transition-opacity">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white p-4 rounded-full shadow-sm text-primary shrink-0">
                  <Sparkles className="w-10 h-10 text-secondary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-headline-md text-on-primary-container font-semibold">Kunlik Hikmat</h3>
                  <div className={`transition-opacity duration-200 ${hikmatFade ? "opacity-100" : "opacity-0"}`}>
                    <p className="font-body-md text-on-primary-container italic mt-xs leading-relaxed">
                      "{HIKMATS[hikmatIndex].text}"
                    </p>
                    <span className="text-[11px] uppercase tracking-wider text-on-primary-container font-bold mt-1 block">
                      — {HIKMATS[hikmatIndex].source}
                    </span>
                  </div>
                </div>
              </div>

            </section>
          </div>
        )}

        {/* CALENDAR VIEW ("Taqvim") */}
        {activeTab === "calendar" && (
          <CalendarTab 
            cityKey={cityKey}
            cityName={selectedCityName}
            isHanafiy={isHanafiy}
          />
        )}

        {/* DUAS & GUIDE VIEW ("Duo qo'llanma") */}
        {activeTab === "duas" && (
          <DuoGuideTab />
        )}

      </main>

      {/* 3. Footer */}
      <footer className="bg-surface-container-low border-t border-outline-variant w-full mt-xl print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-center px-gutter py-lg max-w-container-max mx-auto">
          <div className="mb-md md:mb-0 text-center md:text-left">
            <span className="font-display text-label-md font-bold text-secondary uppercase tracking-widest">Spiritual Clarity</span>
            <p className="text-body-md text-on-surface-variant mt-xs">
              © {currentTime.getFullYear()} {selectedCityName} namoz vaqtlari. Barcha huquqlar himoyalangan.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-lg">
            <button 
              onClick={() => setActiveTab("duas")}
              className="font-body-md text-on-surface-variant hover:text-secondary transition-colors cursor-pointer"
            >
              Prayer Guide
            </button>
            <button 
              onClick={() => setIsCompassOpen(true)}
              className="font-body-md text-on-surface-variant hover:text-secondary transition-colors cursor-pointer"
            >
              Qibla Direction
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="font-body-md text-on-surface-variant hover:text-secondary transition-colors cursor-pointer"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>

      {/* 4. MODALS & SLIDE-OVERS */}
      <QiblaCompass 
        isOpen={isCompassOpen}
        onClose={() => setIsCompassOpen(false)}
        cityKey={cityKey}
        cityName={selectedCityName}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        cityKey={cityKey}
        setCityKey={setCityKey}
        isHanafiy={isHanafiy}
        setIsHanafiy={setIsHanafiy}
        hijriOffset={hijriOffset}
        setHijriOffset={setHijriOffset}
        is24Hour={is24Hour}
        setIs24Hour={setIs24Hour}
        notificationsEnabled={notificationsEnabled}
        setNotificationsEnabled={setNotificationsEnabled}
      />

    </div>
  );
}
