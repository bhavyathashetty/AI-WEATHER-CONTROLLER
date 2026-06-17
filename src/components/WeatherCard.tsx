import React from 'react';
import { motion } from 'motion/react';
import { WeatherConfig } from '../types';
import * as Icons from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface WeatherCardProps {
  config: WeatherConfig;
  isActive: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  config,
  isActive,
  isDisabled,
  onClick,
}) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'Sun':
        return <Icons.Sun className="w-5 h-5 text-amber-400" />;
      case 'CloudRain':
        return <Icons.CloudRain className="w-5 h-5 text-sky-400" />;
      case 'Snowflake':
        return <Icons.Snowflake className="w-5 h-5 text-blue-200 animate-spin" style={{ animationDuration: '10s' }} />;
      case 'CloudLightning':
        return <Icons.CloudLightning className="w-5 h-5 text-indigo-400" />;
      case 'Wind':
        return <Icons.Wind className="w-5 h-5 text-pink-300" />;
      case 'Leaf':
        return <Icons.Leaf className="w-5 h-5 text-orange-400" />;
      default:
        return <Icons.Cloud className="w-5 h-5 text-slate-400" />;
    }
  };

  const handleCardClick = () => {
    if (isDisabled || isActive) return;
    playClickSound();
    onClick();
  };

  // Get color-specific classes for "Vibrant Palette" styling
  const getColorClasses = () => {
    switch (config.id) {
      case 'sunny':
        return isActive
          ? 'from-orange-400/35 to-yellow-600/15 border-orange-400 ring-2 ring-orange-500/20 shadow-[0_0_25px_rgba(249,115,22,0.25)]'
          : 'from-orange-400/20 to-yellow-600/5 border-orange-500/20 hover:border-orange-400/40 hover:shadow-orange-500/10';
      case 'rainy':
        return isActive
          ? 'from-blue-400/35 to-indigo-600/15 border-blue-400 ring-2 ring-blue-500/20 shadow-[0_0_25px_rgba(59,130,246,0.25)]'
          : 'from-blue-400/20 to-indigo-600/5 border-blue-500/20 hover:border-blue-400/40 hover:shadow-blue-500/10';
      case 'snowy':
        return isActive
          ? 'from-cyan-400/35 to-slate-600/15 border-cyan-400 ring-2 ring-cyan-500/20 shadow-[0_0_25px_rgba(6,182,212,0.25)]'
          : 'from-cyan-400/20 to-slate-600/5 border-cyan-500/20 hover:border-cyan-400/40 hover:shadow-cyan-500/10';
      case 'thunderstorm':
        return isActive
          ? 'from-purple-400/35 to-slate-900/15 border-purple-400 ring-2 ring-purple-500/20 shadow-[0_0_25px_rgba(168,85,247,0.25)]'
          : 'from-purple-400/20 to-slate-900/5 border-purple-500/20 hover:border-purple-400/40 hover:shadow-purple-500/10';
      case 'spring':
        return isActive
          ? 'from-emerald-400/35 to-green-600/15 border-emerald-400 ring-2 ring-emerald-500/20 shadow-[0_0_25px_rgba(16,185,129,0.25)]'
          : 'from-emerald-400/20 to-green-600/5 border-emerald-500/20 hover:border-emerald-400/40 hover:shadow-emerald-500/10';
      case 'autumn':
        return isActive
          ? 'from-amber-600/35 to-red-900/15 border-amber-600 ring-2 ring-amber-500/20 shadow-[0_0_25px_rgba(217,119,6,0.25)]'
          : 'from-amber-600/20 to-red-900/5 border-amber-600/20 hover:border-amber-600/40 hover:shadow-amber-500/10';
      default:
        return '';
    }
  };

  const getSubTitleClass = () => {
    switch (config.id) {
      case 'sunny': return 'text-orange-200/60';
      case 'rainy': return 'text-blue-200/60';
      case 'snowy': return 'text-cyan-200/60';
      case 'thunderstorm': return 'text-purple-200/60';
      case 'spring': return 'text-emerald-200/60';
      case 'autumn': return 'text-amber-200/60';
      default: return 'text-slate-400/60';
    }
  };

  const renderCardEffects = () => {
    if (isDisabled) return null;

    switch (config.id) {
      case 'sunny':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Sunny bright ambient background glow animation */}
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 via-yellow-400/5 to-transparent animate-pulse" style={{ animationDuration: '6s' }} />
            {/* Constant smooth spinning custom sunray beams */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
              className="absolute -right-10 -top-10 w-28 h-28 rounded-full border border-yellow-400/20 flex items-center justify-center"
            >
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="absolute bg-gradient-to-t from-yellow-300/15 to-transparent w-1 h-24 origin-center"
                  style={{ transform: `rotate(${i * 45}deg)` }}
                />
              ))}
            </motion.div>
            {/* Rising warm solar dust specs */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: 90, x: 25 + i * 28, opacity: 0, scale: 0.5 }}
                animate={{
                  y: -20,
                  x: 25 + i * 28 + Math.sin(i) * 12,
                  opacity: [0, 0.8, 0.8, 0],
                  scale: [0.5, 1.3, 0.9, 0.5]
                }}
                transition={{
                  duration: 2.8 + i * 0.7,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.35
                }}
                className="absolute w-2 h-2 rounded-full bg-yellow-400/55 blur-[0.5px] shadow-[0_0_8px_rgba(253,224,71,0.6)]"
              />
            ))}
          </div>
        );

      case 'rainy':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-blue-500/[0.04]" />
            {/* Fast angled rain drops sliding across card boundary */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -30, x: i * 22 + 10, opacity: 0 }}
                animate={{
                  y: 130,
                  x: i * 22 + 10 - 20, // diagonal angle matching background
                  opacity: [0, 0.75, 0.75, 0]
                }}
                transition={{
                  duration: 0.9 + Math.random() * 0.4,
                  repeat: Infinity,
                  ease: "linear",
                  delay: i * 0.12
                }}
                className="absolute w-[1.5px] h-4 bg-gradient-to-b from-blue-300/60 via-cyan-400/40 to-transparent"
              />
            ))}
          </div>
        );

      case 'snowy':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-cyan-500/[0.03]" />
            {/* Winter frost particles swirling */}
            {[...Array(7)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -20, x: 15 + i * 25, opacity: 0 }}
                animate={{
                  y: 130,
                  x: [
                    15 + i * 25,
                    15 + i * 25 + 12,
                    15 + i * 25 - 12,
                    15 + i * 25
                  ],
                  opacity: [0, 0.9, 0.9, 0],
                  rotate: [0, 180, 360]
                }}
                transition={{
                  duration: 3.2 + i * 0.6,
                  repeat: Infinity,
                  ease: "linear",
                  delay: i * 0.25
                }}
                className="absolute text-[9px] text-cyan-200/60 font-sans pointer-events-none"
              >
                ❄
              </motion.div>
            ))}
          </div>
        );

      case 'thunderstorm':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Storm dim overlay */}
            <div className="absolute inset-0 bg-indigo-950/20" />
            {/* Fast atmospheric lightning sky flickers */}
            <motion.div
              animate={{
                opacity: [0, 0, 0.22, 0, 0.35, 0.05, 0, 0, 0.4, 0, 0]
              }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute inset-0 bg-blue-200/50"
            />
            {/* Floating lightning bolt icon that periodically emits a high electricity flash */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: [0, 0, 0.95, 0, 0.9, 0, 0],
                scale: [0.8, 0.8, 1.2, 0.9, 1.1, 0.8, 0.8]
              }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "linear",
                delay: 1.5
              }}
              className="absolute right-5 top-4 text-yellow-300 filter drop-shadow-[0_0_8px_rgba(234,179,8,0.9)]"
            >
              <Icons.Zap className="w-5 h-5 fill-yellow-400" />
            </motion.div>
            {/* Heavy rapid storm rain */}
            {[...Array(9)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -30, x: i * 24 + 5, opacity: 0 }}
                animate={{
                  y: 130,
                  x: i * 24 + 5 - 25,
                  opacity: [0, 0.7, 0.7, 0]
                }}
                transition={{
                  duration: 0.7 + Math.random() * 0.35,
                  repeat: Infinity,
                  ease: "linear",
                  delay: i * 0.08
                }}
                className="absolute w-[1px] h-5 bg-gradient-to-b from-purple-300/50 via-cyan-300/40 to-transparent"
              />
            ))}
          </div>
        );

      case 'spring':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-pink-500/[0.04]" />
            {/* Beautiful spring wind gust trace lines */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 220, opacity: [0, 0.25, 0.25, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-pink-400/25 to-transparent skew-x-12"
            />
            {/* Fluttering pink cherry blossom petals */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -20, x: i * 25 + 5, opacity: 0, rotate: 0 }}
                animate={{
                  y: 130,
                  x: i * 25 + 5 + Math.sin(i) * 12 + 10,
                  opacity: [0, 0.9, 0.9, 0],
                  rotate: [0, 180, 360]
                }}
                transition={{
                  duration: 3.5 + i * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.45
                }}
                className="absolute"
              >
                <div className="w-2.5 h-1.5 bg-gradient-to-r from-pink-300 to-pink-400 rounded-full rotate-45 border-[0.5px] border-pink-200/40 shadow-sm" style={{ boxShadow: '0 0 6px rgba(244,115,160,0.4)' }} />
              </motion.div>
            ))}
          </div>
        );

      case 'autumn':
        return (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-amber-500/[0.04]" />
            {/* Spinning deciduous leaves cascading diagonally */}
            {[...Array(5)].map((_, i) => {
              const leafColors = [
                'from-amber-400 to-orange-500',
                'from-yellow-400 to-amber-500',
                'from-red-500 to-red-700'
              ];
              const colorClass = leafColors[i % leafColors.length];
              return (
                <motion.div
                  key={i}
                  initial={{ y: -20, x: i * 26 + 10, opacity: 0, rotate: 0, scale: 0.6 }}
                  animate={{
                    y: 130,
                    x: [i * 26 + 10, i * 26 + 10 - 20, i * 26 + 10],
                    opacity: [0, 0.95, 0.95, 0],
                    rotate: [0, 270, 540],
                    scale: [0.6, 0.95, 0.8, 0.6]
                  }}
                  transition={{
                    duration: 4.0 + i * 0.4,
                    repeat: Infinity,
                    ease: "linear",
                    delay: i * 0.55
                  }}
                  className="absolute"
                >
                  <div className={`w-3.5 h-2.5 bg-gradient-to-br ${colorClass} rounded-br-none rounded-tl-none rounded-2xl opacity-90 border-[0.5px] border-orange-400/40 shadow-md`} />
                </motion.div>
              );
            })}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.button
      id={`weather-card-${config.id}`}
      onClick={handleCardClick}
      disabled={isDisabled}
      whileHover={isDisabled ? {} : { scale: 1.05, y: -4 }}
      whileTap={isDisabled ? {} : { scale: 0.96 }}
      className={`relative w-full rounded-3xl border p-6 flex flex-col items-center justify-center text-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-800 overflow-hidden bg-gradient-to-br group ${getColorClasses()} ${
        isDisabled
          ? 'opacity-25 grayscale scale-95 cursor-not-allowed border-white/5 shadow-none'
          : 'cursor-pointer shadow-lg hover:shadow-xl'
      }`}
    >
      {/* Dynamic Environmental Microstate Layer */}
      <div className={`absolute inset-0 pointer-events-none overflow-hidden z-0 transition-all duration-500 ${
        isActive 
          ? 'opacity-100 scale-100 saturate-100' 
          : 'opacity-40 group-hover:opacity-100 scale-95 group-hover:scale-100 saturate-75 group-hover:saturate-100'
      }`}>
        {renderCardEffects()}
      </div>

      {/* Wave Active indicator light in corner */}
      {isActive && (
        <span className="absolute top-3 right-3 flex h-2.5 w-2.5 z-10">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
        </span>
      )}

      {/* Floating sound status module in left top corner */}
      {!isDisabled && (
        <span className="absolute top-3 left-3 opacity-40 hover:opacity-100 transition-opacity z-10">
          {getIcon(config.soundName)}
        </span>
      )}

      {/* Big emoji representation */}
      <span
        id={`card-emoji-${config.id}`}
        className="text-5xl mb-3 select-none transition-transform duration-500 transform hover:scale-115 z-10 relative"
        role="img"
        aria-label={config.name}
      >
        {config.icon}
      </span>

      {/* Weather Matrix Name */}
      <h3
        id={`card-text-title-${config.id}`}
        className="text-white font-bold text-xl mb-1 select-none z-10 relative"
      >
        {config.name}
      </h3>

      {/* Subtitle with dynamic active state */}
      <p
        id={`card-subtitle-${config.id}`}
        className={`text-[10px] uppercase tracking-widest font-mono font-medium z-10 relative ${getSubTitleClass()}`}
      >
        {isActive ? '★ SUMMONED PROTOCOL ★' : config.subtitle}
      </p>

      {/* Hidden description trigger for tooltips / accessibility screen readers */}
      <span className="sr-only z-10 relative">{config.description}</span>
    </motion.button>
  );
};
