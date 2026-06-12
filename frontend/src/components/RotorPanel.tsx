import { useEffect, useState } from 'react';
import { Rotor } from './Rotor';
import type { WiringInfo } from '../lib/api';

interface RotorPanelProps {
  positions: string; // "AAA"
  wiringInfo: WiringInfo | null;
}

export const RotorPanel: React.FC<RotorPanelProps> = ({ positions, wiringInfo }) => {
  const [prevChanges, setPrevChanges] = useState<number>(0);
  const [flashRotorIII, setFlashRotorIII] = useState<boolean>(false);

  // Monitor changes in dynamic wiring to trigger flash effect
  useEffect(() => {
    if (wiringInfo) {
      if (wiringInfo.num_changes > prevChanges) {
        setFlashRotorIII(true);
        const timer = setTimeout(() => setFlashRotorIII(false), 1000);
        setPrevChanges(wiringInfo.num_changes);
        return () => clearTimeout(timer);
      }
      setPrevChanges(wiringInfo.num_changes);
    }
  }, [wiringInfo, prevChanges]);

  // Extract individual positions (default to 'A' if invalid)
  const posL = positions[0] || 'A';
  const posM = positions[1] || 'A';
  const posR = positions[2] || 'A';

  const stepsInRev = wiringInfo?.steps_in_revolution ?? 0;
  const changesCount = wiringInfo?.num_changes ?? 0;

  return (
    <div 
      className="flex flex-col items-center select-none"
      style={{
        background: 'linear-gradient(180deg, #1a1714 0%, #151210 50%, #1a1714 100%)',
        borderRadius: '5px',
        border: '1px solid #2a2420',
        padding: '4px 10px 4px',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.03)',
      }}
    >
      {/* Rotors Row */}
      <div className="flex justify-center items-end" style={{ gap: '20px' }}>
        <Rotor label="I" letter={posL} />
        <Rotor label="II" letter={posM} />
        <Rotor label="III" letter={posR} isDynamic={true} wiringChanged={flashRotorIII} />
      </div>

      {/* Dynamic wiring status bar */}
      <div 
        className="w-full flex flex-col items-center mt-2"
        style={{
          padding: '4px 8px',
          background: '#0f0d0b',
          borderRadius: '3px',
          border: '1px solid #1e1a16',
          gap: '2px',
        }}
      >
        <div className="flex justify-between w-full font-mono text-stone-500" style={{ fontSize: '8px' }}>
          <span className="uppercase">Dynamic Wiring (R-III):</span>
          <span className="text-rose-500 font-bold">Cambios: {changesCount}</span>
        </div>
        
        {/* Progress bar */}
        <div className="w-full overflow-hidden"
          style={{
            height: '3px',
            background: '#1a1714',
            borderRadius: '2px',
            border: '1px solid #1e1a16',
          }}
        >
          <div 
            className="h-full transition-all duration-300"
            style={{ 
              width: `${(stepsInRev / 26) * 100}%`,
              background: 'linear-gradient(90deg, #b98d3d 0%, #e74c3c 100%)',
              borderRadius: '2px',
            }}
          />
        </div>
        
        <div className="flex justify-between w-full font-mono text-stone-600" style={{ fontSize: '7px' }}>
          <span>Vuelta: {stepsInRev}/26 pasos</span>
          <span>Siguiente cambio a los 26</span>
        </div>
      </div>
    </div>
  );
};
