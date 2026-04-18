import { useRef, useCallback } from 'react';

// Genera sonidos con Web Audio API (sin archivos externos)
export const useSound = () => {
  const ctxRef = useRef(null);

  const getCtx = () => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return ctxRef.current;
  };

  const playTone = useCallback((freq, duration, type = 'sine', gain = 0.15) => {
    try {
      const ctx  = getCtx();
      const osc  = ctx.createOscillator();
      const vol  = ctx.createGain();
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.type      = type;
      osc.frequency.value = freq;
      vol.gain.setValueAtTime(gain, ctx.currentTime);
      vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch { /* ignorar si el browser no lo soporta */ }
  }, []); // eslint-disable-line

  // Sonido de precio subiendo (compra)
  const playPriceUp = useCallback(() => {
    playTone(880, 0.12, 'sine', 0.12);
    setTimeout(() => playTone(1100, 0.1, 'sine', 0.08), 100);
  }, [playTone]);

  // Sonido de precio bajando (scheduler)
  const playPriceDown = useCallback(() => {
    playTone(440, 0.15, 'sine', 0.1);
    setTimeout(() => playTone(330, 0.12, 'sine', 0.07), 120);
  }, [playTone]);

  // Sonido de venta confirmada
  const playSaleConfirmed = useCallback(() => {
    playTone(660, 0.08, 'sine', 0.12);
    setTimeout(() => playTone(880, 0.08, 'sine', 0.10), 90);
    setTimeout(() => playTone(1100, 0.15, 'sine', 0.08), 180);
  }, [playTone]);

  return { playPriceUp, playPriceDown, playSaleConfirmed };
};
