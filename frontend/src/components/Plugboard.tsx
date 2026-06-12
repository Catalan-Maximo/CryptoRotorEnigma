import React, { useState, useEffect, useRef } from 'react';

interface PlugboardProps {
  connections: [string, string][];
  onUpdateConnections: (pairs: [string, string][]) => void;
}

export const Plugboard: React.FC<PlugboardProps> = ({ connections, onUpdateConnections }) => {
  const [selectedPlug, setSelectedPlug] = useState<string | null>(null);

  // Convert array of pairs to lookup record
  const connectionRecord: Record<string, string> = {};
  connections.forEach(([from, to]) => {
    connectionRecord[from] = to;
    connectionRecord[to] = from;
  });

  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
    ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L']
  ];

  const containerRef = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});

  // Function to calculate plug coordinates
  const updatePositions = () => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newPositions: Record<string, { x: number; y: number }> = {};

    rows.flat().forEach((char) => {
      const el = containerRef.current?.querySelector(`[data-plug="${char}"]`);
      if (el) {
        const rect = el.getBoundingClientRect();
        newPositions[char] = {
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2,
        };
      }
    });

    setPositions(newPositions);
  };

  useEffect(() => {
    // Wait for initial render, then calculate positions
    const timer = setTimeout(updatePositions, 100);
    
    window.addEventListener('resize', updatePositions);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updatePositions);
    };
  }, [connections]); // recalculate when connections change since cables re-render

  const handlePlugClick = (char: string) => {
    const isConnected = !!connectionRecord[char];

    if (isConnected) {
      // Remove connection
      const newPairs = connections.filter(([from, to]) => from !== char && to !== char);
      onUpdateConnections(newPairs);
      if (selectedPlug === char) {
        setSelectedPlug(null);
      }
    } else {
      // Not connected
      if (selectedPlug === null) {
        setSelectedPlug(char);
      } else if (selectedPlug === char) {
        setSelectedPlug(null);
      } else {
        // Connect selectedPlug and char
        const newPairs = [...connections, [selectedPlug, char] as [string, string]];
        onUpdateConnections(newPairs);
        setSelectedPlug(null);
      }
    }
  };

  // Filter unique connection pairs (e.g. only draw A-B, not B-A again)
  const getUniqueConnections = () => {
    const pairs: [string, string][] = [];
    const seen = new Set<string>();

    Object.entries(connectionRecord).forEach(([from, to]) => {
      if (!seen.has(from) && !seen.has(to)) {
        pairs.push([from, to]);
        seen.add(from);
        seen.add(to);
      }
    });
    return pairs;
  };

  const connectionPairs = getUniqueConnections();

  return (
    <div 
      ref={containerRef}
      className="relative flex flex-col items-center select-none"
      style={{
        background: 'linear-gradient(180deg, #121010 0%, #0e0c0a 100%)',
        borderRadius: '5px',
        border: '1px solid #2a2420',
        padding: '4px 8px 6px',
        gap: '3px',
        boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.03)',
      }}
    >
      {/* Label and Actions */}
      <div className="flex justify-between items-center w-full px-2 mb-0.5">
        <div className="font-cinzel text-stone-600 uppercase tracking-[0.2em]"
          style={{ fontSize: '8px' }}
        >
          Steckerbrett
        </div>
        <div className="flex" style={{ gap: '4px' }}>
          <button
            onClick={() => {
              onUpdateConnections([]);
              setSelectedPlug(null);
            }}
            type="button"
            className="font-mono text-stone-500 hover:text-amber-500 uppercase tracking-wider cursor-pointer transition-all active:scale-95"
            style={{
              fontSize: '7px',
              padding: '1px 6px',
              background: '#0f0d0b',
              border: '1px solid #2a2420',
              borderRadius: '2px',
            }}
          >
            Clear
          </button>
          <button
            onClick={() => {
              onUpdateConnections([["A", "B"], ["C", "D"], ["E", "F"], ["G", "H"], ["I", "J"]]);
              setSelectedPlug(null);
            }}
            type="button"
            className="font-mono text-stone-500 hover:text-amber-500 uppercase tracking-wider cursor-pointer transition-all active:scale-95"
            style={{
              fontSize: '7px',
              padding: '1px 6px',
              background: '#0f0d0b',
              border: '1px solid #2a2420',
              borderRadius: '2px',
            }}
          >
            Default
          </button>
        </div>
      </div>

      {/* Grid of socket plugs */}
      <div className="flex flex-col items-center w-full z-10" style={{ gap: '2px' }}>
        {rows.map((row, rowIndex) => (
          <div 
            key={rowIndex} 
            className="flex justify-center items-center w-full"
            style={{
              gap: '2px',
              paddingLeft: rowIndex === 1 ? '18px' : '0',
              paddingRight: rowIndex === 1 ? '18px' : '0',
            }}
          >
            {row.map((char) => {
              const isConnected = !!connectionRecord[char];
              const isSelected = selectedPlug === char;
              return (
                <button 
                  key={char} 
                  type="button"
                  onClick={() => handlePlugClick(char)}
                  className="flex flex-col items-center focus:outline-none group cursor-pointer"
                  style={{ width: '30px', gap: '0px' }}
                >
                  {/* Socket Label */}
                  <span 
                    className="font-cinzel font-bold transition-colors"
                    style={{
                      fontSize: '7px',
                      color: isSelected ? '#c8a35a' : isConnected ? '#a8a090' : '#6b6354',
                    }}
                  >
                    {char}
                  </span>
                  
                  {/* The Socket */}
                  <div 
                    data-plug={char}
                    className="relative rounded-full flex flex-col items-center justify-center transition-all"
                    style={{
                      width: '20px',
                      height: '20px',
                      gap: '1px',
                      background: '#0a0908',
                      border: `1.5px solid ${isSelected ? '#c8a35a' : isConnected ? '#5a4d36' : '#2a2420'}`,
                      boxShadow: isSelected 
                        ? '0 0 8px rgba(200,163,90,0.4), inset 0 2px 4px rgba(0,0,0,0.8)' 
                        : 'inset 0 2px 4px rgba(0,0,0,0.8)',
                    }}
                  >
                    {/* Two jack holes */}
                    <div style={{
                      width: '5px', height: '5px',
                      borderRadius: '50%',
                      background: '#0f0d0b',
                      border: '1px solid #1a1714',
                      boxShadow: 'inset 0 1px 2px black',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div style={{ width: '2px', height: '2px', borderRadius: '50%', background: '#000' }} />
                    </div>
                    <div style={{
                      width: '5px', height: '5px',
                      borderRadius: '50%',
                      background: '#0f0d0b',
                      border: '1px solid #1a1714',
                      boxShadow: 'inset 0 1px 2px black',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div style={{ width: '2px', height: '2px', borderRadius: '50%', background: '#000' }} />
                    </div>

                    {/* Connected highlight ring */}
                    {isConnected && (
                      <div className="absolute inset-0 rounded-full pointer-events-none"
                        style={{ border: '1px solid rgba(138,106,47,0.4)' }}
                      />
                    )}

                    {/* Selection pulse */}
                    {isSelected && (
                      <div className="absolute inset-0 rounded-full animate-pulse pointer-events-none"
                        style={{ border: '1px solid #c8a35a' }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* SVG overlay for cables */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
        {connectionPairs.map(([from, to]) => {
          const pt1 = positions[from];
          const pt2 = positions[to];
          if (!pt1 || !pt2) return null;

          // Calculate a hanging curve path:
          const dx = pt2.x - pt1.x;
          const dy = pt2.y - pt1.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Hanging depth proportional to distance between sockets
          const sag = Math.max(30, distance * 0.4);
          
          const midX = (pt1.x + pt2.x) / 2;
          const midY = (pt1.y + pt2.y) / 2 + sag;

          // Curve path definition (quadratic bezier through midY sag point)
          const pathD = `M ${pt1.x} ${pt1.y} Q ${midX} ${midY} ${pt2.x} ${pt2.y}`;

          return (
            <g key={`${from}-${to}`}>
              {/* Cable Drop Shadow */}
              <path 
                d={pathD}
                fill="none"
                stroke="black"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.4"
                style={{ filter: 'blur(3px)', transform: 'translateY(4px)' }}
              />

              {/* Cable Outer Jacket (Cloth weave effect) */}
              <path 
                d={pathD}
                fill="none"
                stroke="#2a231b"
                strokeWidth="4.5"
                strokeLinecap="round"
                style={{
                  strokeDasharray: '3, 2',
                }}
              />

              {/* Cable Core color accent */}
              <path 
                d={pathD}
                fill="none"
                stroke="#c8a35a"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
              />

              {/* Plugs at both ends */}
              <circle cx={pt1.x} cy={pt1.y} r="4" fill="#5a4d36" stroke="#1c160e" strokeWidth="1" />
              <circle cx={pt2.x} cy={pt2.y} r="4" fill="#5a4d36" stroke="#1c160e" strokeWidth="1" />
              
              {/* Gold jack tips */}
              <circle cx={pt1.x} cy={pt1.y} r="1.5" fill="#d4af37" />
              <circle cx={pt2.x} cy={pt2.y} r="1.5" fill="#d4af37" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
