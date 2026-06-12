import React from 'react';
import { Key } from './Key';

interface KeyboardProps {
  pressedKey: string | null;
  onPress: (char: string) => void;
  onRelease: (char: string) => void;
}

export const Keyboard: React.FC<KeyboardProps> = ({ pressedKey, onPress, onRelease }) => {
  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
    ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L']
  ];

  return (
    <div 
      className="flex flex-col items-center select-none"
      style={{
        background: 'linear-gradient(180deg, #121010 0%, #0e0c0a 100%)',
        borderRadius: '5px',
        border: '1px solid #2a2420',
        padding: '4px 8px 7px',
        gap: '4px',
        boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.03)',
      }}
    >
      {/* Panel label */}
      <div className="font-cinzel text-stone-600 uppercase tracking-[0.2em]"
        style={{ fontSize: '7px' }}
      >
        Tastatur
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
            <Key
              key={char}
              char={char}
              isPressed={pressedKey === char}
              onPress={onPress}
              onRelease={onRelease}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
