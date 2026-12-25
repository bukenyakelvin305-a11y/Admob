export type AdMobRoute =
  | 'home'
  | 'apps'
  | 'apps-create'
  | 'reports'
  | 'mediation'
  | 'campaigns'
  | 'policy'
  | 'blocking'
  | 'privacy'
  | 'payments'
  | 'settings'
  | 'publisher-data';

export type DateRangePreset =
  | 'Today so far'
  | 'Yesterday vs same day last week'
  | 'Last 7 days vs previous 7 days'
  | 'Last 30 days vs previous 30 days'
  | 'This month so far vs same period last month'
  | 'Last month vs previous month';

export interface AdMobAdUnit {
  id: string;
  adUnitId: string;
  name: string;
  format: 'Banner' | 'Interstitial' | 'Rewarded' | 'Native advanced' | 'App open';
  status: 'Active' | 'Paused';
  createdAt: string;
}

export interface AdMobApp {
  id: string;
  appId: string;
  name: string;
  platform: 'Android' | 'iOS';
  storeName?: string;
  packageName?: string;
  storeListed: boolean;
  approvalStatus: 'Getting ready' | 'Ready';
  adUnits: AdMobAdUnit[];
  adUnitsCount: number;
  createdAt: string;
}

export interface AdMobNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
  severity: 'alert' | 'info' | 'warning' | 'success';
  actionLabel?: string;
  targetRoute?: AdMobRoute;
}

export interface PaymentProfile {
  completed: boolean;
  accountType: 'Individual' | 'Business';
  fullName: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  paymentMethodLabel: string;
  paymentMethodType: string;
  paymentMethodLast4: string;
  paymentMethodVerified: boolean;
}

export interface DailyMetricRow {
  id: string;
  dateLabel: string;
  earnings: number;
  requests: number;
  impressions: number;
  matchRate: number;
  ecpm: number;
}

export interface MetricSummary {
  earnings: number;
  requests: number;
  impressions: number;
  matchRate: number;
  ecpm: number;
}

export interface CountryShare {
  country: string;
  share: number; // 0..1 summing to 1
  ecpmFactor: number;
}

export interface PublisherDataState {
  totalEarnings: {
    todaySoFar: number;
    yesterday: number;
    thisMonthSoFar: number;
    lastMonth: number;
  };
  activityCurrent: MetricSummary;
  activityPrevious: MetricSummary;
  dailyRows: DailyMetricRow[];
  countryShares: CountryShare[];
}
