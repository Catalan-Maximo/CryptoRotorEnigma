import { motion } from 'framer-motion';

interface LampProps {
  char: string;
  isActive: boolean;
}

export const Lamp: React.FC<LampProps> = ({ char, isActive }) => {
  return (
    <div 
      className="relative flex items-center justify-center select-none"
      style={{ width: '28px', height: '28px' }}
    >
      {/* Outer brass ring */}
      <div 
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(135deg, #8a7a52 0%, #5a4d36 50%, #3a3020 100%)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.1)',
        }}
      />

      {/* Inner ivory/glass bulb area */}
      <motion.div
        className="absolute rounded-full flex items-center justify-center"
        style={{ inset: '3px' }}
        initial={false}
        animate={{
          background: isActive 
            ? 'radial-gradient(circle at 40% 40%, #fffde6 0%, #ffd54f 30%, #ffb300 55%, #c88400 80%, #8a5e00 100%)' 
            : 'radial-gradient(circle at 50% 50%, #d4cbb5 0%, #b8af98 40%, #8a8272 70%, #6b6354 100%)',
          boxShadow: isActive 
            ? '0 0 12px #ffb300, 0 0 25px rgba(255,179,0,0.5), 0 0 40px rgba(255,179,0,0.2), inset 0 1px 2px rgba(255,255,255,0.7)' 
            : 'inset 0 2px 4px rgba(0,0,0,0.4), inset 0 -1px 2px rgba(255,255,255,0.1)',
        }}
        transition={{
          duration: isActive ? 0.05 : 0.35,
          type: 'tween',
          ease: 'easeOut'
        }}
      >
        <motion.span 
          className="z-10 font-cinzel font-bold select-none"
          style={{ fontSize: '10px' }}
          animate={{
            color: isActive ? '#3d2518' : '#4a4035',
            textShadow: isActive ? '0 0 4px rgba(255,255,255,0.6)' : 'none',
          }}
          transition={{ duration: isActive ? 0.05 : 0.3 }}
        >
          {char}
        </motion.span>
      </motion.div>
    </div>
  );
};
