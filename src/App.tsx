import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherType, WeatherConfig, ActivityLog } from './types';
import { WeatherCanvas } from './components/WeatherCanvas';
import { WeatherCard } from './components/WeatherCard';
import { StatusTerminal } from './components/StatusTerminal';
import { playWeatherSound, playClickSound } from './utils/audio';
import { Cloud, Sun, ToggleLeft, Activity, Info, HelpCircle } from 'lucide-react';

const WEATHER_CONFIGS: WeatherConfig[] = [
  {
    id: 'sunny',
    name: 'Sunny',
    icon: '☀️',
    color: 'amber',
    glowColor: '245,158,11',
    gradient: 'from-amber-950/40 via-slate-950 to-slate-950',
    ambientClass: 'bg-amber-900/10 shadow-[inset_0_0_100px_rgba(245,158,11,0.05)]',
    description: 'Golden solar rays, warm atmospheric glows, and rising solar dust.',
    subtitle: 'Solar Radiance',
    summonPhrase: 'AI is aligning solar arrays and generating local thermosphere currents...',
    soundName: 'Sun',
  },
  {
    id: 'rainy',
    name: 'Rainy',
    icon: '🌧️',
    color: 'sky',
    glowColor: '14,165,233',
    gradient: 'from-sky-950/40 via-slate-950 to-slate-950',
    ambientClass: 'bg-sky-950/10 shadow-[inset_0_0_100px_rgba(14,165,233,0.05)]',
    description: 'Angled raindrops, splashing droplets, and dark moody cloud layers.',
    subtitle: 'Hydration Cycle',
    summonPhrase: 'AI is seeding clouds with condensation nuclei. Precipitation active...',
    soundName: 'CloudRain',
  },
  {
    id: 'snowy',
    name: 'Snowy',
    icon: '❄️',
    color: 'blue',
    glowColor: '59,130,246',
    gradient: 'from-blue-950/30 via-slate-950 to-slate-950',
    ambientClass: 'bg-blue-900/10 shadow-[inset_0_0_100px_rgba(96,165,250,0.06)]',
    description: 'Gentle swirling, sinusoidal drifting snowflakes and frost vignette rings.',
    subtitle: 'Cryo Genesis',
    summonPhrase: 'AI is suppressing ambient thermal fields. Synthesizing ice crystal lattices...',
    soundName: 'Snowflake',
  },
  {
    id: 'thunderstorm',
    name: 'Thunderstorm',
    icon: '⛈️',
    color: 'indigo',
    glowColor: '99,102,241',
    gradient: 'from-indigo-950/40 via-slate-950 to-slate-950',
    ambientClass: 'bg-indigo-950/15 shadow-[inset_0_0_100px_rgba(99,102,241,0.08)]',
    description: 'Heavy pouring water flows, stormy skies, and bright procedurally generated lightning bolts.',
    subtitle: 'Electric Surge',
    summonPhrase: 'AI is generating high electrostatic differential. Static charges priming...',
    soundName: 'CloudLightning',
  },
  {
    id: 'spring',
    name: 'Spring Breeze',
    icon: '🌸',
    color: 'pink',
    glowColor: '236,72,153',
    gradient: 'from-pink-950/30 via-slate-950 to-slate-950',
    ambientClass: 'bg-pink-900/10 shadow-[inset_0_0_100px_rgba(236,72,153,0.05)]',
    description: 'Soft fluttering pink cherry blossom petals (sakura) drifting with the wind gusts.',
    subtitle: 'Flora Awakening',
    summonPhrase: 'AI is blowing warm spring draft matrices and scattering botanical petals...',
    soundName: 'Wind',
  },
  {
    id: 'autumn',
    name: 'Autumn',
    icon: '🍂',
    color: 'orange',
    glowColor: '249,115,22',
    gradient: 'from-orange-950/30 via-slate-950 to-slate-950',
    ambientClass: 'bg-orange-900/10 shadow-[inset_0_0_100px_rgba(249,115,22,0.05)]',
    description: 'Crisp rustic orange, red, and yellow deciduous leaves tumbling and spinning down.',
    subtitle: 'Gold Decadence',
    summonPhrase: 'AI is dehydrating local vegetation layers and creating crisp, swirling updrafts...',
    soundName: 'Leaf',
  },
];

export default function App() {
  const [activeWeather, setActiveWeather] = useState<WeatherType>('idle');
  const [countdown, setCountdown] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('AI standing by. Select a primary matrix below to initiate climatic synthesis.');
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Sound toggle state (UI indicator clone)
  const countdownIntervalRef = useRef<number | null>(null);

  // Helper to format timestamps for logger
  const getFormattedTime = () => {
    const d = new Date();
    return d.toTimeString().split(' ')[0];
  };

  // Helper to push a new activity log
  const pushLog = (message: string, type: 'info' | 'success' | 'warn' | 'system' = 'info') => {
    const timestamp = getFormattedTime();
    setLogs((prev) => [
      {
        id: Math.random().toString(),
        timestamp,
        message,
        type,
      },
      ...prev,
    ]);
  };

  // Seed initial system logs on mount
  useEffect(() => {
    pushLog('AI Climatic Control Console booted successfully.', 'success');
    pushLog('Baseline ambient thermal sensors online. Temperature stable.', 'info');
    pushLog('Procedural synthesizer modules calibrated and ready.', 'system');
  }, []);

  // Handle countdown interval and resetting to idle
  useEffect(() => {
    if (activeWeather !== 'idle' && countdown > 0) {
      countdownIntervalRef.current = window.setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 100) {
            // End of simulation! transition back to idle
            clearInterval(countdownIntervalRef.current!);
            setActiveWeather('idle');
            setStatusText('Cycled back to ambient baseline. Waiting for weather stimulus instruction...');
            pushLog('Atmospheric duration completed. Re-centering baseline.', 'system');
            return 0;
          }
          return prev - 100;
        });
      }, 100);
    }

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [activeWeather, countdown]);

  // Command button callback
  const handleSummonWeather = (type: WeatherType) => {
    // Stop any existing intervals
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }

    const config = WEATHER_CONFIGS.find((c) => c.id === type);
    if (!config) return;

    // Transition
    setActiveWeather(type);
    setCountdown(5000); // 5 seconds
    setStatusText(config.summonPhrase);
    
    // Play synthesizer sound
    playWeatherSound(type);

    // Logs
    pushLog(`SUMMON REQUEST: Climatic protocol "${config.name.toUpperCase()}"`, 'system');
    pushLog(`Initiating local atmospheric overlay changes (Target Duration: 5.0 seconds).`, 'warn');
    
    if (type === 'sunny') {
      pushLog('Activating solar arrays and adjusting ozone absorption parameters.', 'info');
    } else if (type === 'rainy') {
      pushLog('Injecting micro-droplet condensation elements inside clouds.', 'info');
    } else if (type === 'snowy') {
      pushLog('Freezing local air layer. Crystal structure forms at 1800m.', 'info');
    } else if (type === 'thunderstorm') {
      pushLog('Draining ground electrostatic charges to initiate lightning grids.', 'info');
    } else if (type === 'spring') {
      pushLog('Generating warm moist drafts. Distributing floral sakura items.', 'info');
    } else if (type === 'autumn') {
      pushLog('Triggering decay protocols for maple foliage. Tuning tumbling spins.', 'info');
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  // Get current active config
  const currentConfig = WEATHER_CONFIGS.find((c) => c.id === activeWeather);

  // Background style based on active weather state
  const backgroundGradientClass = currentConfig
    ? currentConfig.gradient
    : 'from-indigo-950/10 via-slate-950 to-slate-950';

  return (
    <div
      id="app-root-container"
      className="min-h-screen relative overflow-x-hidden flex flex-col items-center justify-center p-4 md:p-8 transition-all duration-1000 bg-[#050510]"
    >
      {/* Decorative Vibrant Palette Auroras */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] aurora-glow-element" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-600/20 rounded-full blur-[120px] aurora-glow-element" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-500/10 rounded-full blur-[100px] aurora-glow-element" />
      </div>

      {/* Realistic Weather Simulation Canvas Overlay */}
      <WeatherCanvas weather={activeWeather} />

      {/* Main glassmorphism panels wrapper */}
      <div
        id="main-glassmorphism-panel"
        className="w-full max-w-5xl bg-white/5 backdrop-blur-3xl rounded-[40px] border border-white/10 shadow-[0_32px_64px_rgba(0,0,0,0.5)] p-6 md:p-12 relative z-20 flex flex-col space-y-8"
      >
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/10 pb-6 gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <div className="p-1 px-2.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono text-[10px] tracking-widest font-bold uppercase">
                COGNITIVE CLIMATE MATRIX
              </div>
              <div className="flex items-center space-x-1 font-mono text-xs text-slate-400">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse mr-1 animate-ping"></span>
                <span>NEURAL PROTOCOL ACTIVE</span>
              </div>
            </div>
            
            <h1
              id="app-heading-title"
              className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight"
            >
              AI Weather <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Controller</span>
            </h1>
            
            <p
              id="app-sub-heading-info"
              className="text-slate-400 text-sm md:text-base font-medium max-w-2xl"
            >
              Neural Environmental Simulation Interface — v2.4.0
            </p>
          </div>

          {/* Core Status indicator */}
          <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center p-3 px-4 rounded-2xl bg-white/5 border border-white/10 font-mono text-[10px] text-slate-400 min-w-[150px] gap-2">
            <span className="flex items-center space-x-1.5 ">
              <Activity className="w-3.5 h-3.5 text-cyan-450 animate-pulse" />
              <span>MATRIX TUNING</span>
            </span>
            <span className="text-cyan-400 font-bold uppercase tracking-wider text-right">
              {activeWeather === 'idle' ? 'Ambient baseline' : `${activeWeather}`}
            </span>
          </div>
        </header>

        {/* Primary Command CoreGrid Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Main Controls columns (left side 3 parts) */}
          <section className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-medium text-xs text-slate-400 tracking-wider uppercase flex items-center space-x-2">
                <span>1. Primary Atmospheric Matrices</span>
              </h3>
              <p className="text-[10px] font-mono text-slate-500 uppercase">Click matrix to force overrule</p>
            </div>

            {/* Grid of Weather Cards */}
            <div id="weather-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {WEATHER_CONFIGS.map((config) => (
                <WeatherCard
                  key={config.id}
                  config={config}
                  isActive={activeWeather === config.id}
                  isDisabled={activeWeather !== 'idle' && activeWeather !== config.id}
                  onClick={() => handleSummonWeather(config.id)}
                />
              ))}
            </div>
          </section>

          {/* Monitoring Terminal + Stats (right side 2 parts) */}
          <section className="lg:col-span-2 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-medium text-xs text-slate-400 tracking-wider uppercase flex items-center space-x-2">
                  <span>2. Neural Diagnostics</span>
                </h3>
                <span className="p-0.5 px-2 bg-white/5 border border-white/10 rounded font-mono text-[9px] text-indigo-400">
                  STATIC ENTHALPY
                </span>
              </div>

              {/* Status Terminal (Progress Bar + Custom System Logs) */}
              <StatusTerminal
                weather={activeWeather}
                countdown={countdown}
                logs={logs}
                onClearLogs={handleClearLogs}
                statusText={statusText}
              />
            </div>

            {/* Footer tips panel */}
            <div className="p-4 rounded-3xl bg-white/[0.02] border border-white/10 flex items-start space-x-3">
              <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h5 className="font-sans font-semibold text-[11px] text-slate-300">Summoning Protocol:</h5>
                <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                  The climate core runs on a 5-second phase lock. Once activated, the interface locks down security protocols until the particle arrays run dry. Clicking card sounds are generated synthetically using local Web Oscillators.
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* System Controls Bottom Panel Bar - Styled exactly as Vibrant Palette theme specs */}
        <div className="mt-4 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
              {activeWeather !== 'idle' ? (
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-400"></span>
                </span>
              ) : (
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400/50 animate-pulse"></div>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">System Status</p>
              <p className="text-sm text-cyan-400 font-mono">
                {activeWeather !== 'idle' ? `Summoning dynamic ${activeWeather} arrays...` : 'AI is analyzing local atmospheric pressures...'}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 justify-between w-full md:w-auto">
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-bold">CPU Load</p>
              <p className="text-white font-mono text-sm">{activeWeather !== 'idle' ? '83.2%' : '12.4%'}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-bold">Neural Latency</p>
              <p className="text-white font-mono text-sm">{activeWeather !== 'idle' ? '12ms' : '4ms'}</p>
            </div>
            <button
              id="reset-core-action-btn"
              onClick={() => {
                playClickSound();
                setActiveWeather('idle');
                setCountdown(0);
                setStatusText('Ambient baseline steady. AI core has been successfully reset.');
                pushLog('System reset initiated by operator. Ambient equilibrium restored.', 'warn');
              }}
              className="px-8 py-2.5 bg-white text-black font-bold rounded-full text-sm tracking-tight hover:bg-slate-200 active:scale-95 transition-all cursor-pointer shadow-lg hover:shadow-white/5"
            >
              Reset Core
            </button>
          </div>
        </div>

        {/* Footer Credit Line */}
        <footer className="pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between font-mono text-[9px] text-slate-600 gap-2">
          <span>AI WEATHER SIMULATION DASHBOARD // ALL SYNAPSE LINKS SECURE</span>
          <span className="flex items-center space-x-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
            <span>SYSTEM RECTIFIER STATUS: ACTIVE</span>
          </span>
        </footer>
      </div>

      {/* Margins Credit Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-slate-600 uppercase tracking-[0.4em] font-normal pointer-events-none italic text-center w-full z-10 hidden md:block select-none">
        Environmental Manipulation Protocol Active
      </div>
    </div>
  );
}
