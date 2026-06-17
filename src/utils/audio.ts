/**
 * Procedural web audio synthesizer for custom UI sound effects.
 * Safe-guarded against browser policies and environment restrictions.
 */

let audioCtx: AudioContext | null = null;
let isMutedGlobal = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioContextClass();
    } catch (e) {
      console.warn('Failed to initialize AudioContext:', e);
    }
  }

  // Resume context if suspended (browser security blocks autoplay)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

export const toggleMuted = (muted: boolean) => {
  isMutedGlobal = muted;
};

export const getMuteState = () => {
  return isMutedGlobal;
};

export function playClickSound() {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  } catch (e) {
    // Fail silently to avoid interrupting interface
  }
}

export function playWeatherSound(type: string) {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    
    if (type === 'sunny') {
      // Warm solar chime (arpeggio synth)
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.05, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } else if (type === 'rainy') {
      // Procedural soft rain drops (quick successive water-like drops)
      for (let i = 0; i < 6; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const delay = i * 0.06 + Math.random() * 0.03;
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200 - i * 120, now + delay);
        osc.frequency.exponentialRampToValueAtTime(300, now + delay + 0.05);
        
        gain.gain.setValueAtTime(0.04, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.07);
      }
    } else if (type === 'snowy') {
      // Clear crystalline light metal bells
      const freqs = [880, 1174.66, 1318.51, 1760]; // A5, D6, E6, A6
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(0, now + idx * 0.04);
        gain.gain.linearRampToValueAtTime(0.03, now + idx * 0.04 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.6);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.7);
      });
    } else if (type === 'thunderstorm') {
      // Distant sub rumble and electric lighting crackle
      // 1. Bass Rumble (Low frequency oscillation)
      const rumbleOsc = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      rumbleOsc.type = 'triangle';
      rumbleOsc.frequency.setValueAtTime(60, now);
      rumbleOsc.frequency.linearRampToValueAtTime(35, now + 0.8);
      
      rumbleGain.gain.setValueAtTime(0.12, now);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      
      rumbleOsc.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumbleOsc.start(now);
      rumbleOsc.stop(now + 1.3);

      // 2. High Spark Crackle
      const crackleOsc = ctx.createOscillator();
      const crackleGain = ctx.createGain();
      crackleOsc.type = 'sawtooth';
      crackleOsc.frequency.setValueAtTime(180, now + 0.05);
      crackleOsc.frequency.setValueAtTime(150, now + 0.08);
      
      crackleGain.gain.setValueAtTime(0.04, now + 0.05);
      crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      
      crackleOsc.connect(crackleGain);
      crackleGain.connect(ctx.destination);
      crackleOsc.start(now + 0.05);
      crackleOsc.stop(now + 0.25);
    } else if (type === 'spring') {
      // Whistling warm gentle spring breeze (flute-like sweep)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, now);
      osc1.frequency.exponentialRampToValueAtTime(510, now + 0.4);
      osc1.frequency.exponentialRampToValueAtTime(460, now + 0.8);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(660, now + 0.05);
      osc2.frequency.exponentialRampToValueAtTime(760, now + 0.45);
      osc2.frequency.exponentialRampToValueAtTime(690, now + 0.8);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.05, now + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.9);
      osc2.stop(now + 0.9);
    } else if (type === 'autumn') {
      // Rustling wind blowing leaves (filtered wind feel)
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.8);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(650, now + 0.4);
      filter.frequency.exponentialRampToValueAtTime(250, now + 0.8);
      filter.Q.setValueAtTime(3.0, now);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.08, now + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.95);
    }
  } catch (e) {
    // Fail silently to avoid interrupting key controls
  }
}
