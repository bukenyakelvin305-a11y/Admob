import React, { useEffect, useRef, useState } from 'react';
import { PublisherProfile } from './PublisherProfile';
import { usePublisher } from '../PublisherPreferences';
import {
  AdMobRoute,
  DailyMetricRow,
  MetricSummary,
  PublisherDataState,
} from '../types';
import {
  createDefaultPublisherData,
  createZeroPublisherData,
  earningPeriods,
  formatInteger,
  formatPercent,
  scaleDailyRowsToSummary,
  summarizeDailyRows,
} from '../utils/publisherData';

interface PublisherDataViewProps {
  publisherData: PublisherDataState;
  onUpdatePublisherData: (next: PublisherDataState) => boolean;
  onNavigate: (route: AdMobRoute) => void;
}

const activityFields = [
  { key: 'earnings', label: 'Estimated earnings', previous: 'Prev. earnings' },
  { key: 'requests', label: 'Requests', previous: 'Prev. requests' },
  { key: 'impressions', label: 'Impressions', previous: 'Prev. impressions' },
  { key: 'matchRate', label: 'Match rate (%)', previous: 'Prev. match rate (%)' },
  { key: 'ecpm', label: 'eCPM', previous: 'Prev. eCPM' },
] as const;

function isMoney(key: keyof MetricSummary) {
  return key === 'earnings' || key === 'ecpm';
}

function parseNum(raw: string): number {
  const n = parseFloat(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

// Let the user clear a number and type a replacement without prepending a zero.
function MetricInput({ value, onChange, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  const [cleared, setCleared] = useState(false);
  return (
    <input {...props} type="number" inputMode={props.step === 1 ? 'numeric' : 'decimal'}
      value={cleared ? '' : value}
      onChange={event => {
        setCleared(event.currentTarget.value === '');
        onChange?.(event);
      }}
      onBlur={() => setCleared(false)}
    />
  );
}

export const PublisherDataView: React.FC<PublisherDataViewProps> = ({
  publisherData,
  onUpdatePublisherData,
  onNavigate,
}) => {
  const { money, storageError } = usePublisher();
  const { formatCurrency, precision } = money;
  const [autoScaleDaily, setAutoScaleDaily] = useState(true);
  const [syncSummaryFromDaily, setSyncSummaryFromDaily] = useState(true);
  const [editingPrevious, setEditingPrevious] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const beforeEdit = useRef(publisherData);
  const rowsKey = editingPrevious ? 'previousDailyRows' : 'dailyRows';
  const summaryKey = editingPrevious ? 'activityPrevious' : 'activityCurrent';
  const dailyRows = publisherData[rowsKey];

  const metricInput = (key: keyof MetricSummary, value: number) => ({
    step: isMoney(key) ? money.step : key === 'matchRate' ? 0.01 : 1,
    min: 0,
    max: key === 'matchRate' ? 100 : undefined,
    value: isMoney(key) ? money.toInput(value) : value,
  });

  const parseMetric = (key: keyof MetricSummary, raw: string) => {
    const value = parseNum(raw);
    if (isMoney(key)) return money.fromInput(value);
    return key === 'matchRate' ? Math.min(100, value) : Math.round(value);
  };

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const saveChanges = (event: React.FormEvent) => {
    event.preventDefault();
    const saved = onUpdatePublisherData(publisherData);
    setStatusMessage(saved && !storageError ? 'Changes saved in this browser.' : 'Changes applied for this session only.');
  };

  const handleTotalEarningsChange = (
    field: keyof PublisherDataState['totalEarnings'],
    raw: string
  ) => {
    const val = money.fromInput(parseNum(raw));
    onUpdatePublisherData({
      ...publisherData,
      totalEarnings: {
        ...publisherData.totalEarnings,
        [field]: val,
      },
    });
  };

  const handleSummaryChange = (
    period: 'activityCurrent' | 'activityPrevious',
    field: keyof MetricSummary,
    raw: string
  ) => {
    const rows = period === 'activityCurrent' ? 'dailyRows' : 'previousDailyRows';
    const nextSummary: MetricSummary = {
      ...publisherData[period],
      [field]: parseMetric(field, raw),
    };

    // Scale from the start of an edit, not from intermediate keystrokes or a blank field.
    let nextRows = publisherData[rows];
    if (autoScaleDaily) {
      const original = beforeEdit.current[rows];
      const basis = original.some(row => row[field] > 0) ? original : createDefaultPublisherData()[rows];
      const scaled = scaleDailyRowsToSummary(basis, nextSummary, precision);
      nextRows = nextRows.map((row, i) => ({ ...row, [field]: scaled[i][field] }));
    }
    onUpdatePublisherData({ ...publisherData, [period]: nextSummary, [rows]: nextRows });
  };

  const handleAutoCalcDerived = () => {
    const { earnings, requests, impressions } = publisherData.activityCurrent;
    const ecpm =
      impressions > 0 ? Math.round(earnings * 1000 * precision / impressions) / precision : 0;
    const matchRate =
      requests > 0
        ? Number(Math.min(100, (impressions / requests) * 100).toFixed(2))
        : 0;

    const nextSummary: MetricSummary = {
      ...publisherData.activityCurrent,
      ecpm,
      matchRate,
    };

    onUpdatePublisherData({
      ...publisherData,
      activityCurrent: nextSummary,
      dailyRows: autoScaleDaily
        ? scaleDailyRowsToSummary(publisherData.dailyRows, nextSummary, precision)
        : publisherData.dailyRows,
    });
    setStatusMessage('Match rate and eCPM recalculated.');
  };

  const handleDailyRowChange = (
    rowIndex: number,
    field: keyof Omit<DailyMetricRow, 'id'>,
    raw: string
  ) => {
    const updatedRows = dailyRows.map((row, idx) => {
      if (idx !== rowIndex) return row;
      if (field === 'dateLabel') {
        return { ...row, dateLabel: raw };
      }
      return { ...row, [field]: parseMetric(field, raw) };
    });

    onUpdatePublisherData({
      ...publisherData,
      [rowsKey]: updatedRows,
      [summaryKey]: syncSummaryFromDaily && field !== 'dateLabel'
        ? summarizeDailyRows(updatedRows)
        : publisherData[summaryKey],
    });
  };

  const handleSyncTotalsFromDaily = () => {
    onUpdatePublisherData({
      ...publisherData,
      [summaryKey]: dailySummary,
    });
    setStatusMessage('Summary metrics synced from daily breakdown.');
  };

  const handleResetDefaults = () => {
    onUpdatePublisherData(createDefaultPublisherData());
    setStatusMessage('Restored default Football live scores metrics.');
  };

  const handleZeroAll = () => {
    onUpdatePublisherData(createZeroPublisherData());
    setStatusMessage('All metrics set to zero.');
  };

  const dailySummary = summarizeDailyRows(dailyRows);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
      {/* Sticky Page Title Bar */}
      <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa]/95 backdrop-blur-[2px] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
              Publisher data
            </h1>
            <p className="text-[13px] text-[#5f6368] mt-0.5">
              Manage your profile, currency, and performance metrics for Football live scores.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2 rounded-[4px] border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[14px] font-medium text-[#1a73e8] transition-colors cursor-pointer"
            >
              View Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="px-4 py-2 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              View Report
            </button>
          </div>
        </div>
      </div>

      <div className="px-2 sm:px-6 lg:px-8 pb-12">
        <form onSubmit={saveChanges} className="max-w-[1120px] mx-auto space-y-4">
          {statusMessage && (
            <div role="status" className="pointer-events-none fixed bottom-5 left-1/2 z-40 w-max max-w-[90vw] -translate-x-1/2 rounded bg-[#323232] px-5 py-3 text-[14px] text-white shadow-md">
              {statusMessage}
            </div>
          )}

          <PublisherProfile />

          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed]">
              <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                Total estimated earnings
              </h2>
              <p className="text-[13px] text-[#5f6368] mt-0.5">
                These amounts appear on Home and Payments.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
              {earningPeriods.map(({ key, label }) => (
                <label key={key} className="block text-[13px] font-medium text-[#3c4043]">
                  {label} ({money.symbol})
                  <MetricInput
                    min={0}
                    step={money.step}
                    value={money.toInput(publisherData.totalEarnings[key])}
                    onChange={event => handleTotalEarningsChange(key, event.target.value)}
                    className="mt-1.5 block h-10 w-full rounded border border-[#80868b] px-3 text-[14px] font-normal text-[#202124] tabular-nums focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8]"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                  Ads activity performance &amp; report totals
                </h2>
                <p className="text-[13px] text-[#5f6368] mt-0.5">
                  Compare the last 7 days with the previous 7 days on Home and in Reports.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoCalcDerived}
                className="px-3.5 py-1.5 rounded-[4px] border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[13px] font-medium text-[#1a73e8] transition-colors cursor-pointer"
              >
                Auto-calc Match rate &amp; eCPM
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-6" onFocus={() => { beforeEdit.current = publisherData; }}>
              {(['activityCurrent', 'activityPrevious'] as const).map(period => {
                const previous = period === 'activityPrevious';
                return (
                  <div key={period} className={previous ? 'border-t border-[#e8eaed] pt-4' : ''}>
                    <p className="mb-3 text-[12px] font-medium uppercase tracking-wider text-[#5f6368]">
                      {previous ? 'Previous period comparison (Previous 7 days)' : 'Current period (Last 7 days)'}
                    </p>
                    <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
                      {activityFields.map(field => (
                        <label key={field.key} className="block text-[13px]">
                          <span className={previous ? 'text-[#5f6368]' : 'font-medium text-[#3c4043]'}>
                            {previous ? field.previous : field.label}{isMoney(field.key) && ` (${money.symbol})`}
                          </span>
                          <MetricInput
                            {...metricInput(field.key, publisherData[period][field.key])}
                            onChange={e => handleSummaryChange(period, field.key, e.target.value)}
                            className={`mt-1.5 block h-10 w-full rounded border px-3 text-[14px] tabular-nums focus:border-[#1a73e8] focus:outline-none focus:ring-1 focus:ring-[#1a73e8] ${
                              previous ? 'border-[#dadce0]' : 'border-[#80868b]'
                            }`}
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}

              <label className="inline-flex items-center gap-2.5 text-[13px] text-[#3c4043] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoScaleDaily}
                  onChange={(e) => setAutoScaleDaily(e.target.checked)}
                  className="accent-[#1a73e8]"
                />
                <span>
                  Automatically scale daily report rows &amp; sparklines when editing summary totals above
                </span>
              </label>
            </div>
          </section>

          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                  Daily breakdown (Report chart &amp; sparklines)
                </h2>
                <p className="text-[13px] text-[#5f6368] mt-0.5">
                  The bold line shows the last 7 days. The faded line shows the previous 7 days.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Daily breakdown period"
                  value={rowsKey}
                  onChange={e => setEditingPrevious(e.target.value === 'previousDailyRows')}
                  className="h-9 px-2 rounded border border-[#80868b] bg-white text-[13px] cursor-pointer focus:border-[#1a73e8]"
                >
                  <option value="dailyRows">Last 7 days</option>
                  <option value="previousDailyRows">Previous 7 days</option>
                </select>
                <button
                  type="button"
                  onClick={handleSyncTotalsFromDaily}
                  className="h-9 px-3.5 rounded border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[13px] font-medium text-[#1a73e8] transition-colors cursor-pointer"
                >
                  Sync totals from daily rows
                </button>
              </div>
            </div>

            <div className="admob-table-scroll">
              <div className="min-w-[740px]">
                <div className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 sm:px-6 py-3 border-b border-[#dadce0] text-[12px] font-medium text-[#3c4043]">
                  <div>Date label</div>
                  <div>Earnings ({money.symbol})</div>
                  <div>Requests</div>
                  <div>Impressions</div>
                  <div>Match rate (%)</div>
                  <div>eCPM ({money.symbol})</div>
                </div>

                <div className="divide-y divide-[#e8eaed]">
                  {dailyRows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_1fr] gap-3 items-center px-4 sm:px-6 py-2.5 [&>input]:min-w-0"
                    >
                      <input
                        type="text"
                        aria-label={`Day ${idx + 1} date label`}
                        value={row.dateLabel}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'dateLabel', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                      />
                      {activityFields.map(({ key, label }) => (
                        <MetricInput
                          key={key}
                          aria-label={`Day ${idx + 1} ${key === 'ecpm' ? 'eCPM' : key === 'matchRate' ? 'match rate' : key}`}
                          title={isMoney(key) ? `${label} (${money.symbol})` : label}
                          {...metricInput(key, row[key])}
                          onChange={event => handleDailyRowChange(idx, key, event.target.value)}
                          className="h-9 rounded border border-[#dadce0] px-2.5 text-[13px] text-[#202124] tabular-nums focus:border-[#1a73e8] focus:outline-none"
                        />
                      ))}
                    </div>
                  ))}

                  {/* Computed Daily Sum Row */}
                  <div className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_1fr] gap-3 items-center px-4 sm:px-6 py-3 bg-[#f8f9fa] text-[13px] font-medium text-[#202124]">
                    <div>Daily total</div>
                    <div className="tabular-nums">
                      {formatCurrency(dailySummary.earnings)}
                    </div>
                    <div className="tabular-nums">
                      {formatInteger(dailySummary.requests)}
                    </div>
                    <div className="tabular-nums">
                      {formatInteger(dailySummary.impressions)}
                    </div>
                    <div className="tabular-nums">
                      {formatPercent(dailySummary.matchRate)}
                    </div>
                    <div className="tabular-nums">
                      {formatCurrency(dailySummary.ecpm)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-6 py-3.5 border-t border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-[13px] text-[#3c4043] cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncSummaryFromDaily}
                  onChange={(e) => setSyncSummaryFromDaily(e.target.checked)}
                  className="accent-[#1a73e8]"
                />
                <span>Update summary totals automatically when editing daily rows</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleZeroAll}
                  className="px-3.5 py-2 rounded-[4px] text-[13px] font-medium text-[#5f6368] hover:bg-[#f1f3f4] transition-colors cursor-pointer"
                >
                  Zero all metrics
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="px-3.5 py-2 rounded-[4px] border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[13px] font-medium text-[#3c4043] transition-colors cursor-pointer"
                >
                  Reset defaults
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
};
