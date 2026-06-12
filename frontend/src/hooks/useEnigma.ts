import { useState, useEffect, useCallback, useRef } from 'react';
import { enigmaApi } from '../lib/api';
import type { TraceData, WiringInfo } from '../lib/api';

export const useEnigma = () => {
  const [positions, setPositions] = useState<string>("AAA");
  const [activeLamp, setActiveLamp] = useState<string | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [outputText, setOutputText] = useState<string>("");
  const [lastTrace, setLastTrace] = useState<TraceData | null>(null);
  const [wiringInfo, setWiringInfo] = useState<WiringInfo | null>(null);
  const [wiringHistory, setWiringHistory] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [plugboardConnections, setPlugboardConnections] = useState<[string, string][]>([]);

  // Use a ref to keep track of currently active keys to prevent keydown auto-repeat triggers
  const activeKeysRef = useRef<Set<string>>(new Set());
  const isProcessingRef = useRef(false);

  // Sync initial state from backend
  const fetchStatus = useCallback(async () => {
    try {
      const status = await enigmaApi.getStatus();
      setPositions(status.positions);
      setInputText(status.input_text);
      setOutputText(status.output_text);
      setWiringInfo(status.wiring_info);

      if (status.config && status.config.plugboard) {
        const pbStr = status.config.plugboard;
        if (pbStr === "Sin cables") {
          setPlugboardConnections([]);
        } else {
          const pairs = pbStr.split(" ").map(p => [p[0], p[1]] as [string, string]);
          setPlugboardConnections(pairs);
        }
      }
      
      const historyRes = await enigmaApi.getWiringHistory();
      setWiringHistory(historyRes.history);
    } catch (error) {
      console.error("Failed to fetch initial Enigma status", error);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const processCharacter = useCallback(async (char: string) => {
    if (isProcessingRef.current) return;
    const upperChar = char.toUpperCase();
    if (!/^[A-Z]$/.test(upperChar)) return;

    isProcessingRef.current = true;
    setIsProcessing(true);
    setPressedKey(upperChar);

    try {
      const result = await enigmaApi.encryptChar(upperChar);
      setPositions(result.positions);
      setInputText(result.input_text);
      setOutputText(result.output_text);
      setLastTrace(result.trace);
      setWiringInfo(result.wiring_info);
      setActiveLamp(result.encrypted);

      // If wiring changed, update wiring history
      if (result.wiring_change) {
        const historyRes = await enigmaApi.getWiringHistory();
        setWiringHistory(historyRes.history);
      }
    } catch (error) {
      console.error("Encryption failed", error);
    } finally {
      setIsProcessing(false);
      isProcessingRef.current = false;
    }
  }, []);

  const releaseKey = useCallback((char: string) => {
    const upperChar = char.toUpperCase();
    setPressedKey((prev) => (prev === upperChar ? null : prev));
    setActiveLamp((prev) => (prev === prev && activeLamp !== null ? null : null));
    // Always clear active lamp on release
    setActiveLamp(null);
  }, [activeLamp]);

  const reset = async () => {
    try {
      await enigmaApi.reset();
      setPositions("AAA");
      setInputText("");
      setOutputText("");
      setLastTrace(null);
      setActiveLamp(null);
      setPressedKey(null);
      
      const status = await enigmaApi.getStatus();
      setWiringInfo(status.wiring_info);
      setWiringHistory([]);
      
      if (status.config && status.config.plugboard) {
        const pbStr = status.config.plugboard;
        if (pbStr === "Sin cables") {
          setPlugboardConnections([]);
        } else {
          const pairs = pbStr.split(" ").map(p => [p[0], p[1]] as [string, string]);
          setPlugboardConnections(pairs);
        }
      }
    } catch (error) {
      console.error("Failed to reset Enigma", error);
    }
  };

  const updatePlugboard = useCallback(async (pairs: [string, string][]) => {
    try {
      const result = await enigmaApi.updatePlugboard(pairs);
      if (result.status === "ok") {
        setPlugboardConnections(pairs);
      }
    } catch (error) {
      console.error("Failed to update plugboard", error);
    }
  }, []);

  // Auto test: types out "ABCDEFGHIJKLMNOPQRSTUVWXYZ" automatically with delays
  const runAutoTest = async () => {
    await reset();
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < alphabet.length; i++) {
      const char = alphabet[i];
      // Simulate keydown
      await processCharacter(char);
      // Wait to simulate keypress duration
      await new Promise((resolve) => setTimeout(resolve, 200));
      // Release key
      releaseKey(char);
      // Wait between keys
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  };

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if user is typing in an input/textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        e.preventDefault();
        if (activeKeysRef.current.has(key)) return; // Prevent auto-repeat
        activeKeysRef.current.add(key);
        processCharacter(key);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        activeKeysRef.current.delete(key);
        releaseKey(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [processCharacter, releaseKey]);

  return {
    positions,
    activeLamp,
    pressedKey,
    inputText,
    outputText,
    lastTrace,
    wiringInfo,
    wiringHistory,
    isProcessing,
    plugboardConnections,
    updatePlugboard,
    processCharacter,
    releaseKey,
    reset,
    runAutoTest
  };
};
