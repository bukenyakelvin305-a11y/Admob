import React, { useState, useRef, useEffect } from 'react';
import {
  CalendarIcon,
  ArrowDropDownIcon,
  OpenInNewIcon,
  AndroidIcon,
  AppleIcon,
  FootballAppIcon,
} from './Icons';
import { RocketEmptyStateIllustration } from './Illustrations';
import { InfoTooltip } from './Tooltip';
import {
  AdMobApp,
  AdMobRoute,
  DateRangePreset,
  PublisherDataState,
} from '../types';
import {
  formatCurrency,
  formatDelta,
  formatInteger,
  formatPercent,
  resolveDateRangeData,
} from '../utils/publisherData';

interface HomeViewProps {
  dateRange: DateRangePreset;
  onChangeDateRange: (range: DateRangePreset) => void;
  publisherData: PublisherDataState;
  apps: AdMobApp[];
  onNavigate: (route: AdMobRoute) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
}

const DATE_RANGE_OPTIONS: DateRangePreset[] = [
  'Today so far',
  'Yesterday vs same day last week',
  'Last 7 days vs previous 7 days',
  'Last 30 days vs previous 30 days',
  'This month so far vs same period last month',
  'Last month vs previous month',
];

interface MetricItem {
  key: 'earnings' | 'requests' | 'impressions' | 'matchRate' | 'ecpm';
  label: string;
  value: string;
  comparisonText: string;
  comparisonTone: 'neutral' | 'positive' | 'negative';
  series: number[];
  tooltip: string;
  tooltipAlign: 'left' | 'center' | 'right';
}

function buildSparklinePoints(values: number[]): string {
  const width = 64;
  const topY = 2;
  const bottomY = 14;

  if (values.length === 0) {
    return `0,${bottomY} ${width},${bottomY}`;
  }

  const max = Math.max(...values);
  const min = Math.min(...values);

  if (max === 0 && min === 0) {
    return `0,${bottomY} ${width},${bottomY}`;
  }

  if (values.length === 1) {
    const midY = 7;
    return `0,${midY} ${width},${midY}`;
  }

  const range = max - min;
  return values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y =
        range < 0.0001
          ? (topY + bottomY) / 2
          : bottomY - ((val - min) / range) * (bottomY - topY);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const HomeView: React.FC<HomeViewProps> = ({
  dateRange,
  onChangeDateRange,
  publisherData,
  apps,
  onNavigate,
  onOpenLegal,
}) => {
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [hoveredSparkline, setHoveredSparkline] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const resolved = resolveDateRangeData(publisherData, dateRange);
  const { current, previous, dailyRows } = resolved;

  const earningsDelta = formatDelta(current.earnings, previous.earnings, 'currency');
  const requestsDelta = formatDelta(current.requests, previous.requests, 'integer');
  const impressionsDelta = formatDelta(
    current.impressions,
    previous.impressions,
    'integer'
  );
  const matchRateDelta = formatDelta(current.matchRate, previous.matchRate, 'percent');
  const ecpmDelta = formatDelta(current.ecpm, previous.ecpm, 'currency');

  const performanceMetrics: MetricItem[] = [
    {
      key: 'earnings',
      label: 'Estimated earnings',
      value: formatCurrency(current.earnings),
      comparisonText: earningsDelta.text,
      comparisonTone: earningsDelta.tone,
      series: dailyRows.map((d) => d.earnings),
      tooltip:
        'Your earnings accrued so far. This amount is an estimate that is subject to change when your earnings are verified for accuracy at the end of every month.',
      tooltipAlign: 'left',
    },
    {
      key: 'requests',
      label: 'Requests',
      value: formatInteger(current.requests),
      comparisonText: requestsDelta.text,
      comparisonTone: requestsDelta.tone,
      series: dailyRows.map((d) => d.requests),
      tooltip:
        'The total number of ad requests received from your apps during the selected date range.',
      tooltipAlign: 'right',
    },
    {
      key: 'impressions',
      label: 'Impressions',
      value: formatInteger(current.impressions),
      comparisonText: impressionsDelta.text,
      comparisonTone: impressionsDelta.tone,
      series: dailyRows.map((d) => d.impressions),
      tooltip:
        'The total number of ads shown to users across your ad units during the selected date range.',
      tooltipAlign: 'left',
    },
    {
      key: 'matchRate',
      label: 'Match rate',
      value: formatPercent(current.matchRate),
      comparisonText: matchRateDelta.text,
      comparisonTone: matchRateDelta.tone,
      series: dailyRows.map((d) => d.matchRate),
      tooltip:
        'The percentage of ad requests that received a response from an ad source (Matched requests / Requests).',
      tooltipAlign: 'right',
    },
    {
      key: 'ecpm',
      label: 'eCPM',
      value: formatCurrency(current.ecpm),
      comparisonText: ecpmDelta.text,
      comparisonTone: ecpmDelta.tone,
      series: dailyRows.map((d) => d.ecpm),
      tooltip:
        'Effective cost per thousand impressions. An estimate of the revenue you receive for every thousand ad impressions.',
      tooltipAlign: 'left',
    },
  ];

  const primaryAppId = 'app-football-live-scores';

  return (
    <div className="min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-64px)] flex flex-col bg-[#f8f9fa]">
      {/* Sticky Page Title Bar ("Home") matching Screenshot 1 & 2 */}
      <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa]/95 backdrop-blur-[2px] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="max-w-[1120px] mx-auto">
          <h1 className="font-google-sans text-[23px] sm:text-[24px] leading-[30px] font-normal text-[#202124]">
            Home
          </h1>
        </div>
      </div>

      {/* Main Content Cards */}
      <div className="flex-1 px-1.5 sm:px-6 lg:px-8 pb-4">
        <div className="max-w-[1120px] mx-auto space-y-4">
          {/* Card 1: Dark Slate "Total estimated earnings" Card */}
          <section
            aria-label="Total estimated earnings"
            className="admob-earnings-card text-white px-4 sm:px-6 py-5"
          >
            <div className="flex items-center">
              <h2 className="font-google-sans text-[18px] leading-[24px] font-normal text-white">
                Total estimated earnings
              </h2>
              <InfoTooltip
                light
                align="center"
                text="Estimated earnings are accrued from your ad activity. Finalized earnings are calculated and verified at the end of each month."
              />
            </div>

            <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6">
              <div>
                <p className="text-[13px] leading-[18px] text-[#e8eaed] font-normal">
                  Today so far
                </p>
                <p className="mt-1.5 font-google-sans text-[27px] sm:text-[30px] leading-[36px] font-normal tracking-[-0.01em] text-white tabular-nums">
                  {formatCurrency(publisherData.totalEarnings.todaySoFar)}
                </p>
              </div>
              <div>
                <p className="text-[13px] leading-[18px] text-[#e8eaed] font-normal">
                  Yesterday
                </p>
                <p className="mt-1.5 font-google-sans text-[27px] sm:text-[30px] leading-[36px] font-normal tracking-[-0.01em] text-white tabular-nums">
                  {formatCurrency(publisherData.totalEarnings.yesterday)}
                </p>
              </div>
              <div>
                <p className="text-[13px] leading-[18px] text-[#e8eaed] font-normal">
                  This month so far
                </p>
                <p className="mt-1.5 font-google-sans text-[27px] sm:text-[30px] leading-[36px] font-normal tracking-[-0.01em] text-white tabular-nums">
                  {formatCurrency(publisherData.totalEarnings.thisMonthSoFar)}
                </p>
              </div>
              <div>
                <p className="text-[13px] leading-[18px] text-[#e8eaed] font-normal">
                  Last month
                </p>
                <p className="mt-1.5 font-google-sans text-[27px] sm:text-[30px] leading-[36px] font-normal tracking-[-0.01em] text-white tabular-nums">
                  {formatCurrency(publisherData.totalEarnings.lastMonth)}
                </p>
              </div>
            </div>
          </section>

          {/* Date Range Filter Row */}
          <div className="flex items-center gap-3 px-1 sm:px-0 py-0.5">
            <CalendarIcon className="w-[21px] h-[21px] text-[#202124] shrink-0" />
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDateDropdownOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={dateDropdownOpen}
                className="h-[44px] min-w-[244px] sm:min-w-[264px] max-w-[calc(100vw-60px)] px-4 pr-2.5 rounded-[4px] border border-[#80868b] bg-white hover:border-[#202124] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8] flex items-center justify-between gap-2 text-[14px] text-[#202124] transition-colors cursor-pointer"
              >
                <span className="truncate">{dateRange}</span>
                <ArrowDropDownIcon
                  className={`w-5 h-5 text-[#3c4043] shrink-0 transition-transform ${
                    dateDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dateDropdownOpen && (
                <ul
                  role="listbox"
                  className="absolute left-0 top-[48px] z-40 w-[290px] max-w-[calc(100vw-32px)] bg-white rounded-[4px] border border-[#dadce0] shadow-lg py-1.5"
                >
                  {DATE_RANGE_OPTIONS.map((option) => {
                    const selected = option === dateRange;
                    return (
                      <li key={option}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChangeDateRange(option);
                            setDateDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-[14px] transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#e8f0fe] text-[#1a73e8] font-medium'
                              : 'text-[#202124] hover:bg-[#f1f3f4]'
                          }`}
                        >
                          {option}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Card 2: Ads activity performance */}
          <section
            aria-label="Ads activity performance"
            className="admob-card overflow-hidden"
          >
            <div className="px-4 sm:px-6 pt-5 pb-6">
              <h2 className="font-google-sans text-[19px] sm:text-[20px] leading-[26px] font-normal text-[#202124]">
                Ads activity performance
              </h2>

              <div className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-x-5 sm:gap-x-10 gap-y-8">
                {performanceMetrics.map((metric) => {
                  const toneClass =
                    metric.comparisonTone === 'positive'
                      ? 'text-[#137333]'
                      : metric.comparisonTone === 'negative'
                        ? 'text-[#c5221f]'
                        : 'text-[#5f6368]';
                  const sparklinePoints = buildSparklinePoints(metric.series);

                  return (
                    <div key={metric.key} className="min-w-0">
                      <div className="flex items-center text-[13px] leading-[18px] text-[#5f6368]">
                        <span className="truncate">{metric.label}</span>
                        <InfoTooltip text={metric.tooltip} align={metric.tooltipAlign} />
                      </div>

                      <p className="mt-2 font-google-sans text-[23px] sm:text-[26px] leading-[32px] font-normal text-[#202124] tabular-nums truncate">
                        {metric.value}
                      </p>

                      <div className="mt-2.5 flex items-end justify-between gap-2">
                        <span
                          className={`text-[12px] sm:text-[13px] leading-[18px] tabular-nums truncate ${toneClass}`}
                          title={metric.comparisonText}
                        >
                          {metric.comparisonText}
                        </span>

                        {/* Compact Google Blue sparkline matching Screenshots 1 & 2 */}
                        <div
                          className="relative pb-[2px] shrink-0"
                          onMouseEnter={() => setHoveredSparkline(metric.key)}
                          onMouseLeave={() => setHoveredSparkline(null)}
                        >
                          <svg
                            viewBox="0 0 64 16"
                            className="w-[50px] sm:w-[72px] h-[16px] overflow-visible"
                            aria-hidden="true"
                          >
                            <polyline
                              fill="none"
                              stroke="#4285F4"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={sparklinePoints}
                            />
                          </svg>
                          {hoveredSparkline === metric.key && (
                            <div className="absolute right-0 bottom-full mb-1.5 z-30 whitespace-nowrap rounded bg-[#3c4043] px-2.5 py-1 text-[11px] text-white shadow-md pointer-events-none">
                              {dateRange}: {metric.value}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#e8eaed] px-4 sm:px-6 py-3">
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-[14px] font-medium text-[#1a73e8] hover:text-[#174ea6] hover:bg-[#f1f6fe] px-2 py-1.5 -ml-2 rounded transition-colors cursor-pointer"
              >
                View report
              </button>
            </div>
          </section>

          {/* Card 3: App performance (horizontally scrollable table) */}
          <section aria-label="App performance" className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 pt-5 pb-3">
              <h2 className="font-google-sans text-[19px] sm:text-[20px] leading-[26px] font-normal text-[#202124]">
                App performance
              </h2>
            </div>

            <div className="admob-table-scroll">
              <div className="min-w-[660px]">
                {/* Table Header */}
                <div className="grid grid-cols-[195px_104px_96px_92px_92px_84px] sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] items-end border-b border-[#dadce0] px-4 sm:px-6 pb-3 pt-1 text-[13px] font-medium text-[#3c4043]">
                  <div className="text-left">App</div>
                  <div className="text-left leading-[17px]">
                    Estimated
                    <br />
                    earnings
                  </div>
                  <div className="text-left">Impressions</div>
                  <div className="text-left">Requests</div>
                  <div className="text-left">Match rate</div>
                  <div className="text-left">eCPM</div>
                </div>

                {/* App Rows or Empty State */}
                {apps.length === 0 ? (
                  <div className="relative">
                    <div className="sticky left-0 w-[calc(100vw-16px)] max-w-full py-8 sm:py-10 flex flex-col items-center justify-center text-center">
                      <RocketEmptyStateIllustration className="w-[144px] h-[104px]" />
                      <p className="mt-2.5 text-[14px] text-[#5f6368]">No data to display</p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-[#e8eaed]">
                    {apps.map((app) => {
                      const isPrimary = app.id === primaryAppId;
                      const appEarnings = isPrimary ? current.earnings : 0;
                      const appImpressions = isPrimary ? current.impressions : 0;
                      const appRequests = isPrimary ? current.requests : 0;
                      const appMatchRate = isPrimary ? current.matchRate : 0;
                      const appEcpm = isPrimary ? current.ecpm : 0;

                      return (
                        <div
                          key={app.id}
                          onClick={() => onNavigate('apps')}
                          className="grid grid-cols-[195px_104px_96px_92px_92px_84px] sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] items-center px-4 sm:px-6 py-3.5 text-[13px] text-[#202124] hover:bg-[#f8f9fa] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 pr-3">
                            {isPrimary ? (
                              <FootballAppIcon className="w-7 h-7 shrink-0" />
                            ) : (
                              <span className="w-7 h-7 rounded bg-[#f1f3f4] flex items-center justify-center text-[#5f6368] shrink-0">
                                {app.platform === 'Android' ? (
                                  <AndroidIcon className="w-4 h-4 text-[#34a853]" />
                                ) : (
                                  <AppleIcon className="w-4 h-4 text-[#3c4043]" />
                                )}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-medium text-[#1a73e8] truncate">
                                {app.name}
                              </p>
                              <p className="text-[11px] text-[#5f6368]">{app.platform}</p>
                            </div>
                          </div>
                          <div className="tabular-nums font-normal">
                            {formatCurrency(appEarnings)}
                          </div>
                          <div className="tabular-nums">
                            {formatInteger(appImpressions)}
                          </div>
                          <div className="tabular-nums">
                            {formatInteger(appRequests)}
                          </div>
                          <div className="tabular-nums">
                            {formatPercent(appMatchRate)}
                          </div>
                          <div className="tabular-nums">
                            {formatCurrency(appEcpm)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-[#e8eaed] px-4 sm:px-6 py-3 flex items-center gap-5 sm:gap-6">
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-[14px] font-medium text-[#1a73e8] hover:text-[#174ea6] hover:bg-[#f1f6fe] px-2 py-1.5 -ml-2 rounded transition-colors cursor-pointer"
              >
                View report
              </button>
              <button
                type="button"
                onClick={() => onNavigate('apps-create')}
                className="text-[14px] font-medium text-[#1a73e8] hover:text-[#174ea6] hover:bg-[#f1f6fe] px-2 py-1.5 rounded transition-colors cursor-pointer"
              >
                Add app
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Footer matching Screenshot 2 */}
      <footer className="py-7 px-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-[#5f6368]">
        <span>© 2026 Google</span>
        <button
          type="button"
          onClick={() => onOpenLegal('privacy')}
          className="inline-flex items-center gap-1 text-[#1a73e8] hover:underline cursor-pointer"
        >
          <span>Privacy</span>
          <OpenInNewIcon className="w-[14px] h-[14px]" />
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal('terms')}
          className="inline-flex items-center gap-1 text-[#1a73e8] hover:underline cursor-pointer"
        >
          <span>Terms</span>
          <OpenInNewIcon className="w-[14px] h-[14px]" />
        </button>
      </footer>
    </div>
  );
};
