import React, { useEffect, useState } from 'react';
import { ActivityLog, WeatherType } from '../types';
import { Terminal, Shield, Cpu, Flame, Volume2, VolumeX, RefreshCw } from 'lucide-react';
import { getMuteState, toggleMuted } from '../utils/audio';

interface StatusTerminalProps {
  weather: WeatherType;
  countdown: number; // 0 to 5000 milliseconds remaining
  logs: ActivityLog[];
  onClearLogs: () => void;
  statusText: string;
}

export const StatusTerminal: React.FC<StatusTerminalProps> = ({
  weather,
  countdown,
  logs,
  onClearLogs,
  statusText,
}) => {
  const [muted, setMuted] = useState(getMuteState());

  const handleToggleMute = () => {
    const nextMute = !muted;
    setMuted(nextMute);
    toggleMuted(nextMute);
  };

  // Convert ms count to decimal string (e.g. 5.0s, 3.4s)
  const secondsLeft = (countdown / 1000).toFixed(1);
  const isCountdownActive = countdown > 0;
  const progressRatio = isCountdownActive ? (countdown / 5000) * 100 : 0;

  return (
    <div
      id="ai-status-terminal"
      className="w-full bg-white/[0.03] border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl"
    >
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white/[0.04] border-b border-white/10">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="font-mono text-xs font-semibold text-slate-300 tracking-wider uppercase">
            AI CLI-WEATHER V2.5
          </span>
        </div>
        <div className="flex items-center space-x-3">
          {/* Sounds toggle */}
          <button
            id="mute-sound-btn"
            onClick={handleToggleMute}
            className={`p-1 rounded hover:bg-white/10 transition ${
              muted ? 'text-slate-500' : 'text-emerald-400'
            }`}
            title={muted ? 'Unmute procedural audio' : 'Mute procedural audio'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <div className="flex space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/50"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/50"></span>
          </div>
        </div>
      </div>

      {/* Dynamic Simulation Countdown and Status Details */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-white/5">
        {/* Core AI AI Status readout */}
        <div className="md:col-span-2 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400/70 font-semibold block">
              Global Climate Matrix
            </span>
            <h4
              id="ai-message-text"
              className="text-sm font-mono text-emerald-300 min-h-[40px] leading-relaxed transition-all duration-300"
            >
              &gt; {statusText}
            </h4>
          </div>

          {/* Diagnostics Panel Grid */}
          <div className="grid grid-cols-3 gap-2 mt-2 font-mono text-[10px] text-slate-400">
            <div className="bg-white/5 p-1.5 rounded border border-white/5">
              <span className="text-slate-500 block">SYSTEM LOAD</span>
              <span className="text-slate-300 font-semibold uppercase">
                {isCountdownActive ? '83.2% (TRANS)' : '12.4% (STABLE)'}
              </span>
            </div>
            <div className="bg-white/5 p-1.5 rounded border border-white/5">
              <span className="text-slate-500 block">WEATHER MATRIX</span>
              <span className="text-slate-300 font-semibold uppercase">{weather}</span>
            </div>
            <div className="bg-white/5 p-1.5 rounded border border-white/5">
              <span className="text-slate-500 block">ION-RATIO</span>
              <span className="text-slate-300 font-semibold uppercase">
                {weather === 'sunny'
                  ? '0.04%'
                  : weather === 'rainy'
                    ? '44.8%'
                    : weather === 'thunderstorm'
                      ? '92.1%'
                      : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Phase Countdown Display */}
        <div className="flex flex-col justify-between bg-white/[0.02] p-3.5 rounded-2xl border border-white/10">
          <div className="flex justify-between items-baseline mb-2">
            <span className="font-mono text-[10px] font-medium text-slate-400">SUMMON DURATION</span>
            <span
              id="countdown-timer-value"
              className="font-mono text-sm font-bold text-emerald-400 animate-pulse"
            >
              {isCountdownActive ? `${secondsLeft}s` : '0.0s'}
            </span>
          </div>

          {/* Visual progress bar */}
          <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/10 mb-2">
            <div
              id="countdown-progress-bar"
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-450 transition-all duration-100 ease-out"
              style={{ width: `${progressRatio}%` }}
            />
          </div>

          <p className="text-[9px] font-mono text-slate-500 text-center leading-tight">
            {isCountdownActive
              ? `Temporary atmosphere forced. Automatic cleanup in ${secondsLeft}s.`
              : 'Ambient baseline steady. Standing by for weather stimulus input.'}
          </p>
        </div>
      </div>

      {/* Terminal Logs readout */}
      <div className="p-4 bg-black/30">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10.5px] text-slate-400 flex items-center space-x-1">
            <Terminal className="w-3.5 h-3.5 text-slate-450" />
            <span>ACTIVITY LOGGER</span>
          </span>
          <button
            id="clear-logs-btn"
            onClick={onClearLogs}
            className="font-mono text-[9px] text-slate-500 hover:text-slate-300 flex items-center space-x-1"
          >
            <RefreshCw className="w-2.5 h-2.5" />
            <span>CLR LOGS</span>
          </button>
        </div>

        {/* Rolling log rows */}
        <div
          id="terminal-rolling-logs"
          className="max-h-[140px] overflow-y-auto font-mono text-[10px] space-y-1.5 scrollbar-thin transition-all pr-2"
        >
          {logs.map((log) => (
            <div key={log.id} className="flex items-start space-x-1.5 leading-relaxed">
              <span className="text-slate-600 select-none font-medium">[{log.timestamp}]</span>
              <span
                className={`flex-1 ${
                  log.type === 'success'
                    ? 'text-cyan-400'
                    : log.type === 'warn'
                      ? 'text-yellow-400'
                      : log.type === 'system'
                        ? 'text-indigo-400'
                        : 'text-slate-300'
                }`}
              >
                {log.message}
              </span>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-slate-600 italic text-[10px]">No logs generated in this session.</p>
          )}
        </div>
      </div>
    </div>
  );
};
