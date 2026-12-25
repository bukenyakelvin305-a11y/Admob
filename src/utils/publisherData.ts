import {
  AdMobApp,
  CountryShare,
  DailyMetricRow,
  DateRangePreset,
  MetricSummary,
  PaymentProfile,
  PublisherDataState,
} from '../types';

export const ACCOUNT_EMAIL = 'admobgiants@gmail.com';
export const ACCOUNT_DISPLAY_NAME = 'AdMob Giants';
export const PUBLISHER_ID = 'pub-8241957364028195';
export const ADSENSE_CUSTOMER_ID = '482-910-3351';

const STORAGE_KEY = 'admob_v2_publisher_data_v1';

function buildRecentDateLabels(count: number): string[] {
  const labels: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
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
    adUnitsCount: 1,
    createdAt: 'Jan 12, 2026',
  },
];

export const INITIAL_PAYMENT_PROFILE: PaymentProfile = {
  completed: true,
  accountType: 'Individual',
  fullName: 'AdMob Giants',
  email: ACCOUNT_EMAIL,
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
    activityPrevious: {
      earnings: 341.2,
      requests: 244600,
      impressions: 221100,
      matchRate: 91.85,
      ecpm: 1.54,
    },
    dailyRows,
    countryShares: DEFAULT_COUNTRY_SHARES,
  };
}

export function createZeroPublisherData(): PublisherDataState {
  const dates = buildRecentDateLabels(7);
  return {
    totalEarnings: {
      todaySoFar: 0,
      yesterday: 0,
      thisMonthSoFar: 0,
      lastMonth: 0,
    },
    activityCurrent: {
      earnings: 0,
      requests: 0,
      impressions: 0,
      matchRate: 0,
      ecpm: 0,
    },
    activityPrevious: {
      earnings: 0,
      requests: 0,
      impressions: 0,
      matchRate: 0,
      ecpm: 0,
    },
    dailyRows: dates.map((dateLabel, idx) => ({
      id: `day-${idx + 1}`,
      dateLabel,
      earnings: 0,
      requests: 0,
      impressions: 0,
      matchRate: 0,
      ecpm: 0,
    })),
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
    return {
      totalEarnings: { ...defaults.totalEarnings, ...parsed.totalEarnings },
      activityCurrent: { ...defaults.activityCurrent, ...parsed.activityCurrent },
      activityPrevious: { ...defaults.activityPrevious, ...parsed.activityPrevious },
      dailyRows: parsed.dailyRows,
      countryShares:
        Array.isArray(parsed.countryShares) && parsed.countryShares.length > 0
          ? parsed.countryShares
          : DEFAULT_COUNTRY_SHARES,
    };
  } catch {
    return createDefaultPublisherData();
  }
}

export function savePublisherData(data: PublisherDataState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Proportionally scales daily rows when summary totals are updated from Publisher Data
 * so the Report chart, Date breakdown table, and Home sparklines stay in sync.
 */
export function scaleDailyRowsToSummary(
  rows: DailyMetricRow[],
  summary: MetricSummary
): DailyMetricRow[] {
  if (rows.length === 0) return rows;

  const defaultWeights = [0.125, 0.137, 0.175, 0.192, 0.108, 0.152, 0.111];
  const earningsSum = rows.reduce((s, r) => s + r.earnings, 0);
  const requestsSum = rows.reduce((s, r) => s + r.requests, 0);
  const impressionsSum = rows.reduce((s, r) => s + r.impressions, 0);

  const earningsWeights =
    earningsSum > 0
      ? rows.map((r) => r.earnings / earningsSum)
      : rows.map((_, i) => defaultWeights[i % defaultWeights.length]);
  const requestsWeights =
    requestsSum > 0
      ? rows.map((r) => r.requests / requestsSum)
      : rows.map((_, i) => defaultWeights[i % defaultWeights.length]);
  const impressionsWeights =
    impressionsSum > 0
      ? rows.map((r) => r.impressions / impressionsSum)
      : rows.map((_, i) => defaultWeights[i % defaultWeights.length]);

  const normalize = (w: number[]) => {
    const total = w.reduce((a, b) => a + b, 0) || 1;
    return w.map((v) => v / total);
  };

  const eW = normalize(earningsWeights);
  const rW = normalize(requestsWeights);
  const iW = normalize(impressionsWeights);

  let remEarnings = summary.earnings;
  let remRequests = Math.round(summary.requests);
  let remImpressions = Math.round(summary.impressions);

  return rows.map((row, idx) => {
    const isLast = idx === rows.length - 1;
    const earnings = isLast
      ? Math.max(0, Number(remEarnings.toFixed(2)))
      : Number((summary.earnings * eW[idx]).toFixed(2));
    const requests = isLast
      ? Math.max(0, remRequests)
      : Math.round(summary.requests * rW[idx]);
    const impressions = isLast
      ? Math.max(0, remImpressions)
      : Math.round(summary.impressions * iW[idx]);

    remEarnings = Number((remEarnings - earnings).toFixed(2));
    remRequests -= requests;
    remImpressions -= impressions;

    // Slight natural daily variance around summary matchRate & ecpm when non-zero
    const wave = ((idx % 3) - 1) * 0.45;
    const matchRate =
      summary.matchRate <= 0
        ? 0
        : Number(Math.min(100, Math.max(0, summary.matchRate + wave)).toFixed(2));
    const ecpm =
      impressions > 0 && earnings > 0
        ? Number(((earnings / impressions) * 1000).toFixed(2))
        : Number(summary.ecpm.toFixed(2));

    return {
      ...row,
      earnings,
      requests,
      impressions,
      matchRate,
      ecpm,
    };
  });
}

export function summarizeDailyRows(rows: DailyMetricRow[]): MetricSummary {
  const earnings = Number(rows.reduce((s, r) => s + r.earnings, 0).toFixed(2));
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
    ecpm: Number(ecpm.toFixed(2)),
  };
}

export interface ResolvedRangeMetrics {
  current: MetricSummary;
  previous: MetricSummary;
  dailyRows: DailyMetricRow[];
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
    };
  }

  const baseEarnings = data.activityCurrent.earnings;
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
    const ecpm = impressions > 0 ? Number(((targetEarnings / impressions) * 1000).toFixed(2)) : 0;
    const current: MetricSummary = {
      earnings: Number(targetEarnings.toFixed(2)),
      requests,
      impressions,
      matchRate: targetEarnings > 0 ? baseMatchRate : 0,
      ecpm,
    };
    const previous: MetricSummary = {
      earnings: Number((current.earnings * prevFactor).toFixed(2)),
      requests: Math.round(current.requests * (prevFactor + 0.02)),
      impressions: Math.round(current.impressions * (prevFactor + 0.015)),
      matchRate:
        current.matchRate > 0
          ? Number(Math.max(0, current.matchRate - 0.65).toFixed(2))
          : 0,
      ecpm: current.ecpm > 0 ? Number((current.ecpm * 0.98).toFixed(2)) : 0,
    };
    return { current, previous };
  };

  if (dateRange === 'Today so far') {
    const { current, previous } = deriveSummaryFromEarnings(
      data.totalEarnings.todaySoFar,
      0.92
    );
    const todayRow: DailyMetricRow = {
      id: 'today-row',
      dateLabel: data.dailyRows[data.dailyRows.length - 1]?.dateLabel || 'Today',
      earnings: current.earnings,
      requests: current.requests,
      impressions: current.impressions,
      matchRate: current.matchRate,
      ecpm: current.ecpm,
    };
    return { current, previous, dailyRows: [todayRow] };
  }

  if (dateRange === 'Yesterday vs same day last week') {
    const { current, previous } = deriveSummaryFromEarnings(
      data.totalEarnings.yesterday,
      0.89
    );
    const yestRow: DailyMetricRow = {
      id: 'yesterday-row',
      dateLabel: data.dailyRows[data.dailyRows.length - 2]?.dateLabel || 'Yesterday',
      earnings: current.earnings,
      requests: current.requests,
      impressions: current.impressions,
      matchRate: current.matchRate,
      ecpm: current.ecpm,
    };
    return { current, previous, dailyRows: [yestRow] };
  }

  if (dateRange === 'This month so far vs same period last month') {
    const { current, previous } = deriveSummaryFromEarnings(
      data.totalEarnings.thisMonthSoFar,
      0.91
    );
    const scaledRows = scaleDailyRowsToSummary(data.dailyRows, current);
    return { current, previous, dailyRows: scaledRows };
  }

  if (dateRange === 'Last month vs previous month') {
    const { current, previous } = deriveSummaryFromEarnings(
      data.totalEarnings.lastMonth,
      0.94
    );
    const scaledRows = scaleDailyRowsToSummary(data.dailyRows, current);
    return { current, previous, dailyRows: scaledRows };
  }

  // Last 30 days vs previous 30 days
  const thirtyDayEarnings = Number(
    (data.activityCurrent.earnings * (30 / 7)).toFixed(2)
  );
  const { current, previous } = deriveSummaryFromEarnings(thirtyDayEarnings, 0.9);
  const scaledRows = scaleDailyRowsToSummary(data.dailyRows, current);
  return { current, previous, dailyRows: scaledRows };
}

export function formatCurrency(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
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
  kind: 'currency' | 'integer' | 'percent'
): FormattedDelta {
  const diff = current - previous;
  const isZero = Math.abs(diff) < 0.0001;

  if (current === 0 && previous === 0) {
    if (kind === 'currency') return { text: '$0.00 (—)', tone: 'neutral' };
    if (kind === 'percent') return { text: '0.00% (—)', tone: 'neutral' };
    return { text: '0 (—)', tone: 'neutral' };
  }

  const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
  const absDiff = Math.abs(diff);

  let diffStr = '';
  if (kind === 'currency') {
    diffStr = `${sign}${formatCurrency(absDiff)}`;
  } else if (kind === 'percent') {
    diffStr = `${sign}${absDiff.toFixed(2)}%`;
  } else {
    diffStr = `${sign}${formatInteger(absDiff)}`;
  }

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
