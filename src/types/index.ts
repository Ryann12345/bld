export type GamePhase = 'start' | 'playing' | 'ended';

export type AnomalyType = 
  | 'suspicious_customer'
  | 'stealing'
  | 'suspicious_action'
  | 'price_mismatch'
  | 'queue'
  | 'customer_urgent'
  | 'expired'
  | 'out_of_stock'
  | 'price_tag_missing';

export type AreaType = 'monitor' | 'cashier' | 'shelf';

export interface Anomaly {
  id: string;
  type: AnomalyType;
  area: AreaType;
  title: string;
  description: string;
  points: number;
  timeLimit: number;
  createdAt: number;
  isClicked: boolean;
  isMissed: boolean;
}

export interface Feedback {
  id: string;
  type: 'correct' | 'wrong' | 'missed';
  message: string;
  points: number;
}

export interface GameStats {
  score: number;
  correctClicks: number;
  wrongClicks: number;
  missedAnomalies: number;
  complaints: number;
  gameTime: number;
}

export interface NightReport {
  totalScore: number;
  grade: string;
  correctRate: number;
  complaints: number;
  details: {
    monitor: { correct: number; wrong: number; missed: number };
    cashier: { correct: number; wrong: number; missed: number };
    shelf: { correct: number; wrong: number; missed: number };
  };
}
