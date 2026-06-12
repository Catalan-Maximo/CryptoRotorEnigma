import React from 'react';
import { motion } from 'framer-motion';

interface KeyProps {
  char: string;
  isPressed: boolean;
  onPress: (char: string) => void;
  onRelease: (char: string) => void;
}

export const Key: React.FC<KeyProps> = ({ char, isPressed, onPress, onRelease }) => {
  return (
    <motion.button
      type="button"
      className="relative rounded-full flex items-center justify-center font-cinzel font-bold cursor-pointer select-none focus:outline-none"
      style={{
        width: '32px',
        height: '32px',
        fontSize: '12px',
        /* Brass outer ring */
        background: isPressed
          ? 'linear-gradient(135deg, #6d5423 0%, #463412 50%, #2a1f0d 100%)'
          : 'linear-gradient(135deg, #c8a35a 0%, #a88d52 30%, #6d5423 70%, #463412 100%)',
        boxShadow: isPressed 
          ? '0 1px 1px rgba(0,0,0,0.8), inset 0 2px 3px rgba(0,0,0,0.9)'
          : '0 3px 6px rgba(0,0,0,0.6), 0 1px 2px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.25)',
        transform: isPressed ? 'translateY(2px)' : 'translateY(0px)',
      }}
      onMouseDown={() => onPress(char)}
      onMouseUp={() => onRelease(char)}
      onMouseLeave={() => onRelease(char)}
      onTouchStart={(e) => {
        e.preventDefault();
        onPress(char);
      }}
      onTouchEnd={(e) => {
        e.preventDefault();
        onRelease(char);
      }}
      animate={{
        y: isPressed ? 2 : 0,
      }}
      transition={{ type: 'spring', stiffness: 600, damping: 25 }}
    >
      {/* Concave black bakelite key cap */}
      <div 
        className="absolute rounded-full flex items-center justify-center"
        style={{
          width: '82%',
          height: '82%',
          background: isPressed
            ? 'radial-gradient(circle at 50% 60%, #1a1714 0%, #0f0d0b 100%)'
            : 'radial-gradient(circle at 35% 35%, #2c2927 0%, #1a1714 60%, #0f0d0b 100%)',
          boxShadow: isPressed 
            ? 'inset 0 3px 6px rgba(0,0,0,0.95)'
            : 'inset 0 -2px 3px rgba(0,0,0,0.5), inset 0 2px 2px rgba(255,255,255,0.08)',
          color: '#f0e7d3',
        }}
      >
        <span style={{ 
          textShadow: '0 1px 2px rgba(0,0,0,0.8)',
          fontSize: '13px',
        }}>
          {char}
        </span>
      </div>
    </motion.button>
  );
};
