import React from 'react';
import { Lamp } from './Lamp';

interface LampboardProps {
  activeLamp: string | null;
}

export const Lampboard: React.FC<LampboardProps> = ({ activeLamp }) => {
  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
    ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L']
  ];

  return (
    <div 
      className="flex flex-col items-center select-none"
      style={{
        background: 'linear-gradient(180deg, #151210 0%, #1a1613 100%)',
        borderRadius: '5px',
        border: '1px solid #2a2420',
        padding: '5px 8px 7px',
        gap: '4px',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.03)',
      }}
    >
      {/* Panel label */}
      <div className="font-cinzel text-stone-600 uppercase tracking-[0.2em]"
        style={{ fontSize: '7px' }}
      >
        Lampenfeld
      </div>

      {rows.map((row, rowIndex) => (
        <div 
          key={rowIndex} 
          className="flex justify-center items-center"
          style={{
            gap: '4px',
            paddingLeft: rowIndex === 1 ? '20px' : '0',
            paddingRight: rowIndex === 1 ? '20px' : '0',
          }}
        >
          {row.map((char) => (
            <Lamp
              key={char}
              char={char}
              isActive={activeLamp === char}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
