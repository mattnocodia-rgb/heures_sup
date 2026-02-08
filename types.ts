
export interface Entry {
  id: string;
  created_at: string;
  created_at_client: string;
  hours: number;
  previous_hash: string | null;
  current_hash: string;
  is_locked: boolean;
  is_synced: boolean;
  attachment?: {
    name: string;
    type: string;
    data: string; // base64
    hash: string;
  };
}

export interface MonthlyTotal {
  month: string; // YYYY-MM
  total: number;
}

export interface Totals {
  daily: number;
  weekly: number;
  monthly: number;
  global: number;
  history: MonthlyTotal[];
}

export enum Page {
  HOME = 'home',
  HISTORY = 'history',
  EXPORT = 'export',
  ADVISOR = 'advisor'
}
