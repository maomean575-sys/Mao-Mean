export interface SubtitleSegment {
  id: string;
  start: string; // e.g. "00:01.200"
  end: string;   // e.g. "00:04.500"
  text: string;
  pitch: number;  // 0.5 to 2.0
  speed: number;  // 0.5 to 2.0
  vol: number;    // dB, e.g. -10 to +10
  voice: string;
  eco: boolean;   // Echo enabled
  audioUrl?: string;
  isGenerated?: boolean;
}

export interface BlurConfig {
  enabled: boolean;
  intensity: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextOverlayConfig {
  enabled: boolean;
  layer: string;
  text: string;
  font: string;
  size: number;
  transition: string;
  speed: number;
  color: string;
  bg: string; // "BG OFF" or a hex color
  shadow: boolean;
}

export interface LogoConfig {
  enabled: boolean;
  imageName: string;
  layer: string;
  x: number;
  y: number;
  scale: number;
  opacity: number; // 0 to 100
  removeGreen: boolean;
  loopReverse: boolean;
}

export interface BurnSubtitleConfig {
  enabled: boolean;
  bgPercent: number;
  aiPercent: number;
  font: string;
  size: number;
  color: string;
  bg: string;
  textOpacity: number; // 0 to 100
  shadow: boolean;
}

export interface VoiceOption {
  id: string;
  name: string;
  lang: string;
  gender: 'male' | 'female';
  flag: string;
}
