export type GamePhase = 'start' | 'playing' | 'ended';

export type AnomalyType = 
  | 'customer_stealing'
  | 'customer_loitering'
  | 'customer_suspicious'
  | 'price_mismatch'
  | 'queue_long'
  | 'customer_urgent'
  | 'scan_failed'
  | 'expired_product'
  | 'out_of_stock'
  | 'price_tag_wrong'
  | 'price_tag_missing';

export type AreaType = 'monitor' | 'cashier' | 'shelf';

export interface Customer {
  id: string;
  type: 'normal' | 'stealing' | 'loitering' | 'suspicious';
  x: number;
  y: number;
  icon: string;
  name: string;
  isAnomaly: boolean;
  action: string;
}

export interface ShelfProduct {
  id: string;
  name: string;
  icon: string;
  price: string;
  displayedPrice: string;
  isOutOfStock: boolean;
  isExpired: boolean;
  expirationDate: string;
  hasPriceTag: boolean;
  priceTagWrong: boolean;
  isAnomaly: boolean;
  anomalyType?: 'out_of_stock' | 'expired' | 'price_tag_missing' | 'price_tag_wrong';
}

export interface CashierEvent {
  id: string;
  type: 'price_mismatch' | 'queue_long' | 'customer_urgent' | 'scan_failed';
  title: string;
  description: string;
  buttons: string[];
  correctButton: number;
}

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
  targetId?: string;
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
  monitorCorrect: number;
  monitorWrong: number;
  monitorMissed: number;
  cashierCorrect: number;
  cashierWrong: number;
  cashierMissed: number;
  shelfCorrect: number;
  shelfWrong: number;
  shelfMissed: number;
}

export interface NightReport {
  totalScore: number;
  grade: string;
  correctRate: number;
  complaints: number;
  totalAttempts: number;
  details: {
    monitor: { correct: number; wrong: number; missed: number };
    cashier: { correct: number; wrong: number; missed: number };
    shelf: { correct: number; wrong: number; missed: number };
  };
}
