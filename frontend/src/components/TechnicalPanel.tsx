import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Info, Cpu, X, ShieldAlert, ArrowRight } from 'lucide-react';
import type { TraceData, WiringInfo } from '../lib/api';

interface TechnicalPanelProps {
  lastTrace: TraceData | null;
  wiringInfo: WiringInfo | null;
  wiringHistory: string[];
  positions: string;
}

export const TechnicalPanel: React.FC<TechnicalPanelProps> = ({
  lastTrace,
  wiringInfo,
  wiringHistory,
  positions
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'trace' | 'dynamic' | 'security'>('trace');

  return (
    <>
      {/* Drawer Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        className="fixed top-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-stone-900 border border-stone-700 hover:border-amber-600 hover:bg-stone-850 text-stone-200 shadow-2xl transition-all cursor-pointer group"
      >
        <Settings className="w-4 h-4 text-amber-500 group-hover:rotate-45 transition-transform duration-300" />
        <span className="text-xs font-serif tracking-wider font-semibold">Modo Técnico</span>
      </button>

      {/* Slide-out Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black z-40 cursor-pointer"
            />

            {/* Sidebar Casing */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#13110f] border-l border-stone-800 text-stone-300 z-50 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.85)] font-mono text-xs"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-4 border-b border-stone-850 bg-[#1a1715]">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-500" />
                  <span className="font-serif text-sm font-bold text-stone-200 tracking-wider">
                    ANALIZADOR ENIGMA
                  </span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  type="button"
                  className="p-1 rounded bg-stone-900 border border-stone-800 hover:bg-stone-800 transition-colors text-stone-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs Nav */}
              <div className="flex border-b border-stone-850 bg-stone-950">
                {(['trace', 'dynamic', 'security'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    type="button"
                    className={`flex-1 py-3 text-center border-b-2 font-serif text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      activeTab === tab 
                        ? 'border-amber-600 text-amber-500 bg-stone-900/50' 
                        : 'border-transparent text-stone-500 hover:text-stone-300'
                    }`}
                  >
                    {tab === 'trace' && 'Traza Eléctrica'}
                    {tab === 'dynamic' && 'Rotor Dinámico'}
                    {tab === 'security' && 'Seguridad'}
                  </button>
                ))}
              </div>

              {/* Scrollable Content Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* ─── TAB 1: ELECTRICAL TRACE ─── */}
                {activeTab === 'trace' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-stone-950 rounded border border-stone-900 text-stone-400">
                      <p className="font-serif text-[11px] text-amber-600 font-bold mb-1">CÓMO CIFRA ENIGMA</p>
                      La corriente eléctrica fluye desde el teclado a través del plugboard, viaja por los 3 rotores de derecha a izquierda, golpea el reflector, regresa por los rotores en orden inverso, cruza el plugboard y enciende una bombilla.
                    </div>

                    {lastTrace ? (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold pb-2 border-b border-stone-850">
                          <span>ÚLTIMO CARÁCTER: '{lastTrace.input_char}'</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>CIFRADO: '{lastTrace.output_char}'</span>
                        </div>
                        
                        <div className="relative border-l-2 border-emerald-900 pl-4 py-2 space-y-4">
                          {lastTrace.steps.map((step, index) => {
                            // Find corresponding step label translation
                            let label = step.name;
                            if (step.name === 'Keyboard') label = 'Entrada (Teclado)';
                            else if (step.name === 'Plugboard Forward') label = 'Clavijero (Plugboard →)';
                            else if (step.name === 'Rotor Right Forward') label = 'Rotor III (Derecho →)';
                            else if (step.name === 'Rotor Middle Forward') label = 'Rotor II (Medio →)';
                            else if (step.name === 'Rotor Left Forward') label = 'Rotor I (Izquierdo →)';
                            else if (step.name === 'Reflector') label = 'Reflector B';
                            else if (step.name === 'Rotor Left Backward') label = 'Rotor I (Izquierdo ←)';
                            else if (step.name === 'Rotor Middle Backward') label = 'Rotor II (Medio ←)';
                            else if (step.name === 'Rotor Right Backward') label = 'Rotor III (Derecho ←)';
                            else if (step.name === 'Plugboard Backward') label = 'Clavijero (Plugboard ←)';
                            else if (step.name === 'Lampboard') label = 'Salida (Lampboard)';

                            return (
                              <div key={index} className="relative">
                                {/* Bullet indicator */}
                                <div className="absolute left-[-22px] top-1.5 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                                
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="text-[10px] font-bold text-stone-300">{label}</div>
                                    <div className="text-[9px] text-stone-500 font-mono">
                                      Camino: {step.input} → {step.output}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 font-bold font-mono">
                                    <span className="px-1.5 py-0.5 rounded bg-stone-900 text-stone-400">{step.input}</span>
                                    <span className="text-emerald-500">→</span>
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 shadow-[inset_0_0_3px_rgba(16,185,129,0.3)]">{step.output}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-stone-600 border border-dashed border-stone-850 rounded">
                        <Info className="w-8 h-8 mb-2 opacity-50" />
                        <span>Presioná una tecla para ver la traza.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── TAB 2: DYNAMIC WIRING INFO ─── */}
                {activeTab === 'dynamic' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-stone-950 rounded border border-stone-900 text-stone-400">
                      <p className="font-serif text-[11px] text-amber-600 font-bold mb-1">DYNAMIC ROTOR WIRING</p>
                      El rotor derecho (Rotor III) altera su cableado interno de forma determinista usando el generador LCG (semilla fija = 42) cada vez que completa un giro completo (26 pasos).
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-stone-300">
                      <div className="p-3 bg-stone-900/40 rounded border border-stone-850">
                        <span className="text-stone-500 text-[10px]">Semilla LCG</span>
                        <div className="text-lg font-bold text-amber-500 font-serif">42</div>
                      </div>
                      <div className="p-3 bg-stone-900/40 rounded border border-stone-850">
                        <span className="text-stone-500 text-[10px]">Frecuencia</span>
                        <div className="text-sm font-bold text-stone-350">Cada 26 pasos</div>
                      </div>
                      <div className="p-3 bg-stone-900/40 rounded border border-stone-850">
                        <span className="text-stone-500 text-[10px]">Pasos del Rotor</span>
                        <div className="text-base font-bold text-stone-300">
                          {wiringInfo?.step_count ?? 0}
                        </div>
                      </div>
                      <div className="p-3 bg-stone-900/40 rounded border border-stone-850 col-span-1">
                        <span className="text-stone-500 text-[10px]">Total Cambios</span>
                        <div className="text-base font-bold text-rose-500">
                          {wiringInfo?.num_changes ?? 0}
                        </div>
                      </div>
                    </div>

                    {wiringInfo && (
                      <div className="space-y-2">
                        <div className="text-[10px] text-stone-400 font-bold border-b border-stone-850 pb-1">
                          MAPA DE CABLEADO ACTUAL (ROTOR III)
                        </div>
                        
                        <div className="p-2.5 bg-stone-950 rounded border border-stone-900 font-mono text-[9px] break-all leading-relaxed text-rose-400 select-all shadow-inner">
                          {wiringInfo.current_wiring}
                        </div>
                        <div className="flex justify-between text-[8px] text-stone-500">
                          <span>A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</span>
                          <span>(Mapeado)</span>
                        </div>
                      </div>
                    )}

                    {/* Change History log */}
                    <div className="space-y-2">
                      <div className="text-[10px] text-stone-400 font-bold border-b border-stone-850 pb-1">
                        HISTORIAL DE REORDENAMIENTOS
                      </div>
                      <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-2">
                        {wiringHistory.length > 0 ? (
                          wiringHistory.map((wiring, idx) => (
                            <div key={idx} className="flex justify-between items-center text-[9px] py-1 px-2 bg-stone-950 border border-stone-900 rounded font-mono">
                              <span className="text-rose-500 font-semibold">Config #{idx + 1}</span>
                              <span className="text-stone-400 truncate max-w-[200px]" title={wiring}>{wiring}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4 text-stone-600 italic">
                            Ningún cambio aún (da 26 pasos con Rotor III).
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── TAB 3: SECURITY ANALYSIS ─── */}
                {activeTab === 'security' && (
                  <div className="space-y-4">
                    <div className="p-3 bg-stone-950 rounded border border-stone-900 text-stone-400">
                      <p className="font-serif text-[11px] text-amber-600 font-bold mb-1">CÁLCULO DEL ESPACIO DE CLAVES (KEYSPACE)</p>
                      El keyspace determina el número total de posibles configuraciones iniciales que tiene la máquina. Mide su robustez contra ataques de fuerza bruta.
                    </div>

                    <div className="space-y-3">
                      {/* Metric Card Enigma clásica */}
                      <div className="p-3 bg-stone-900/30 rounded border border-stone-850">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-stone-400 font-serif font-bold text-[10px]">ENIGMA HISTÓRICA (Wehrmacht)</span>
                          <span className="text-[10px] bg-amber-950 text-amber-400 border border-amber-850 rounded px-1">Clásica</span>
                        </div>
                        <div className="text-base font-bold text-amber-500">~ 1.58 x 10²⁰ claves</div>
                        <p className="text-[9px] text-stone-500 mt-1 leading-relaxed">
                          Basado en 3 rotores de 5 posibles, ring settings, posiciones iniciales y 10 conexiones de plugboard.
                        </p>
                      </div>

                      {/* Metric Card Enigma Dinámica */}
                      <div className="p-3 bg-stone-950 rounded border-2 border-emerald-950 shadow-[0_0_12px_rgba(16,185,129,0.05)]">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-emerald-400 font-serif font-extrabold text-[10px]">ENIGMA DINÁMICA DE ESTE PROYECTO</span>
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 rounded px-1 font-bold">Mejorada</span>
                        </div>
                        <div className="text-base font-extrabold text-emerald-400">Teóricamente Infinito*</div>
                        <p className="text-[9px] text-stone-400 mt-1 leading-relaxed">
                          Al cambiar dinámicamente el cableado interno en cada revolución, la secuencia de cifrado rompe la naturaleza periódica de la máquina. El texto cifrado no repite patrones a largo plazo, anulando ataques históricos (como el de Marian Rejewski o Alan Turing basados en ciclos y hojas perforadas).
                        </p>
                      </div>

                      {/* Config details */}
                      <div className="p-3 bg-stone-900/20 rounded border border-stone-850 space-y-2">
                        <div className="text-[10px] text-stone-500 font-bold">CONFIGURACIÓN PREDEFINIDA DE LA EXPOSICIÓN</div>
                        <div className="grid grid-cols-2 gap-y-1.5 text-[10px] text-stone-300 font-mono">
                          <div>Orden Rotores:</div>
                          <div className="text-amber-500 font-semibold">I - II - III</div>

                          <div>Posición inicial:</div>
                          <div className="text-amber-500 font-semibold">{positions} (Inicia AAA)</div>

                          <div>Anillos (Ring):</div>
                          <div className="text-stone-400">AAA</div>

                          <div>Reflector:</div>
                          <div className="text-stone-400">B</div>

                          <div>Plugboard:</div>
                          <div className="text-emerald-400 font-semibold">AB CD EF GH IJ</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar Footer */}
              <div className="p-4 border-t border-stone-850 bg-stone-950 text-[9px] text-stone-500 text-center flex flex-col gap-1 items-center">
                <span>Proyecto Enigma Universitario con Dynamic Rotor Wiring</span>
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-emerald-500" /> Criptografía Avanzada Experimental
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
