import React from 'react';
import { useEnigma } from '../hooks/useEnigma';
import { RotorPanel } from './RotorPanel';
import { Lampboard } from './Lampboard';
import { Keyboard } from './Keyboard';
import { Plugboard } from './Plugboard';
import { TextDisplay } from './TextDisplay';
import { TechnicalPanel } from './TechnicalPanel';
import { Play } from 'lucide-react';

const Screw: React.FC = () => (
  <div className="w-3 h-3 rounded-full flex items-center justify-center"
    style={{
      background: 'radial-gradient(circle at 35% 35%, #6b5f4f 0%, #3a332a 60%, #1a1714 100%)',
      boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15), 0 1px 3px rgba(0,0,0,0.8)',
    }}
  >
    <div className="w-2 h-[1px] bg-black/60 rotate-45" />
  </div>
);

const BrassRivet: React.FC = () => (
  <div className="w-2 h-2 rounded-full"
    style={{
      background: 'radial-gradient(circle at 35% 35%, #c8a35a 0%, #8a6a2f 70%, #5a4520 100%)',
      boxShadow: '0 1px 2px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.3)',
    }}
  />
);

export const EnigmaMachine: React.FC = () => {
  const {
    positions,
    activeLamp,
    pressedKey,
    inputText,
    outputText,
    lastTrace,
    wiringInfo,
    wiringHistory,
    plugboardConnections,
    updatePlugboard,
    processCharacter,
    releaseKey,
    reset,
    runAutoTest
  } = useEnigma();

  return (
    <div className="relative w-full select-none" style={{ maxWidth: '680px' }}>
      {/* ═══ OUTER WOODEN CASE ═══ */}
      <div 
        className="enigma-case"
        style={{
          padding: '5px 8px 7px',
          /* Subtle 3D perspective tilt */
          transform: 'perspective(1800px) rotateX(1.5deg)',
        }}
      >
        {/* Corner brass rivets */}
        <div className="absolute top-2 left-2 z-10"><BrassRivet /></div>
        <div className="absolute top-2 right-2 z-10"><BrassRivet /></div>
        <div className="absolute bottom-3 left-2 z-10"><BrassRivet /></div>
        <div className="absolute bottom-3 right-2 z-10"><BrassRivet /></div>

        {/* ═══ METAL CHASSIS INTERIOR ═══ */}
        <div 
          className="metal-chassis flex flex-col"
          style={{ padding: '4px 8px 6px', gap: '4px' }}
        >
          {/* Chassis corner screws */}
          <div className="absolute top-1.5 left-1.5 z-20"><Screw /></div>
          <div className="absolute top-1.5 right-1.5 z-20"><Screw /></div>
          <div className="absolute bottom-1.5 left-1.5 z-20"><Screw /></div>
          <div className="absolute bottom-1.5 right-1.5 z-20"><Screw /></div>

          {/* ── Machine Name Plate ── */}
          <div className="flex items-center justify-between px-3 py-1.5"
            style={{
              background: 'linear-gradient(135deg, #2a2520 0%, #1e1a16 50%, #2a2520 100%)',
              borderRadius: '4px',
              border: '1px solid #332d28',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04), 0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            <div className="flex flex-col">
              <h1 className="font-cinzel text-sm tracking-[0.2em] text-stone-300 font-bold uppercase"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
              >
                Enigma Machine
              </h1>
              <span className="text-[8px] font-cinzel text-stone-500 uppercase tracking-[0.15em]">
                Wehrmacht I • Dynamic Rotor
              </span>
            </div>
            
            <button
              onClick={runAutoTest}
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-cinzel uppercase tracking-wider cursor-pointer transition-all active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #2c2622 0%, #1a1714 100%)',
                border: '1px solid #4a3e2a',
                color: '#c8a35a',
                boxShadow: '0 2px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}
            >
              <Play size={10} />
              <span>Autotest</span>
            </button>
          </div>

          {/* ── 1. LAMPBOARD ── */}
          <Lampboard activeLamp={activeLamp} />

          {/* ── 2. ROTORS ── */}
          <RotorPanel positions={positions} wiringInfo={wiringInfo} />

          {/* ── 3. TEXT DISPLAY (Paper Tape) ── */}
          <TextDisplay 
            inputText={inputText} 
            outputText={outputText} 
            onReset={reset} 
          />

          {/* ── 4. KEYBOARD ── */}
          <Keyboard 
            pressedKey={pressedKey} 
            onPress={processCharacter} 
            onRelease={releaseKey} 
          />

          {/* ── 5. PLUGBOARD ── */}
          <Plugboard connections={plugboardConnections} onUpdateConnections={updatePlugboard} />
        </div>
      </div>

      {/* Technical Panel Drawer (unchanged) */}
      <TechnicalPanel 
        lastTrace={lastTrace} 
        wiringInfo={wiringInfo} 
        wiringHistory={wiringHistory}
        positions={positions}
      />
    </div>
  );
};
