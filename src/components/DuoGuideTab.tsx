/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { BookOpen, Award, CheckCircle2, Heart, Shield, HelpCircle, Users, Book } from "lucide-react";

interface Duo {
  title: string;
  category: string;
  arabic: string;
  transliteration: string;
  translation: string;
}

const DUAS_DATA: Duo[] = [
  {
    title: "Saharlik duosi (Og'iz yopish niyati)",
    category: "Ro'za duolari",
    arabic: "نَوَيْتُ أَنْ أَصُومَ صَوْمَ شَهْرِ رَمَضَانَ مِنَ الْفَجْرِ إِلَى الْمَغْرِبِ، خَالِصًا لِلَّهِ تَعَالَى.",
    transliteration: "Navaytu an asuma sovma shahri ramazona minal fajri ilal maghribi, xolisan lillahi ta'ala.",
    translation: "Ramazon oyi ro'zasini subhdan to kun botguncha xolis Alloh taolo uchun tutishni niyat qildim."
  },
  {
    title: "Iftorlik duosi (Og'iz ochish duosi)",
    category: "Ro'za duolari",
    arabic: "اللَّهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ، فَاغْفِرْ لِي يَا غَفَّارُ مَا قَدَّمْتُ وَمَا أَخَّرْتُ.",
    transliteration: "Allohumma laka sumtu va bika amantu va 'alayka tavakkaltu va 'ala rizqika aftartu, fag'firli ya g'offaru ma qoddamtu va ma axxortu.",
    translation: "Allohim, O'zing uchun ro'za tutdim, Senga iymon keltirdim, Senga tavakkal qildim va bergan rizqing bilan og'iz ochdim. Ey gunohlarni kechiruvchi Zot, o'tgan va kelgusi gunohlarimni kechirgin."
  },
  {
    title: "Namozdan keyingi tasbehlar va zikrlar",
    category: "Namoz zikrlari",
    arabic: "سُبْحَانَ اللَّهِ (٣٣ marta) | الْحَمْدُ لِلَّهِ (٣٣ marta) | اللَّهُ أَكْبَرُ (٣٣ marta)",
    transliteration: "Subhanalloh (33 marta) - Alhamdulillah (33 marta) - Allohu akbar (33 marta)",
    translation: "Alloh har qanday nuqsondan pokdir (33 marta) - Allohga hamd bo'lsin (33 marta) - Alloh buyukdir (33 marta). So'ngra tavhid kalimasi o'qiladi."
  },
  {
    title: "Ota-onaga duo qilish",
    category: "Kundalik duolar",
    arabic: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    transliteration: "Robbir-hamhuma kama robbayani sog'iyro.",
    translation: "Parvardigorim, ular meni go'daklikda tarbiyalaganlaridek, sen ham ularga rahm-shafqat qilgin."
  },
  {
    title: "Uxlashdan oldingi duo",
    category: "Kundalik duolar",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    transliteration: "Bismika Allohumma amutu va ahya.",
    translation: "Allohim, Sening isming bilan o'laman (uxlayman) va tirilaman."
  }
];

const NAMOZ_STEPS = [
  {
    stepNumber: 1,
    title: "Niyat va Takbir",
    description: "Qiblaga yuzlanib, qalbda qaysi namozni o'qish niyat qilinadi. 'Allohu akbar' deb qo'llar quloq barobariga (erkaklar) yoki ko'krak barobariga (ayollar) ko'tarilib, bog'lanadi.",
    instructionMen: "Qo'llar kafti qiblaga qaratilib, bosh barmoq quloq yumshog'iga tekkiziladi.",
    instructionWomen: "Qo'llar yelka barobarida ko'tarilib, barmoqlar bog'lanmasdan tutiladi."
  },
  {
    stepNumber: 2,
    title: "Sano va Qiroat",
    description: "Sano duosi o'qilgach, Fotiha surasi va qo'shimcha bir sura (zam sura) tilovat qilinadi. Qiyomda tik turiladi, nigoh sajda qilinadigan joyga qaratiladi.",
    instructionMen: "O'ng qo'l chap qo'l ustiga kindik ostida bog'lanadi (o'ng qo'l o'rta va bosh barmog'i bilan chap qo'l bilagi ushlanadi).",
    instructionWomen: "Qo'llar ko'krak ustida, o'ng qo'l chap qo'l ustiga qo'yilgan holda tutiladi (barmoqlar ushlanmaydi)."
  },
  {
    stepNumber: 3,
    title: "Ruku (Egilish)",
    description: "'Allohu akbar' deb tizzalardan ushlanib ruku qilinadi. Kamida uch marta 'Subhana Robbiyal 'Aziym' deyiladi. So'ngra 'Sami'allohu liman hamidah' deb bosh ko'tariladi.",
    instructionMen: "Tirsaklar to'g'ri, bel va bosh tekis, parallel tutiladi. Barmoqlar tizzalarni mahkam ushlaydi.",
    instructionWomen: "Bel va bosh birozgina egiladi, tizzalar biroz bukiladi. Qo'llar tizzalarga barmog'i yopiq holda qo'yiladi."
  },
  {
    stepNumber: 4,
    title: "Sajda (Yerga bosh qo'yish)",
    description: "'Allohu akbar' deb avval tizzalar, kaftlar, so'ng burun va peshona yerga qo'yiladi. Kamida uch marta 'Subhana Robbiyal A'la' deyiladi. Sajdadan 'Allohu akbar' deb bosh ko'tarib biroz o'tiriladi, so'ng ikkinchi marta sajda qilinadi.",
    instructionMen: "Tirsaklar yerga tekkizilmaydi, qorin sondan, qo'llar qovurg'adan uzoq tutiladi. Oyoq panjalari qiblaga qaratiladi.",
    instructionWomen: "Tirsaklar yerga va qovurg'aga jipslashadi, qorin ham songa yaqinlashtirilib, kichikroq bo'lib sajda qilinadi."
  },
  {
    stepNumber: 5,
    title: "Qadah (O'tirish)",
    description: "Namoz oxirida o'tirib 'Attahiyyat', 'Salovot' va duolar o'qiladi. So'ng o'ng va chap tomonlarga 'Assalamu alaykum va rohmatulloh' deb salom berilib namoz yakunlanadi.",
    instructionMen: "Chap oyoq ustiga o'tirilib, o'ng oyoq panjalari qiblaga qaratib tik tutiladi. Qo'llar son ustida tutiladi.",
    instructionWomen: "Oyoqlar o'ng tomonga chiqarilib, dumba bilan yerda o'tiriladi. Qo'llar son ustida jipslashgan holda tutiladi."
  }
];

export default function DuoGuideTab() {
  const [activeSubTab, setActiveSubTab] = useState<"duas" | "namoz">("duas");
  const [gender, setGender] = useState<"men" | "women">("men");
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  return (
    <div className="fade-in max-w-container-max mx-auto px-gutter py-md flex flex-col gap-lg">
      
      {/* Subtab Navigation */}
      <div className="flex justify-center border-b border-outline-variant">
        <button 
          onClick={() => setActiveSubTab("duas")}
          className={`px-6 py-3 font-label-md font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === "duas" 
              ? "border-secondary text-secondary" 
              : "border-transparent text-on-surface-variant hover:text-secondary"
          }`}
        >
          <Book className="w-4 h-4" />
          Duolar va Zikrlar
        </button>
        <button 
          onClick={() => setActiveSubTab("namoz")}
          className={`px-6 py-3 font-label-md font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === "namoz" 
              ? "border-secondary text-secondary" 
              : "border-transparent text-on-surface-variant hover:text-secondary"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Namoz O'qish Tartibi
        </button>
      </div>

      {/* 1. DUAS SUB-TAB */}
      {activeSubTab === "duas" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-md items-start">
          
          {/* Main Duas List */}
          <div className="md:col-span-8 flex flex-col gap-md">
            {DUAS_DATA.map((duo, idx) => (
              <div 
                key={idx} 
                className="bg-surface-container-lowest rounded-xl p-lg border border-outline-variant shadow-xs hover:border-secondary transition-all"
              >
                <div className="flex justify-between items-center mb-sm border-b border-surface-container-high pb-2">
                  <h4 className="font-headline-md text-on-surface font-semibold">{duo.title}</h4>
                  <span className="px-sm py-0.5 rounded-full bg-primary-container text-on-secondary-container text-xs font-semibold">
                    {duo.category}
                  </span>
                </div>

                <div className="flex flex-col gap-md mt-sm">
                  {/* Arabic script with custom line spacing and large readable font */}
                  <div className="text-right py-4 bg-surface rounded-lg px-6 border border-surface-container">
                    <p className="font-sans text-2xl font-bold text-secondary leading-loose tracking-wide" dir="rtl">
                      {duo.arabic}
                    </p>
                  </div>

                  {/* Transliteration */}
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-primary font-bold">O'qilishi:</span>
                    <p className="font-body-md text-on-surface italic mt-0.5">{duo.transliteration}</p>
                  </div>

                  {/* Translation */}
                  <div className="bg-surface-container-low p-md rounded-lg">
                    <span className="text-[11px] uppercase tracking-wider text-secondary font-bold">Ma'nosi:</span>
                    <p className="font-body-md text-on-surface-variant mt-0.5 leading-relaxed">{duo.translation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick FAQ / Benefits panel */}
          <div className="md:col-span-4 flex flex-col gap-md bg-white p-lg rounded-xl border border-outline-variant shadow-xs">
            <h4 className="font-headline-md text-secondary font-bold flex items-center gap-1.5 border-b border-outline-variant pb-2">
              <Shield className="w-5 h-5 text-secondary" />
              Duo va Odob
            </h4>
            <div className="flex flex-col gap-sm">
              <div className="flex gap-sm items-start">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  <strong>Ixlos va Ishonch:</strong> Duo qilishda qalb ixlosli, Alloh taoloning ijobat qilishiga qat'iy ishonch hosil qilish lozimdir.
                </p>
              </div>
              <div className="flex gap-sm items-start">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  <strong>Tahoratli bo'lish:</strong> Duoni tahoratli holda, qiblaga yuzlanib, qo'llarni yuqoriga ko'tarib qilish sunnatdir.
                </p>
              </div>
              <div className="flex gap-sm items-start">
                <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  <strong>Hamd va Salovot:</strong> Duoning boshida va oxirida Allohga hamd hamda Payg'ambarimiz Muhammad (s.a.v.)ga salovotlar aytish qabul bo'lishini oson qiladi.
                </p>
              </div>
            </div>
            <div className="p-sm bg-primary-container rounded-lg border border-secondary-container mt-2">
              <span className="text-xs font-bold text-on-secondary-container block uppercase tracking-wider">Tavsiya zikrlar</span>
              <p className="text-xs text-on-primary-container mt-1">
                Har kuni Bomdod va Asr namozlaridan so'ng "Oyatul Kursiy" surasini tilovat qilish balolardan asraydi va baraka keltiradi.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. NAMOZ GUIDE SUB-TAB */}
      {activeSubTab === "namoz" && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-xs p-md md:p-lg">
          <div className="flex flex-col md:flex-row justify-between items-center gap-md border-b border-outline-variant pb-md mb-lg">
            <div>
              <h3 className="font-headline-lg text-secondary">Bomdod Namozi O'qish Tartibi</h3>
              <p className="text-sm text-on-surface-variant mt-1">Siz uchun vizual va matnli batafsil bosqichma-bosqich qo'llanma.</p>
            </div>

            {/* Gender Toggle */}
            <div className="flex p-0.5 rounded-full bg-surface-container border border-outline-variant">
              <button 
                onClick={() => setGender("men")}
                className={`px-5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  gender === "men" 
                    ? "bg-secondary text-white shadow-xs" 
                    : "text-on-surface-variant hover:text-secondary"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Erkaklar uchun
              </button>
              <button 
                onClick={() => setGender("women")}
                className={`px-5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  gender === "women" 
                    ? "bg-secondary text-white shadow-xs" 
                    : "text-on-surface-variant hover:text-secondary"
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                Ayollar uchun
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-lg items-stretch">
            {/* Steps Sidebar selector */}
            <div className="md:col-span-4 flex flex-col gap-xs">
              {NAMOZ_STEPS.map((step, idx) => (
                <button 
                  key={step.stepNumber}
                  onClick={() => setCurrentStepIdx(idx)}
                  className={`w-full text-left p-md rounded-xl border transition-all flex items-center gap-md ${
                    currentStepIdx === idx 
                      ? "active-prayer-card" 
                      : "bg-surface border-outline-variant hover:border-secondary"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center shrink-0 ${
                    currentStepIdx === idx 
                      ? "bg-secondary text-white" 
                      : "bg-surface-container-high text-primary"
                  }`}>
                    {step.stepNumber}
                  </div>
                  <div>
                    <span className="text-[10px] text-primary uppercase font-bold block">Qadam {step.stepNumber}</span>
                    <span className="font-label-md font-bold text-on-surface">{step.title}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Step Detail Card */}
            <div className="md:col-span-8 bg-surface-container-low rounded-2xl p-lg border border-outline-variant flex flex-col justify-between">
              <div className="flex flex-col gap-md">
                <div className="flex items-center gap-sm">
                  <span className="px-3 py-1 bg-secondary text-white rounded-full font-bold text-sm">
                    Bosqich {NAMOZ_STEPS[currentStepIdx].stepNumber}
                  </span>
                  <h4 className="font-headline-lg text-secondary">{NAMOZ_STEPS[currentStepIdx].title}</h4>
                </div>

                <p className="font-body-lg text-on-surface leading-relaxed mt-2">
                  {NAMOZ_STEPS[currentStepIdx].description}
                </p>

                {/* Specific instruction based on gender selection */}
                <div className="p-lg bg-white rounded-xl border border-secondary-container mt-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-secondary" />
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-secondary" />
                    <span className="font-label-md font-bold text-secondary uppercase tracking-wider">
                      {gender === "men" ? "Erkaklar uchun xos harakat" : "Ayollar uchun xos harakat"}
                    </span>
                  </div>
                  <p className="font-body-md text-on-surface-variant leading-relaxed">
                    {gender === "men" 
                      ? NAMOZ_STEPS[currentStepIdx].instructionMen 
                      : NAMOZ_STEPS[currentStepIdx].instructionWomen}
                  </p>
                </div>
              </div>

              {/* Steps control buttons */}
              <div className="flex justify-between items-center border-t border-outline-variant pt-lg mt-xl">
                <button 
                  onClick={() => setCurrentStepIdx(p => Math.max(0, p - 1))}
                  disabled={currentStepIdx === 0}
                  className="px-4 py-2 text-sm font-semibold uppercase tracking-wider text-primary disabled:opacity-40 hover:text-secondary disabled:hover:text-primary transition-all"
                >
                  Orqaga
                </button>

                <div className="text-xs text-primary font-bold">
                  {currentStepIdx + 1} / {NAMOZ_STEPS.length}
                </div>

                <button 
                  onClick={() => {
                    if (currentStepIdx < NAMOZ_STEPS.length - 1) {
                      setCurrentStepIdx(p => p + 1);
                    } else {
                      setCurrentStepIdx(0); // wrap to start
                    }
                  }}
                  className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-secondary text-white hover:bg-opacity-90 rounded-lg border border-secondary shadow-xs transition-all"
                >
                  {currentStepIdx === NAMOZ_STEPS.length - 1 ? "Boshidan boshlash" : "Keyingi bosqich"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
