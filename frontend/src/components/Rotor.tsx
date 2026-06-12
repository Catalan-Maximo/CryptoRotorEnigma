import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RotorProps {
  label: string;      // "I", "II", or "III"
  letter: string;     // Current letter, e.g. "A"
  isDynamic?: boolean; // True for Rotor III
  wiringChanged?: boolean; // Flash effect when wiring changes
}

export const Rotor: React.FC<RotorProps> = ({ 
  label, 
  letter, 
  isDynamic = false,
  wiringChanged = false 
}) => {
  // Generate letters above and below for visual context
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const currIdx = alphabet.indexOf(letter);
  const prevLetter = alphabet[(currIdx - 1 + 26) % 26];
  const nextLetter = alphabet[(currIdx + 1) % 26];

  return (
    <div className="flex flex-col items-center select-none" style={{ gap: '4px' }}>
      {/* Rotor designation plate */}
      <div 
        className="font-cinzel font-bold uppercase tracking-wider text-stone-400"
        style={{
          fontSize: '8px',
          padding: '1px 8px',
          background: 'linear-gradient(135deg, #2a2520 0%, #1e1a16 100%)',
          border: '1px solid #3a332a',
          borderRadius: '2px',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 1px 2px rgba(0,0,0,0.4)',
        }}
      >
        Rotor {label}
      </div>

      {/* Rotor body */}
      <div 
        className={`relative flex items-center rounded-lg transition-all duration-300 ${
          isDynamic 
            ? wiringChanged
              ? 'animate-pulse'
              : ''
            : ''
        }`}
        style={{
          width: '46px',
          height: '62px',
          background: 'linear-gradient(180deg, #2a2624 0%, #1c1917 40%, #2a2624 100%)',
          border: `2px solid ${isDynamic ? (wiringChanged ? '#ef4444' : '#5a3e30') : '#3a3028'}`,
          boxShadow: wiringChanged && isDynamic 
            ? '0 0 15px rgba(239,68,68,0.5), inset 0 0 10px rgba(0,0,0,0.6)' 
            : '0 4px 8px rgba(0,0,0,0.6), inset 0 0 10px rgba(0,0,0,0.6)',
        }}
      >
        {/* Left thumbwheel grooves */}
        <div className="flex flex-col justify-between items-center py-1 overflow-hidden"
          style={{
            width: '12px',
            height: '100%',
            background: 'linear-gradient(90deg, #1a1714 0%, #2a2520 50%, #1a1714 100%)',
            borderRight: '1px solid #0f0d0b',
            borderRadius: '6px 0 0 6px',
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div 
              key={i} 
              className="w-full"
              style={{
                height: '2px',
                background: 'linear-gradient(90deg, #3a332a, #4a4035, #3a332a)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 0 rgba(0,0,0,0.5)',
              }}
            />
          ))}
        </div>

        {/* Letter window */}
        <div className="relative flex-1 flex flex-col justify-center items-center overflow-hidden"
          style={{
            margin: '6px 4px',
            background: 'linear-gradient(180deg, #000000 0%, #0a0908 100%)',
            borderRadius: '3px',
            border: '1px solid #2a2520',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.9), inset 0 -1px 3px rgba(0,0,0,0.5)',
            height: '42px',
          }}
        >
          {/* Glass reflection */}
          <div className="absolute inset-y-0 left-0 w-1/3 pointer-events-none z-10"
            style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, transparent 100%)' }}
          />
          {/* Top fade */}
          <div className="absolute inset-x-0 top-0 pointer-events-none z-10"
            style={{ height: '30%', background: 'linear-gradient(180deg, #000 0%, transparent 100%)' }}
          />
          {/* Bottom fade */}
          <div className="absolute inset-x-0 bottom-0 pointer-events-none z-10"
            style={{ height: '30%', background: 'linear-gradient(0deg, #000 0%, transparent 100%)' }}
          />

          {/* Letters */}
          <div className="relative w-full flex items-center justify-center" style={{ height: '40px' }}>
            {/* Previous letter (faded) */}
            <div className="absolute font-mono font-bold"
              style={{ top: '-10px', fontSize: '9px', color: isDynamic ? 'rgba(244,63,94,0.1)' : 'rgba(200,163,90,0.1)' }}
            >
              {prevLetter}
            </div>

            {/* Current letter */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={letter}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className="font-mono font-bold"
                style={{
                  fontSize: '18px',
                  letterSpacing: '0.1em',
                  color: isDynamic ? '#f43e5e' : '#c8a35a',
                  textShadow: isDynamic 
                    ? '0 0 8px rgba(244,63,94,0.6)' 
                    : '0 0 6px rgba(200,163,90,0.5)',
                }}
              >
                {letter}
              </motion.div>
            </AnimatePresence>

            {/* Next letter (faded) */}
            <div className="absolute font-mono font-bold"
              style={{ bottom: '-10px', fontSize: '9px', color: isDynamic ? 'rgba(244,63,94,0.1)' : 'rgba(200,163,90,0.1)' }}
            >
              {nextLetter}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic indicator badge */}
      {isDynamic && (
        <div className="whitespace-nowrap font-cinzel font-bold uppercase tracking-wider select-none"
          style={{
            fontSize: '7px',
            padding: '1px 6px',
            background: 'rgba(127,29,29,0.6)',
            color: '#fb7185',
            border: '1px solid rgba(190,18,60,0.3)',
            borderRadius: '8px',
            marginTop: '-2px',
          }}
        >
          ★ Dynamic
        </div>
      )}
    </div>
  );
};
