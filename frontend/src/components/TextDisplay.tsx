import React from 'react';
import { Copy, Trash2 } from 'lucide-react';

interface TextDisplayProps {
  inputText: string;
  outputText: string;
  onReset: () => void;
}

export const TextDisplay: React.FC<TextDisplayProps> = ({ inputText, outputText, onReset }) => {
  // Format text into groups of 5 characters, mimicking historical Enigma military messages
  const formatInGroups = (text: string) => {
    if (!text) return "—";
    const cleaned = text.toUpperCase().replace(/[^A-Z]/g, '');
    const groups = cleaned.match(/.{1,5}/g);
    return groups ? groups.join(' ') : "";
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div 
      className="w-full flex flex-col select-none"
      style={{
        background: 'linear-gradient(180deg, #1a1714 0%, #151210 100%)',
        borderRadius: '5px',
        border: '1px solid #2a2420',
        padding: '4px 8px 5px',
        gap: '4px',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)',
      }}
    >
      {/* Paper tape strip */}
      <div 
        className="relative w-full overflow-hidden"
        style={{
          minHeight: '42px',
          padding: '4px 10px',
          borderRadius: '3px',
          background: 'linear-gradient(to right, #ddd0b0 0%, #f0e7d3 4%, #f5edda 10%, #f5edda 90%, #f0e7d3 96%, #ddd0b0 100%)',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.05)',
        }}
      >
        {/* Subtle paper lines */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)',
            backgroundSize: '100% 18px',
          }}
        />

        {/* Paper content */}
        <div className="relative z-10 flex flex-col font-typewriter text-stone-800" style={{ gap: '3px', fontSize: '11px' }}>
          <div className="flex items-start justify-between" style={{ gap: '6px' }}>
            <span className="font-bold text-stone-500 uppercase tracking-wider whitespace-nowrap" style={{ fontSize: '8px' }}>Eingang:</span>
            <div className="font-semibold select-all break-all text-right flex-1" style={{ maxHeight: '20px', overflow: 'hidden' }}>
              {formatInGroups(inputText)}
            </div>
          </div>
          <div className="w-full" style={{ height: '1px', background: 'rgba(0,0,0,0.08)' }} />
          <div className="flex items-start justify-between" style={{ gap: '6px' }}>
            <span className="font-bold text-stone-500 uppercase tracking-wider whitespace-nowrap" style={{ fontSize: '8px' }}>Ausgang:</span>
            <div className="font-extrabold select-all break-all text-right flex-1 tracking-widest" 
              style={{ color: '#7c2d12', maxHeight: '20px', overflow: 'hidden', fontSize: '12px' }}
            >
              {formatInGroups(outputText)}
            </div>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex justify-between items-center" style={{ gap: '6px' }}>
        <button
          onClick={onReset}
          type="button"
          className="flex items-center cursor-pointer active:scale-95 transition-all font-cinzel uppercase tracking-wider"
          style={{
            gap: '4px',
            padding: '3px 8px',
            fontSize: '9px',
            background: 'linear-gradient(135deg, #2a2520 0%, #1e1a16 100%)',
            border: '1px solid #3a332a',
            borderRadius: '3px',
            color: '#a8a090',
            boxShadow: '0 2px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
        >
          <Trash2 size={10} className="text-rose-400" />
          <span>Reset</span>
        </button>

        {outputText && (
          <button
            onClick={() => copyToClipboard(outputText)}
            type="button"
            className="flex items-center cursor-pointer active:scale-95 transition-all font-cinzel uppercase tracking-wider"
            style={{
              gap: '4px',
              padding: '3px 8px',
              fontSize: '9px',
              background: 'linear-gradient(135deg, #2a2520 0%, #1e1a16 100%)',
              border: '1px solid #4a3e2a',
              borderRadius: '3px',
              color: '#c8a35a',
              boxShadow: '0 2px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
          >
            <Copy size={10} />
            <span>Kopieren</span>
          </button>
        )}
      </div>
    </div>
  );
};
