export const DATE_RANGES = [
  'last_7_days',
  'last_30_days',
  'last_6_months',
  'last_year',
  'all_time',
] as const;

export type DateRange = typeof DATE_RANGES[number];

export const CARDS = ['stats', 'languages', 'models'] as const;

export type Card = typeof CARDS[number];

export type Measure = 'time' | 'lines';

export interface ActionInputs {
  ghToken: string;
  wakatimeApiKey: string;
  wakatimeBaseUrl: string;
  gistId: string;
  maxResult: number;
  dateRange: DateRange;
  card: Card;
  printSummary: boolean;
  useOldFormat: boolean;
}

export interface WakaTimeLanguage {
  name: string;
  percent: number;
  total_seconds: number;
}

export interface WakaTimeModel {
  name: string;
  lines: number;
}

export interface WakaTimeEditor {
  name: string;
  percent: number;
  total_seconds: number;
}

export interface WakaTimeStats {
  languages: WakaTimeLanguage[];
  models: WakaTimeModel[];
  editors: WakaTimeEditor[];
  totalSeconds: number | null;
  aiInputTokens: number | null;
  aiOutputTokens: number | null;
  isUpToDate: boolean;
}

export interface StatRow {
  name: string;
  amount: number;
  percent: number;
}

export const OTHER_LANGUAGES = [
  'Other',
  'AUTO_DETECTED',
  'unknown',
  'Log',
  'Text',
  'GitIgnore file',
  '.env file',
  'Blade Template',
  'SmartyConfig',
  'textmate',
] as const;
