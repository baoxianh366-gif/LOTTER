export interface Participant {
  id: string;
  name: string;
  department: string;
  isWinner: boolean;
}

export interface Prize {
  id: string;
  name: string;
  count: number;
  image: string; // URL
  level: number; // 1 = Grand Prize, higher = lower prize
}

export interface WinnerRecord {
  prizeId: string;
  participantId: string;
  timestamp: number;
}

// Internal "Rigged" Configuration
// Maps a prize ID to a list of participant IDs that MUST win this prize if available
export interface RiggedConfig {
  [prizeId: string]: string[]; 
}

export enum AppView {
  LOTTERY = 'LOTTERY',
  SETTINGS = 'SETTINGS',
}

// Declaration for the global XLSX and confetti libraries loaded via CDN
declare global {
  interface Window {
    XLSX: any;
    confetti: any;
  }
}