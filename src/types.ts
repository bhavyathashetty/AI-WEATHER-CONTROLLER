export type WeatherType = 'sunny' | 'rainy' | 'snowy' | 'thunderstorm' | 'spring' | 'autumn' | 'idle';

export interface WeatherConfig {
  id: WeatherType;
  name: string;
  icon: string; // Emoji or Lucide icon name representation
  color: string; // Theme color (e.g., amber, blue, slate)
  glowColor: string; // Tailwinds glow color shadow
  gradient: string; // CSS gradient class
  ambientClass: string; // Ambient background classes
  description: string;
  subtitle: string; // Theme specific tracking-widest subtitle
  summonPhrase: string;
  soundName: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // Current ISO or formatted time
  message: string;
  type: 'info' | 'success' | 'warn' | 'system';
}
