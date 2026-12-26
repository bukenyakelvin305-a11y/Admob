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
import { ActivitySparkline } from './ActivitySparkline';
import { MetricValue } from './MetricValue';
import { usePublisher } from '../PublisherPreferences';
import {
  AdMobApp,
  AdMobRoute,
  DateRangePreset,
  PublisherDataState,
} from '../types';
import {
  earningPeriods,
  formatDelta,
  formatInteger,
  formatPercent,
  resolveActivityData,
} from '../utils/publisherData';

interface HomeViewProps {
  dateRange: DateRangePreset;
  onChangeDateRange: (range: DateRangePreset) => void;
  publisherData: PublisherDataState;
  apps: AdMobApp[];
  onOpenApp: (id: string) => void;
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

const performanceMetrics = [
  {
    key: 'earnings', label: 'Estimated earnings', kind: 'currency', tooltipAlign: 'left',
    tooltip: 'Your earnings accrued so far. This amount is an estimate that is subject to change when your earnings are verified for accuracy at the end of every month.',
  },
  {
    key: 'requests', label: 'Requests', kind: 'integer', tooltipAlign: 'right',
    tooltip: 'The total number of ad requests received from your apps during the selected date range.',
  },
  {
    key: 'impressions', label: 'Impressions', kind: 'integer', tooltipAlign: 'left',
    tooltip: 'The total number of ads shown to users across your ad units during the selected date range.',
  },
  {
    key: 'matchRate', label: 'Match rate', kind: 'percent', tooltipAlign: 'right',
    tooltip: 'The percentage of ad requests that received a response from an ad source (Matched requests / Requests).',
  },
  {
    key: 'ecpm', label: 'eCPM', kind: 'currency', tooltipAlign: 'left',
    tooltip: 'Effective cost per thousand impressions. An estimate of the revenue you receive for every thousand ad impressions.',
  },
] as const;

export const HomeView: React.FC<HomeViewProps> = ({
  dateRange,
  onChangeDateRange,
  publisherData,
  apps,
  onOpenApp,
  onNavigate,
  onOpenLegal,
}) => {
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { money } = usePublisher();
  const { formatCurrency } = money;
  const shillings = money.code === 'UGX';
  const appColumns = shillings
    ? 'grid-cols-[2fr_1.2fr_1fr_1fr_1fr_1fr]'
    : 'grid-cols-[195px_104px_96px_92px_92px_84px] sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr]';
  const formatters = { currency: formatCurrency, integer: formatInteger, percent: formatPercent };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const { current, previous, currentSeries, previousSeries } = resolveActivityData(publisherData, dateRange);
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
              {earningPeriods.map(({ key, label }) => (
                <div key={key} className="min-w-0">
                  <p className="text-[13px] leading-[18px] text-[#e8eaed] font-normal">{label}</p>
                  <MetricValue
                    className="mt-1.5 text-[26px] sm:text-[30px] leading-[36px]"
                    value={formatCurrency(publisherData.totalEarnings[key])}
                  />
                </div>
              ))}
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
                  const { key, kind } = metric;
                  const format = formatters[kind];
                  const value = format(current[key]);
                  const delta = formatDelta(current[key], previous[key], format);
                  const toneClass =
                    delta.tone === 'positive'
                      ? 'text-[#137333]'
                      : delta.tone === 'negative'
                        ? 'text-[#c5221f]'
                        : 'text-[#5f6368]';

                  return (
                    <div key={metric.key} className={`min-w-0 ${shillings ? 'ugx-activity' : ''}`}>
                      <div className="flex items-center text-[13px] max-[360px]:text-[12px] leading-[18px] text-[#5f6368]">
                        <span className="truncate">{metric.label}</span>
                        <InfoTooltip text={metric.tooltip} align={metric.tooltipAlign} />
                      </div>

                      <div className="activity-row relative mt-2 flex items-center justify-between gap-2">
                        <div className="activity-numbers min-w-0">
                          <MetricValue className="text-[22px] max-[351px]:text-[20px] sm:text-[26px] leading-[32px] truncate" value={value} />
                          <p
                            className={`mt-2.5 text-[12px] max-[360px]:text-[11px] sm:text-[13px] leading-[18px] tabular-nums ${toneClass}`}
                            title={delta.text}
                          >
                            {delta.text}
                          </p>
                        </div>
                        <ActivitySparkline
                          label={metric.label}
                          current={currentSeries.map(row => row[key])}
                          previous={previousSeries.map(row => row[key])}
                          currentValue={value}
                          previousValue={format(previous[key])}
                        />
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
              <div className={shillings ? 'min-w-[696px]' : 'min-w-[660px]'}>
                {/* Table Header */}
                <div className={`grid ${appColumns} items-end border-b border-[#dadce0] px-4 sm:px-6 pb-3 pt-1 text-[13px] font-medium text-[#3c4043]`}>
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
                          onClick={() => onOpenApp(app.id)}
                          className={`grid ${appColumns} items-center px-4 sm:px-6 py-3.5 text-[13px] text-[#202124] hover:bg-[#f8f9fa] transition-colors cursor-pointer`}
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
