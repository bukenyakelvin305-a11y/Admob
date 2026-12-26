import React, { useLayoutEffect, useRef, useState } from 'react';
import { CalendarIcon } from './Icons';
import { RocketEmptyStateIllustration } from './Illustrations';
import { MetricValue } from './MetricValue';
import { usePublisher } from '../PublisherPreferences';
import { allocationPrecision } from '../utils/currency';
import { AdMobApp, DateRangePreset, PublisherDataState } from '../types';
import {
  distribute,
  formatInteger,
  formatPercent,
  resolveDateRangeData,
} from '../utils/publisherData';

interface ReportsViewProps {
  dateRange: DateRangePreset;
  onChangeDateRange: (range: DateRangePreset) => void;
  publisherData: PublisherDataState;
  apps: AdMobApp[];
}

type ReportMetricKey = 'earnings' | 'requests' | 'impressions' | 'matchRate' | 'ecpm';

const DIMENSIONS = ['Date', 'App', 'Ad unit', 'Country', 'Format'] as const;
const EMPTY_METRICS = { earnings: 0, requests: 0, impressions: 0, matchRate: 0, ecpm: 0 };

interface BreakdownRow {
  key: string;
  label: string;
  sublabel?: string;
  earnings: number;
  requests: number;
  impressions: number;
  matchRate: number;
  ecpm: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  dateRange,
  onChangeDateRange,
  publisherData,
  apps,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<ReportMetricKey>('earnings');
  const [activeDimension, setActiveDimension] =
    useState<(typeof DIMENSIONS)[number]>('Date');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(700);
  const { money, preferences: { compareReports, compactTables } } = usePublisher();
  const { formatCurrency } = money;
  const rowPadding = compactTables ? 'py-1.5' : 'py-3';
  const columns = money.code === 'UGX'
    ? 'grid-cols-[1.6fr_1.2fr_1fr_1fr_1fr_1fr]'
    : 'grid-cols-[1.6fr_1fr_1fr_1fr_1fr_1fr]';

  // Fit the plot to its container without stretching the axis numerals.
  useLayoutEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const measure = () => setChartWidth(chart.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(chart);
    return () => observer.disconnect();
  }, []);

  const { current, dailyRows, previousDailyRows } = resolveDateRangeData(publisherData, dateRange);

  const primaryApp = apps[0];
  const primaryAdUnit = primaryApp.adUnits[0];

  const reportMetrics: Array<{ key: ReportMetricKey; label: string; value: string }> = [
    {
      key: 'earnings',
      label: 'Estimated earnings',
      value: formatCurrency(current.earnings),
    },
    {
      key: 'requests',
      label: 'AdMob Network requests',
      value: formatInteger(current.requests),
    },
    {
      key: 'impressions',
      label: 'Impressions',
      value: formatInteger(current.impressions),
    },
    {
      key: 'matchRate',
      label: 'Match rate',
      value: formatPercent(current.matchRate),
    },
    {
      key: 'ecpm',
      label: 'Observed eCPM',
      value: formatCurrency(current.ecpm),
    },
  ];

  const formatMetricValue = (metricKey: ReportMetricKey, value: number): string => {
    if (metricKey === 'earnings' || metricKey === 'ecpm') return formatCurrency(value);
    if (metricKey === 'matchRate') return formatPercent(value);
    return formatInteger(value);
  };

  // Chart calculations
  const chartValues = dailyRows.map((row) => row[selectedMetric]);
  const previousValues = compareReports ? previousDailyRows.map(row => row[selectedMetric]) : [];
  const rawMax = Math.max(0, ...chartValues, ...previousValues);
  const currencyAxis = selectedMetric === 'earnings' || selectedMetric === 'ecpm';
  const yMax = selectedMetric === 'matchRate' ? 100 : rawMax * 1.18 || (currencyAxis ? 1 : 10);
  const leftPad = currencyAxis ? Math.max(56, 8 + formatCurrency(yMax).length * 7) : 56;
  const rightPad = chartWidth - 18;
  const topPad = 28;
  const bottomPad = 168;
  const plotHeight = bottomPad - topPad;
  const plotWidth = rightPad - leftPad;
  const compactDates = plotWidth < (dailyRows.length - 1) * 42;

  const xAt = (idx: number, count: number) => leftPad + plotWidth * (count === 1 ? 0.5 : idx / (count - 1));
  const yAt = (value: number) => bottomPad - (Math.min(value, yMax) / yMax) * plotHeight;
  const chartPoints = dailyRows.map((row, idx) => ({
    x: xAt(idx, dailyRows.length), y: yAt(chartValues[idx]), val: chartValues[idx], label: row.dateLabel,
  }));
  const makeLine = (values: number[]) => {
    const series = values.length === 1 ? [values[0], values[0]] : values;
    return series.map((n, i) => `${xAt(i, series.length).toFixed(1)},${yAt(n).toFixed(1)}`).join(' ');
  };
  const polylineStr = makeLine(chartValues);
  const areaStr =
    chartPoints.length > 1
      ? `${leftPad},${bottomPad} ${polylineStr} ${rightPad},${bottomPad}`
      : '';

  const yTicks = [
    { y: topPad, val: yMax },
    { y: topPad + plotHeight / 2, val: yMax / 2 },
    { y: bottomPad, val: 0 },
  ];

  // Build breakdown table rows according to active dimension
  const hasAnyData =
    current.earnings > 0 || current.requests > 0 || current.impressions > 0;

  const buildBreakdownRows = (): BreakdownRow[] => {
    if (!hasAnyData) return [];

    if (activeDimension === 'Date') {
      return [...dailyRows].reverse().map((row) => ({
        key: row.id,
        label: row.dateLabel,
        earnings: row.earnings,
        requests: row.requests,
        impressions: row.impressions,
        matchRate: row.matchRate,
        ecpm: row.ecpm,
      }));
    }

    if (activeDimension === 'App') {
      return apps.map(app => ({
        key: app.id,
        label: app.name,
        sublabel: app.platform,
        ...(app === primaryApp ? current : EMPTY_METRICS),
      }));
    }

    // New units start without activity; existing earnings belong to the original banner.
    if (activeDimension === 'Ad unit') {
      return apps.flatMap(app => app.adUnits.map(unit => ({
        key: unit.id,
        label: unit.name,
        sublabel: `${app.name} · ${unit.format}`,
        ...(unit === primaryAdUnit ? current : EMPTY_METRICS),
      })));
    }

    if (activeDimension === 'Format') {
      const counts = new Map<string, number>();
      for (const unit of apps.flatMap(app => app.adUnits)) {
        if (unit.status === 'Active') counts.set(unit.format, (counts.get(unit.format) ?? 0) + 1);
      }
      return Array.from(counts, ([format, count]) => ({
        key: format,
        label: format,
        sublabel: `${count} active ad unit${count === 1 ? '' : 's'}`,
        ...(format === primaryAdUnit.format ? current : EMPTY_METRICS),
      }));
    }

    // Country breakdown proportionally distributed from current totals
    const shares = publisherData.countryShares;
    const weightedRevenueParts = shares.map((c) => c.share * c.ecpmFactor);
    const weights = shares.map(c => c.share);
    const precision = allocationPrecision(current.earnings);
    const byRevenue = distribute(weightedRevenueParts, current.earnings, precision);
    const byRequests = distribute(weights, current.requests);
    const byImpressions = distribute(weights, current.impressions);

    return shares.map((c, idx) => {
      const earnings = byRevenue[idx];
      const requests = byRequests[idx];
      const impressions = byImpressions[idx];
      const ecpm = impressions > 0 ? Math.round((earnings / impressions) * 1000 * precision) / precision : 0;
      const matchRate =
        current.matchRate > 0
          ? Number(
              Math.min(100, Math.max(0, current.matchRate + ((idx % 3) - 1) * 0.4)).toFixed(2)
            )
          : 0;

      return {
        key: c.country,
        label: c.country,
        earnings,
        requests,
        impressions,
        matchRate,
        ecpm,
      };
    });
  };

  const breakdownRows = buildBreakdownRows();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
      <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] text-[#5f6368]">Reports</p>
            <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
              AdMob Network report
            </h1>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <CalendarIcon className="w-5 h-5 shrink-0 text-[#5f6368]" />
            <select
              value={dateRange}
              onChange={(e) => onChangeDateRange(e.target.value as DateRangePreset)}
              className="min-w-0 h-10 px-3 rounded-[4px] border border-[#80868b] bg-white text-[13px] text-[#202124] focus:outline-none focus:border-[#1a73e8] cursor-pointer"
            >
              <option value="Today so far">Today so far</option>
              <option value="Yesterday vs same day last week">
                Yesterday vs same day last week
              </option>
              <option value="Last 7 days vs previous 7 days">
                Last 7 days vs previous 7 days
              </option>
              <option value="Last 30 days vs previous 30 days">
                Last 30 days vs previous 30 days
              </option>
              <option value="This month so far vs same period last month">
                This month so far vs same period last month
              </option>
              <option value="Last month vs previous month">
                Last month vs previous month
              </option>
            </select>
          </div>
        </div>
      </div>

      <div className="px-2 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-[1120px] mx-auto space-y-4">
          {/* Metric Scorecard Strip + Chart */}
          <section className="admob-card overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[#dadce0] divide-y sm:divide-y-0 sm:divide-x divide-[#e8eaed]">
              {reportMetrics.map((m) => {
                const active = selectedMetric === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setSelectedMetric(m.key)}
                    aria-pressed={active}
                    className={`min-w-0 text-left px-4 py-4 transition-colors cursor-pointer relative ${
                      active ? 'bg-[#f8fbff]' : 'bg-white hover:bg-[#f8f9fa]'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#1a73e8]" />
                    )}
                    <p className="text-[12px] text-[#5f6368] truncate">{m.label}</p>
                    <MetricValue className="mt-1 text-[21px] sm:text-[22px] text-[#202124] truncate" value={m.value} />
                  </button>
                );
              })}
            </div>

            {/* Dynamic SVG Performance Chart */}
            <div className="px-4 sm:px-6 py-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5f6368] mb-3">
                <span>
                  {reportMetrics.find((m) => m.key === selectedMetric)?.label} over time
                </span>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[2px] w-3 bg-[#1a73e8]" />
                    {compareReports ? 'Current period' : dateRange}
                  </span>
                  {compareReports && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[2px] w-3 bg-[#9bbcf0]" /> Previous period
                    </span>
                  )}
                </div>
              </div>

              <div ref={chartRef} className="relative w-full h-[210px]">
                <svg
                  className="w-full h-full overflow-visible"
                  fontSize="12"
                  aria-label="AdMob Network performance chart"
                >
                  <defs>
                    <linearGradient id="admob-chart-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1a73e8" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#1a73e8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines + Y-axis labels */}
                  {yTicks.map((tick) => (
                    <g key={tick.y}>
                      <line
                        x1={leftPad}
                        y1={tick.y}
                        x2={rightPad}
                        y2={tick.y}
                        stroke="#e8eaed"
                        strokeWidth="1"
                      />
                      <text
                        x={leftPad - 8}
                        y={tick.y + 4}
                        textAnchor="end"
                        fill="#5f6368"
                      >
                        {currencyAxis
                          ? formatCurrency(tick.val)
                          : selectedMetric === 'matchRate'
                            ? `${Math.round(tick.val)}%`
                            : tick.val >= 1000
                              ? `${(tick.val / 1000).toFixed(tick.val >= 10000 ? 0 : 1)}K`
                              : Math.round(tick.val).toString()}
                      </text>
                    </g>
                  ))}

                  {/* Area fill */}
                  {areaStr && rawMax > 0 && (
                    <polygon points={areaStr} fill="url(#admob-chart-fill)" />
                  )}

                  {compareReports && (
                    <polyline fill="none" stroke="#9bbcf0" strokeWidth="2" strokeLinejoin="round" points={makeLine(previousValues)} />
                  )}
                  <polyline fill="none" stroke="#1a73e8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={polylineStr} />

                  {/* Interactive Data points + X-axis labels */}
                  {chartPoints.map((pt, idx) => {
                    const isHovered = hoveredIndex === idx;
                    return (
                      <g
                        key={`${pt.label}-${idx}`}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className="cursor-pointer"
                      >
                        {isHovered && (
                          <line
                            x1={pt.x}
                            y1={topPad}
                            x2={pt.x}
                            y2={bottomPad}
                            stroke="#dadce0"
                            strokeDasharray="3 3"
                            strokeWidth="1"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 5 : 3.5}
                          fill="#1a73e8"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        {/* Larger transparent hit target */}
                        <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                        {(!compactDates || idx % 2 === 0) && (
                          <text x={pt.x} y={bottomPad + 28} textAnchor="middle" fill="#5f6368">
                            {pt.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Floating tooltip on hovered point */}
                {hoveredIndex !== null && chartPoints[hoveredIndex] && (
                  <div
                    className="absolute top-2 right-2 z-20 rounded bg-[#3c4043] px-3 py-1.5 text-[12px] text-white shadow-md pointer-events-none"
                  >
                    <span className="text-[#dadce0]">
                      {chartPoints[hoveredIndex].label}:{' '}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatMetricValue(selectedMetric, chartPoints[hoveredIndex].val)}
                    </span>
                    {compareReports && previousValues[hoveredIndex] !== undefined && (
                      <div className="mt-1 tabular-nums">
                        <span className="text-[#d2e3fc]">Previous: </span>
                        {formatMetricValue(selectedMetric, previousValues[hoveredIndex])}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Breakdown Table */}
          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 pt-4 border-b border-[#dadce0] flex items-center gap-5 overflow-x-auto">
              {DIMENSIONS.map((dim) => {
                const isActive = activeDimension === dim;
                return (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => setActiveDimension(dim)}
                    className={`pb-3 text-[14px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'border-[#1a73e8] text-[#1a73e8]'
                        : 'border-transparent text-[#5f6368] hover:text-[#202124]'
                    }`}
                  >
                    {dim}
                  </button>
                );
              })}
            </div>

            <div className="admob-table-scroll">
              <div className={money.code === 'UGX' ? 'min-w-[696px]' : 'min-w-[660px]'}>
                <div className={`grid ${columns} px-4 sm:px-6 py-3 border-b border-[#e8eaed] text-[13px] font-medium text-[#3c4043]`}>
                  <div>{activeDimension}</div>
                  <div className="pr-3">Estimated earnings</div>
                  <div>Requests</div>
                  <div>Impressions</div>
                  <div>Match rate</div>
                  <div>eCPM</div>
                </div>

                {breakdownRows.length === 0 ? (
                  <div className="py-10 flex flex-col items-center justify-center text-center">
                    <RocketEmptyStateIllustration className="w-[136px] h-[98px]" />
                    <p className="mt-2.5 text-[14px] text-[#5f6368]">
                      No report data for the selected date range
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#e8eaed]">
                    {breakdownRows.map((row) => (
                      <div
                        key={row.key}
                        className={`grid ${columns} items-center px-4 sm:px-6 ${rowPadding} text-[13px] text-[#202124] hover:bg-[#f8f9fa]`}
                      >
                        <div className="min-w-0 pr-3">
                          <p className="font-medium text-[#202124] truncate">
                            {row.label}
                          </p>
                          {row.sublabel && (
                            <p className="text-[11px] text-[#5f6368] truncate">
                              {row.sublabel}
                            </p>
                          )}
                        </div>
                        <div className="tabular-nums">
                          {formatCurrency(row.earnings)}
                        </div>
                        <div className="tabular-nums">
                          {formatInteger(row.requests)}
                        </div>
                        <div className="tabular-nums">
                          {formatInteger(row.impressions)}
                        </div>
                        <div className="tabular-nums">
                          {formatPercent(row.matchRate)}
                        </div>
                        <div className="tabular-nums">
                          {formatCurrency(row.ecpm)}
                        </div>
                      </div>
                    ))}

                    {/* Total summary row */}
                    <div className={`grid ${columns} items-center px-4 sm:px-6 ${rowPadding} bg-[#f8f9fa] text-[13px] font-medium text-[#202124]`}>
                      <div>Total</div>
                      <div className="tabular-nums">
                        {formatCurrency(current.earnings)}
                      </div>
                      <div className="tabular-nums">
                        {formatInteger(current.requests)}
                      </div>
                      <div className="tabular-nums">
                        {formatInteger(current.impressions)}
                      </div>
                      <div className="tabular-nums">
                        {formatPercent(current.matchRate)}
                      </div>
                      <div className="tabular-nums">
                        {formatCurrency(current.ecpm)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
