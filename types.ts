export interface ParticleSettings {
  color: string;
  size: number;
  density: number; // Used for sampling rate
  expansion: number; // 0 to 1 (Controlled by hand or slider)
  autoRotate: boolean; // Toggle global rotation
  turbulence: number; // Speed/Amplitude of internal noise
}

export type AppMode = 'default' | 'upload' | 'draw';

export interface ParticleData {
  id: string; // Unique identifier to force geometry recreation
  positions: Float32Array;
  count: number;
}