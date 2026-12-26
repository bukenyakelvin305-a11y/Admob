import {
  AdMobApp,
  CountryShare,
  DailyMetricRow,
  DateRangePreset,
  MetricSummary,
  PaymentProfile,
  PublisherDataState,
} from '../types';
import { allocationPrecision, currencies } from './currency';

export const PUBLISHER_ID = 'pub-8241957364028195';
export const ADSENSE_CUSTOMER_ID = '482-910-3351';

export const earningPeriods = [
  { key: 'todaySoFar', label: 'Today so far' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'thisMonthSoFar', label: 'This month so far' },
  { key: 'lastMonth', label: 'Last month' },
] as const;

const STORAGE_KEY = 'admob_v2_publisher_data_v1';

function buildRecentDateLabels(count: number, daysAgo = 0): string[] {
  const labels: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo - i);
    labels.push(
      d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    );
  }
  return labels;
}

export const INITIAL_APPS: AdMobApp[] = [
  {
    id: 'app-football-live-scores',
    appId: 'ca-app-pub-8241957364028195~4729103846',
    name: 'Football live scores',
    platform: 'Android',
    storeName: 'Google Play',
    packageName: 'com.admobgiants.footballlivescores',
    storeListed: true,
    approvalStatus: 'Ready',
    adUnits: [
      {
        id: 'adunit-banner-1',
        adUnitId: 'ca-app-pub-8241957364028195/7194028351',
        name: 'Banner',
        format: 'Banner',
        status: 'Active',
        createdAt: 'Jan 12, 2026',
      },
    ],
    createdAt: 'Jan 12, 2026',
  },
];

export const INITIAL_PAYMENT_PROFILE: Omit<PaymentProfile, 'email' | 'fullName'> = {
  completed: true,
  accountType: 'Individual',
  addressLine1: '1420 Market Street',
  addressLine2: 'Suite 400',
  city: 'San Francisco',
  state: 'CA',
  postalCode: '94102',
  country: 'United States',
  phone: '+1 (415) 555-0194',
  paymentMethodLabel: 'Wire transfer to bank account',
  paymentMethodType: 'Wire transfer',
  paymentMethodLast4: '4821',
  paymentMethodVerified: true,
};

export const DEFAULT_COUNTRY_SHARES: CountryShare[] = [
  { country: 'United Kingdom', share: 0.24, ecpmFactor: 1.32 },
  { country: 'United States', share: 0.20, ecpmFactor: 1.48 },
  { country: 'Germany', share: 0.14, ecpmFactor: 1.15 },
  { country: 'Spain', share: 0.13, ecpmFactor: 0.94 },
  { country: 'Nigeria', share: 0.16, ecpmFactor: 0.45 },
  { country: 'Brazil', share: 0.13, ecpmFactor: 0.62 },
];

export function createDefaultPublisherData(): PublisherDataState {
  const dates = buildRecentDateLabels(7);
  const previousDates = buildRecentDateLabels(7, 7);
  const previousDailyRows = [
    { earnings: 44.20, requests: 28800, impressions: 25500, matchRate: 90.61, ecpm: 1.73 },
    { earnings: 43.80, requests: 36700, impressions: 33100, matchRate: 91.40, ecpm: 1.32 },
    { earnings: 86.60, requests: 41100, impressions: 37500, matchRate: 92.20, ecpm: 2.31 },
    { earnings: 53.50, requests: 36300, impressions: 32300, matchRate: 90.30, ecpm: 1.66 },
    { earnings: 32.60, requests: 28900, impressions: 26200, matchRate: 91.60, ecpm: 1.24 },
    { earnings: 29.40, requests: 24100, impressions: 21000, matchRate: 90.50, ecpm: 1.40 },
    { earnings: 51.10, requests: 48700, impressions: 45500, matchRate: 94.60, ecpm: 1.12 },
  ].map((row, i) => ({ ...row, id: `previous-day-${i + 1}`, dateLabel: previousDates[i] }));
  const dailyRows: DailyMetricRow[] = [
    {
      id: 'day-1',
      dateLabel: dates[0],
      earnings: 48.2,
      requests: 35200,
      impressions: 31800,
      matchRate: 92.1,
      ecpm: 1.52,
    },
    {
      id: 'day-2',
      dateLabel: dates[1],
      earnings: 52.9,
      requests: 37800,
      impressions: 34400,
      matchRate: 92.8,
      ecpm: 1.54,
    },
    {
      id: 'day-3',
      dateLabel: dates[2],
      earnings: 67.4,
      requests: 45600,
      impressions: 41900,
      matchRate: 93.4,
      ecpm: 1.61,
    },
    {
      id: 'day-4',
      dateLabel: dates[3],
      earnings: 74.1,
      requests: 49400,
      impressions: 45600,
      matchRate: 93.9,
      ecpm: 1.63,
    },
    {
      id: 'day-5',
      dateLabel: dates[4],
      earnings: 41.65,
      requests: 31100,
      impressions: 27900,
      matchRate: 91.4,
      ecpm: 1.49,
    },
    {
      id: 'day-6',
      dateLabel: dates[5],
      earnings: 58.4,
      requests: 40800,
      impressions: 37100,
      matchRate: 92.5,
      ecpm: 1.57,
    },
    {
      id: 'day-7',
      dateLabel: dates[6],
      earnings: 42.85,
      requests: 30400,
      impressions: 27500,
      matchRate: 91.9,
      ecpm: 1.56,
    },
  ];

  return {
    totalEarnings: {
      todaySoFar: 42.85,
      yesterday: 58.4,
      thisMonthSoFar: 864.2,
      lastMonth: 1245.6,
    },
    activityCurrent: {
      earnings: 385.5,
      requests: 270300,
      impressions: 246200,
      matchRate: 92.67,
      ecpm: 1.57,
    },
    activityPrevious: summarizeDailyRows(previousDailyRows),
    dailyRows,
    previousDailyRows,
    countryShares: DEFAULT_COUNTRY_SHARES,
  };
}

export function createZeroPublisherData(): PublisherDataState {
  const data = createDefaultPublisherData();
  const zero = { earnings: 0, requests: 0, impressions: 0, matchRate: 0, ecpm: 0 };
  const clearRow = (row: DailyMetricRow) => ({ ...row, ...zero });
  return {
    totalEarnings: {
      todaySoFar: 0,
      yesterday: 0,
      thisMonthSoFar: 0,
      lastMonth: 0,
    },
    activityCurrent: { ...zero },
    activityPrevious: { ...zero },
    dailyRows: data.dailyRows.map(clearRow),
    previousDailyRows: data.previousDailyRows.map(clearRow),
    countryShares: DEFAULT_COUNTRY_SHARES,
  };
}

export function loadPublisherData(): PublisherDataState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPublisherData();
    const parsed = JSON.parse(raw) as Partial<PublisherDataState>;
    const defaults = createDefaultPublisherData();
    if (
      !parsed.totalEarnings ||
      !parsed.activityCurrent ||
      !parsed.activityPrevious ||
      !Array.isArray(parsed.dailyRows) ||
      parsed.dailyRows.length === 0
    ) {
      return defaults;
    }
    const activityPrevious = { ...defaults.activityPrevious, ...parsed.activityPrevious };
    return {
      totalEarnings: { ...defaults.totalEarnings, ...parsed.totalEarnings },
      activityCurrent: { ...defaults.activityCurrent, ...parsed.activityCurrent },
      activityPrevious,
      dailyRows: parsed.dailyRows,
      // Older saves contain comparison totals but no breakdown for the faded line.
      previousDailyRows: Array.isArray(parsed.previousDailyRows) && parsed.previousDailyRows.length
        ? parsed.previousDailyRows
        : scaleDailyRowsToSummary(defaults.previousDailyRows, activityPrevious),
      countryShares:
        Array.isArray(parsed.countryShares) && parsed.countryShares.length > 0
          ? parsed.countryShares
          : DEFAULT_COUNTRY_SHARES,
    };
  } catch {
    return createDefaultPublisherData();
  }
}

export function savePublisherData(data: PublisherDataState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// Round cumulative shares so even very small totals are distributed exactly.
export function distribute(weights: number[], total: number, precision = 1) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let weight = 0;
  let assigned = 0;
  return weights.map((value, i) => {
    weight += value;
    const share = sum ? weight / sum : (i + 1) / weights.length;
    const next = Math.round(share * total * precision);
    const amount = (next - assigned) / precision;
    assigned = next;
    return amount;
  });
}

export function scaleDailyRowsToSummary<T extends MetricSummary>(
  rows: T[], summary: MetricSummary, precision = allocationPrecision(summary.earnings)
): T[] {
  if (rows.length === 0) return rows;
  const earnings = distribute(rows.map(r => r.earnings), summary.earnings, precision);
  const requests = distribute(rows.map(r => r.requests), summary.requests);
  const impressions = distribute(rows.map(r => r.impressions), summary.impressions);

  // Preserve the daily shape of rates instead of assigning a repeating pattern.
  const rateSeries = (key: 'matchRate' | 'ecpm', weights: number[]) => {
    const sum = weights.reduce((a, b) => a + b, 0);
    const average = rows.reduce((s, row, i) => s + row[key] * (sum ? weights[i] : 1), 0)
      / (sum || rows.length);
    const target = summary[key];
    return rows.map(row => {
      if (!average || !target) return target;
      const scaled = key === 'matchRate' && target > average
        ? 100 - (100 - row[key]) * (100 - target) / (100 - average)
        : row[key] * target / average;
      return key === 'ecpm' ? Math.round(scaled * precision) / precision : Number(scaled.toFixed(2));
    });
  };
  const matchRate = rateSeries('matchRate', requests);
  const ecpm = rateSeries('ecpm', impressions);
  return rows.map((row, i) => ({
    ...row,
    earnings: earnings[i],
    requests: requests[i],
    impressions: impressions[i],
    matchRate: matchRate[i],
    ecpm: ecpm[i],
  }));
}

export function summarizeDailyRows(rows: DailyMetricRow[]): MetricSummary {
  // At 4,200 shillings per dollar, both cents and individual shillings are exact units.
  const units = currencies.UGX.precision;
  const earnings = Math.round(rows.reduce((s, r) => s + r.earnings, 0) * units) / units;
  const precision = allocationPrecision(earnings);
  const requests = Math.round(rows.reduce((s, r) => s + r.requests, 0));
  const impressions = Math.round(rows.reduce((s, r) => s + r.impressions, 0));
  const weightedMatch =
    requests > 0
      ? rows.reduce((s, r) => s + r.matchRate * r.requests, 0) / requests
      : rows.length > 0
        ? rows.reduce((s, r) => s + r.matchRate, 0) / rows.length
        : 0;
  const ecpm = impressions > 0 ? (earnings / impressions) * 1000 : 0;

  return {
    earnings,
    requests,
    impressions,
    matchRate: Number(weightedMatch.toFixed(2)),
    ecpm: Math.round(ecpm * precision) / precision,
  };
}

export interface ResolvedRangeMetrics {
  current: MetricSummary;
  previous: MetricSummary;
  dailyRows: DailyMetricRow[];
  previousDailyRows: MetricSummary[];
}

/**
 * Resolves metrics for whichever date range preset is active on Home or Reports.
 * For "Last 7 days vs previous 7 days" (the default), returns the exact Publisher Data values verbatim.
 */
export function resolveDateRangeData(
  data: PublisherDataState,
  dateRange: DateRangePreset
): ResolvedRangeMetrics {
  if (dateRange === 'Last 7 days vs previous 7 days') {
    return {
      current: data.activityCurrent,
      previous: data.activityPrevious,
      dailyRows: data.dailyRows,
      previousDailyRows: data.previousDailyRows,
    };
  }

  const baseEarnings = data.activityCurrent.earnings;
  const basePrecision = allocationPrecision(baseEarnings);
  const baseEcpm = data.activityCurrent.ecpm || 1.5;
  const baseMatchRate = data.activityCurrent.matchRate;
  const baseShowRate =
    data.activityCurrent.requests > 0
      ? data.activityCurrent.impressions / data.activityCurrent.requests
      : 0.9;

  const deriveSummaryFromEarnings = (targetEarnings: number, prevFactor: number): {
    current: MetricSummary;
    previous: MetricSummary;
  } => {
    const precision = allocationPrecision(targetEarnings);
    const round = (amount: number) => Math.round(amount * precision) / precision;
    const scale = baseEarnings > 0 ? targetEarnings / baseEarnings : 0;
    const impressions =
      scale > 0
        ? Math.round(data.activityCurrent.impressions * scale)
        : targetEarnings > 0
          ? Math.round((targetEarnings / baseEcpm) * 1000)
          : 0;
    const requests =
      scale > 0
        ? Math.round(data.activityCurrent.requests * scale)
        : impressions > 0
          ? Math.round(impressions / Math.max(baseShowRate, 0.5))
          : 0;
    const ecpm = impressions > 0 ? round((targetEarnings / impressions) * 1000) : 0;
    const current: MetricSummary = {
      earnings: targetEarnings,
      requests,
      impressions,
      matchRate: targetEarnings > 0 ? baseMatchRate : 0,
      ecpm,
    };
    const previous: MetricSummary = {
      earnings: round(current.earnings * prevFactor),
      requests: Math.round(current.requests * (prevFactor + 0.02)),
      impressions: Math.round(current.impressions * (prevFactor + 0.015)),
      matchRate:
        current.matchRate > 0
          ? Number(Math.max(0, current.matchRate - 0.65).toFixed(2))
          : 0,
      ecpm: round(current.ecpm * 0.98),
    };
    return { current, previous };
  };

  if (dateRange === 'Today so far' || dateRange === 'Yesterday vs same day last week') {
    const today = dateRange === 'Today so far';
    const { current, previous } = deriveSummaryFromEarnings(
      today ? data.totalEarnings.todaySoFar : data.totalEarnings.yesterday,
      today ? 0.92 : 0.89
    );
    const day = data.dailyRows[data.dailyRows.length - (today ? 1 : 2)];
    const row = {
      ...current,
      id: today ? 'today-row' : 'yesterday-row',
      dateLabel: day?.dateLabel || (today ? 'Today' : 'Yesterday'),
    };
    return { current, previous, dailyRows: [row], previousDailyRows: [previous] };
  }

  const { current, previous } = dateRange === 'This month so far vs same period last month'
    ? deriveSummaryFromEarnings(data.totalEarnings.thisMonthSoFar, 0.91)
    : dateRange === 'Last month vs previous month'
      ? deriveSummaryFromEarnings(data.totalEarnings.lastMonth, 0.94)
      : deriveSummaryFromEarnings(Math.round(baseEarnings * (30 / 7) * basePrecision) / basePrecision, 0.9);
  return {
    current,
    previous,
    dailyRows: scaleDailyRowsToSummary(data.dailyRows, current),
    previousDailyRows: scaleDailyRowsToSummary(data.previousDailyRows, previous),
  };
}

// Single-day reports have one row. For Home, apportion that day's totals across
// sample time slots using relative traffic, match rate and eCPM respectively.
const intradayProfiles = {
  today: [[8, 90, 1.4], [6, 91, 1.6], [14, 93, 1.7], [20, 92, 1.5], [15, 91, 1.3], [21, 94, 1.8], [16, 93, 1.6]],
  yesterday: [[10, 91, 1.5], [8, 92, 1.4], [18, 94, 1.6], [13, 92, 1.7], [24, 95, 1.8], [16, 91, 1.5], [11, 90, 1.4]],
  lastWeek: [[9, 89, 1.4], [11, 92, 1.5], [13, 91, 1.7], [19, 94, 1.8], [16, 92, 1.5], [20, 93, 1.6], [12, 90, 1.4]],
} as const;

function intradaySeries(summary: MetricSummary, profile: keyof typeof intradayProfiles) {
  const samples = intradayProfiles[profile].map(([requests, matchRate, ecpm]) => {
    const impressions = requests * matchRate / 100;
    return { requests, impressions, matchRate, ecpm, earnings: impressions * ecpm / 1000 };
  });
  return scaleDailyRowsToSummary(samples, summary);
}

export function resolveActivityData(data: PublisherDataState, preset: DateRangePreset) {
  const { current, previous, dailyRows, previousDailyRows } = resolveDateRangeData(data, preset);
  if (preset === 'Today so far' || preset === 'Yesterday vs same day last week') {
    const today = preset === 'Today so far';
    return {
      current, previous,
      currentSeries: intradaySeries(current, today ? 'today' : 'yesterday'),
      previousSeries: intradaySeries(previous, today ? 'yesterday' : 'lastWeek'),
    };
  }
  return {
    current, previous,
    currentSeries: dailyRows,
    previousSeries: previousDailyRows,
  };
}

export function formatInteger(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return new Intl.NumberFormat('en-US').format(safe);
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(2)}%`;
}

export interface FormattedDelta {
  text: string;
  tone: 'neutral' | 'positive' | 'negative';
}

export function formatDelta(
  current: number,
  previous: number,
  format: (value: number) => string
): FormattedDelta {
  const diff = current - previous;
  const isZero = Math.abs(diff) < 0.0001;
  const sign = isZero ? '' : diff > 0 ? '+' : '-';
  const diffStr = `${sign}${format(Math.abs(diff))}`;

  if (previous <= 0) {
    return {
      text: `${diffStr} (—)`,
      tone: isZero ? 'neutral' : diff > 0 ? 'positive' : 'negative',
    };
  }

  const pctChange = (diff / previous) * 100;
  const pctSign = pctChange > 0 ? '+' : '';
  return {
    text: `${diffStr} (${pctSign}${pctChange.toFixed(1)}%)`,
    tone: isZero ? 'neutral' : diff > 0 ? 'positive' : 'negative',
  };
}
