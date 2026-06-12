import { EnigmaMachine } from './components/EnigmaMachine';

function App() {
  return (
    <div 
      className="w-full flex items-center justify-center relative"
      style={{
        height: '100vh',
        overflow: 'hidden',
        /* Dark workbench / table surface */
        background: 'radial-gradient(ellipse at 50% 40%, #1a140f 0%, #0f0c09 70%, #070504 100%)',
      }}
    >
      {/* Subtle warm overhead light cast */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full pointer-events-none opacity-15"
        style={{
          background: 'radial-gradient(circle, #c8a35a 0%, transparent 70%)',
          filter: 'blur(100px)',
        }}
      />

      {/* The Enigma Machine */}
      <main className="relative z-10 w-full flex items-center justify-center px-4">
        <EnigmaMachine />
      </main>
    </div>
  );
}

export default App;
