/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Compass, X, Check, Info } from "lucide-react";

interface QiblaCompassProps {
  isOpen: boolean;
  onClose: () => void;
  cityKey: string;
  cityName: string;
}

// Qibla angles relative to true North
const QIBLA_ANGLES: Record<string, { angle: number; directionText: string }> = {
  tashkent: { angle: 254.4, directionText: "G'arbiy-Janub" },
  samarkand: { angle: 256.1, directionText: "G'arbiy-Janub" },
  bukhara: { angle: 258.2, directionText: "G'arbiy-Janub" },
  khiva: { angle: 261.4, directionText: "G'arbiy-Janub" },
  andijan: { angle: 251.8, directionText: "G'arbiy-Janub" },
  namangan: { angle: 252.3, directionText: "G'arbiy-Janub" },
  fergana: { angle: 252.1, directionText: "G'arbiy-Janub" },
  qarshi: { angle: 257.5, directionText: "G'arbiy-Janub" },
  nukus: { angle: 262.2, directionText: "G'arbiy-Janub" },
  termez: { angle: 256.8, directionText: "G'arbiy-Janub" }
};

export default function QiblaCompass({ isOpen, onClose, cityKey, cityName }: QiblaCompassProps) {
  const [heading, setHeading] = useState(0); // Current orientation (simulated)
  const [isAligned, setIsAligned] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  const qiblaData = QIBLA_ANGLES[cityKey] || QIBLA_ANGLES.tashkent;
  const targetAngle = qiblaData.angle;

  // Determine if aligned (within 2 degrees tolerance)
  useEffect(() => {
    const diff = Math.abs((heading % 360) - targetAngle);
    const wrappedDiff = Math.min(diff, 360 - diff);
    const aligned = wrappedDiff <= 2.5;
    
    if (aligned && !isAligned) {
      setIsAligned(true);
      // Play a soft synthetic beep using Web Audio API (totally clean, zero-external assets)
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5 note
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
      } catch (e) {
        // ignore audio errors
      }
    } else if (!aligned && isAligned) {
      setIsAligned(false);
    }
  }, [heading, targetAngle, isAligned]);

  if (!isOpen) return null;

  // Handle manual dial rotating
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    setHeading(prev => (prev - dx / 2 + 360) % 360);
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      setIsDragging(true);
      setStartX(e.touches[0].clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - startX;
    setHeading(prev => (prev - dx / 2 + 360) % 360);
    setStartX(e.touches[0].clientX);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
      <div 
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-outline-variant flex flex-col"
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onMouseMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
        onTouchMove={handleTouchMove}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant bg-surface-container-low">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-secondary animate-pulse" />
            <h3 className="font-headline-md text-secondary font-bold">Qibla Kompasi</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Compass Area */}
        <div className="flex-1 p-6 flex flex-col items-center justify-center gap-6 select-none bg-radial from-surface-container-lowest to-surface">
          <div className="text-center">
            <span className="font-label-sm uppercase tracking-wider text-primary">{cityName} uchun qibla burchagi:</span>
            <h4 className="font-headline-lg text-secondary mt-1">{targetAngle}° {qiblaData.directionText}</h4>
          </div>

          {/* Compass Visual Representation */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* Alignment glowing backlights */}
            <div className={`absolute inset-0 rounded-full transition-all duration-500 blur-xl ${
              isAligned ? "bg-secondary-container/40 scale-105" : "bg-transparent"
            }`} />

            {/* Simulated Compass Dial */}
            <div 
              style={{ transform: `rotate(${-heading}deg)` }}
              className="absolute w-56 h-56 rounded-full border-4 border-outline bg-surface-container-lowest shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform duration-75"
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
            >
              {/* Outer compass degree lines & labels */}
              <div className="absolute top-2 font-bold text-sm text-error">N</div>
              <div className="absolute right-2 font-bold text-sm text-on-surface-variant">E</div>
              <div className="absolute bottom-2 font-bold text-sm text-on-surface-variant">S</div>
              <div className="absolute left-2 font-bold text-sm text-on-surface-variant">W</div>

              {/* Angle scale markers around the rim */}
              <div className="absolute inset-4 rounded-full border border-dashed border-outline-variant" />
              
              {/* The Qibla Marker on the rotating dial */}
              <div 
                style={{ transform: `rotate(${targetAngle}deg)` }}
                className="absolute inset-0 flex flex-col items-center justify-start pointer-events-none"
              >
                <div className="w-4 h-4 rounded-full bg-secondary -mt-2 flex items-center justify-center shadow">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <div className="text-[10px] font-bold text-secondary -mt-1 bg-secondary-container px-1 rounded border border-secondary shadow-xs">
                  QIBLA
                </div>
              </div>

              {/* Decorative Compass Rose inside */}
              <div className="w-12 h-12 rounded-full border border-outline-variant flex items-center justify-center text-primary opacity-30">
                <Compass className="w-6 h-6" />
              </div>
            </div>

            {/* Static Compass Needle / Indicator */}
            {/* The top-arrow pointing to true heading */}
            <div className="absolute top-0 w-1 h-8 bg-error rounded-full pointer-events-none z-10">
              <div className="w-3 h-3 bg-error rotate-45 transform origin-top-left -ml-1 mt-1 rounded-xs" />
            </div>

            {/* A fixed green overlay when aligned correctly */}
            <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300 ${
              isAligned ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}>
              <div className="w-20 h-20 rounded-full bg-secondary/10 border-4 border-secondary flex items-center justify-center animate-ping" />
              <div className="absolute w-12 h-12 rounded-full bg-secondary flex items-center justify-center shadow-md">
                <Check className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Heading Slider Indicator */}
          <div className="w-full flex flex-col gap-2 mt-2">
            <div className="flex justify-between text-xs text-on-surface-variant font-mono">
              <span>Hozirgi burchak: {Math.round(heading)}°</span>
              <span>Qibla: {targetAngle}°</span>
            </div>
            <input 
              type="range"
              min="0"
              max="359"
              value={Math.round(heading)}
              onChange={(e) => setHeading(Number(e.target.value))}
              className="w-full accent-secondary h-2 bg-surface-container-high rounded-full appearance-none cursor-pointer"
            />
            <p className="text-[11px] text-center text-on-surface-variant italic flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5 text-secondary shrink-0" />
              Kompastni aylantirish uchun diskni torting yoki slayderdan foydalaning.
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant text-center">
          {isAligned ? (
            <div className="inline-flex items-center gap-2 text-secondary font-bold text-sm bg-secondary-container px-4 py-2 rounded-full animate-bounce">
              <Check className="w-4 h-4" />
              Qiblaga muvaffaqiyatli to'g'rilandi!
            </div>
          ) : (
            <span className="text-on-surface-variant font-medium text-xs">
              Needleni QIBLA nuqtasiga to'g'rilash uchun telefonni yoki diskni aylantiring.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
