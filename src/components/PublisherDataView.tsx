import React, { useState } from 'react';
import { CheckCircleIcon } from './Icons';
import {
  AdMobRoute,
  DailyMetricRow,
  MetricSummary,
  PublisherDataState,
} from '../types';
import {
  createDefaultPublisherData,
  createZeroPublisherData,
  formatCurrency,
  formatInteger,
  formatPercent,
  scaleDailyRowsToSummary,
  summarizeDailyRows,
} from '../utils/publisherData';

interface PublisherDataViewProps {
  publisherData: PublisherDataState;
  onUpdatePublisherData: (next: PublisherDataState) => void;
  onNavigate: (route: AdMobRoute) => void;
}

function parseNum(raw: string): number {
  const n = parseFloat(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export const PublisherDataView: React.FC<PublisherDataViewProps> = ({
  publisherData,
  onUpdatePublisherData,
  onNavigate,
}) => {
  const [autoScaleDaily, setAutoScaleDaily] = useState(true);
  const [syncSummaryFromDaily, setSyncSummaryFromDaily] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2400);
  };

  const handleTotalEarningsChange = (
    field: keyof PublisherDataState['totalEarnings'],
    raw: string
  ) => {
    const val = parseNum(raw);
    onUpdatePublisherData({
      ...publisherData,
      totalEarnings: {
        ...publisherData.totalEarnings,
        [field]: val,
      },
    });
  };

  const handleCurrentSummaryChange = (
    field: keyof MetricSummary,
    raw: string
  ) => {
    const val =
      field === 'requests' || field === 'impressions'
        ? Math.round(parseNum(raw))
        : parseNum(raw);

    const nextSummary: MetricSummary = {
      ...publisherData.activityCurrent,
      [field]: field === 'matchRate' ? Math.min(100, val) : val,
    };

    const nextDailyRows = autoScaleDaily
      ? scaleDailyRowsToSummary(publisherData.dailyRows, nextSummary)
      : publisherData.dailyRows;

    onUpdatePublisherData({
      ...publisherData,
      activityCurrent: nextSummary,
      dailyRows: nextDailyRows,
    });
  };

  const handlePreviousSummaryChange = (
    field: keyof MetricSummary,
    raw: string
  ) => {
    const val =
      field === 'requests' || field === 'impressions'
        ? Math.round(parseNum(raw))
        : parseNum(raw);

    onUpdatePublisherData({
      ...publisherData,
      activityPrevious: {
        ...publisherData.activityPrevious,
        [field]: field === 'matchRate' ? Math.min(100, val) : val,
      },
    });
  };

  const handleAutoCalcDerived = () => {
    const { earnings, requests, impressions } = publisherData.activityCurrent;
    const ecpm =
      impressions > 0 ? Number(((earnings / impressions) * 1000).toFixed(2)) : 0;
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
        ? scaleDailyRowsToSummary(publisherData.dailyRows, nextSummary)
        : publisherData.dailyRows,
    });
    flashStatus('Match rate and eCPM recalculated.');
  };

  const handleDailyRowChange = (
    rowIndex: number,
    field: keyof Omit<DailyMetricRow, 'id'>,
    raw: string
  ) => {
    const updatedRows = publisherData.dailyRows.map((row, idx) => {
      if (idx !== rowIndex) return row;
      if (field === 'dateLabel') {
        return { ...row, dateLabel: raw };
      }
      const val =
        field === 'requests' || field === 'impressions'
          ? Math.round(parseNum(raw))
          : parseNum(raw);
      return {
        ...row,
        [field]: field === 'matchRate' ? Math.min(100, val) : val,
      };
    });

    const nextCurrent = syncSummaryFromDaily
      ? summarizeDailyRows(updatedRows)
      : publisherData.activityCurrent;

    onUpdatePublisherData({
      ...publisherData,
      dailyRows: updatedRows,
      activityCurrent: nextCurrent,
    });
  };

  const handleSyncTotalsFromDaily = () => {
    const summary = summarizeDailyRows(publisherData.dailyRows);
    onUpdatePublisherData({
      ...publisherData,
      activityCurrent: summary,
    });
    flashStatus('Summary metrics synced from daily breakdown.');
  };

  const handleResetDefaults = () => {
    onUpdatePublisherData(createDefaultPublisherData());
    flashStatus('Restored default Football live scores metrics.');
  };

  const handleZeroAll = () => {
    onUpdatePublisherData(createZeroPublisherData());
    flashStatus('All metrics set to zero.');
  };

  const dailySummary = summarizeDailyRows(publisherData.dailyRows);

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
              Control metrics displayed on the Home dashboard and AdMob Network report for Football live scores (Banner).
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
        <div className="max-w-[1120px] mx-auto space-y-4">
          {statusMessage && (
            <div className="admob-card border-l-4 border-l-[#188038] px-4 py-3 flex items-center gap-2.5 text-[13px] text-[#137333] font-medium">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Section 1: Total Estimated Earnings (Dark Card on Home) */}
          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed]">
              <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                Total estimated earnings (Home card)
              </h2>
              <p className="text-[13px] text-[#5f6368] mt-0.5">
                Values shown on the dark Total estimated earnings summary card and synced with Payments.
              </p>
            </div>

            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                  Today so far ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={publisherData.totalEarnings.todaySoFar}
                  onChange={(e) =>
                    handleTotalEarningsChange('todaySoFar', e.target.value)
                  }
                  className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                  Yesterday ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={publisherData.totalEarnings.yesterday}
                  onChange={(e) =>
                    handleTotalEarningsChange('yesterday', e.target.value)
                  }
                  className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                  This month so far ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={publisherData.totalEarnings.thisMonthSoFar}
                  onChange={(e) =>
                    handleTotalEarningsChange('thisMonthSoFar', e.target.value)
                  }
                  className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                  Last month ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={publisherData.totalEarnings.lastMonth}
                  onChange={(e) =>
                    handleTotalEarningsChange('lastMonth', e.target.value)
                  }
                  className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Ads Activity Performance & Report Summary */}
          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                  Ads activity performance &amp; report totals
                </h2>
                <p className="text-[13px] text-[#5f6368] mt-0.5">
                  Controls Homepage Ads activity performance, Football live scores App performance row, and Reports scorecards (Last 7 days vs previous 7 days).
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

            <div className="p-4 sm:p-6 space-y-6">
              {/* Current period */}
              <div>
                <p className="text-[12px] font-medium uppercase tracking-wider text-[#5f6368] mb-3">
                  Current period (Last 7 days)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Estimated earnings ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={publisherData.activityCurrent.earnings}
                      onChange={(e) =>
                        handleCurrentSummaryChange('earnings', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Requests
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={publisherData.activityCurrent.requests}
                      onChange={(e) =>
                        handleCurrentSummaryChange('requests', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Impressions
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={publisherData.activityCurrent.impressions}
                      onChange={(e) =>
                        handleCurrentSummaryChange('impressions', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      Match rate (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={publisherData.activityCurrent.matchRate}
                      onChange={(e) =>
                        handleCurrentSummaryChange('matchRate', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                      eCPM ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={publisherData.activityCurrent.ecpm}
                      onChange={(e) =>
                        handleCurrentSummaryChange('ecpm', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                    />
                  </div>
                </div>
              </div>

              {/* Previous period (Comparison) */}
              <div className="pt-4 border-t border-[#e8eaed]">
                <p className="text-[12px] font-medium uppercase tracking-wider text-[#5f6368] mb-3">
                  Previous period comparison (Previous 7 days)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-[13px] text-[#5f6368] mb-1.5">
                      Prev. earnings ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={publisherData.activityPrevious.earnings}
                      onChange={(e) =>
                        handlePreviousSummaryChange('earnings', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#dadce0] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-[#5f6368] mb-1.5">
                      Prev. requests
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={publisherData.activityPrevious.requests}
                      onChange={(e) =>
                        handlePreviousSummaryChange('requests', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#dadce0] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-[#5f6368] mb-1.5">
                      Prev. impressions
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={publisherData.activityPrevious.impressions}
                      onChange={(e) =>
                        handlePreviousSummaryChange('impressions', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#dadce0] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-[#5f6368] mb-1.5">
                      Prev. match rate (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={publisherData.activityPrevious.matchRate}
                      onChange={(e) =>
                        handlePreviousSummaryChange('matchRate', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#dadce0] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-[#5f6368] mb-1.5">
                      Prev. eCPM ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={publisherData.activityPrevious.ecpm}
                      onChange={(e) =>
                        handlePreviousSummaryChange('ecpm', e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#dadce0] text-[14px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                    />
                  </div>
                </div>
              </div>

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

          {/* Section 3: Daily Breakdown (Controls Report Chart, Date Table & Sparklines) */}
          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                  Daily breakdown (Report chart &amp; sparklines)
                </h2>
                <p className="text-[13px] text-[#5f6368] mt-0.5">
                  Fine-tune each day&apos;s exact data points shown in the AdMob Network report chart and Homepage sparklines.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncTotalsFromDaily}
                className="px-3.5 py-1.5 rounded-[4px] border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[13px] font-medium text-[#1a73e8] transition-colors cursor-pointer"
              >
                Sync totals from daily rows
              </button>
            </div>

            <div className="admob-table-scroll">
              <div className="min-w-[740px]">
                <div className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 sm:px-6 py-3 border-b border-[#dadce0] text-[12px] font-medium text-[#3c4043]">
                  <div>Date label</div>
                  <div>Earnings ($)</div>
                  <div>Requests</div>
                  <div>Impressions</div>
                  <div>Match rate (%)</div>
                  <div>eCPM ($)</div>
                </div>

                <div className="divide-y divide-[#e8eaed]">
                  {publisherData.dailyRows.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-[1.1fr_1fr_1fr_1fr_1fr_1fr] gap-3 items-center px-4 sm:px-6 py-2.5"
                    >
                      <input
                        type="text"
                        value={row.dateLabel}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'dateLabel', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] focus:outline-none focus:border-[#1a73e8]"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.earnings}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'earnings', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={row.requests}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'requests', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={row.impressions}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'impressions', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={row.matchRate}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'matchRate', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.ecpm}
                        onChange={(e) =>
                          handleDailyRowChange(idx, 'ecpm', e.target.value)
                        }
                        className="h-9 px-2.5 rounded border border-[#dadce0] text-[13px] text-[#202124] tabular-nums focus:outline-none focus:border-[#1a73e8]"
                      />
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
                  type="button"
                  onClick={() => flashStatus('All changes saved to Homepage & Report.')}
                  className="px-5 py-2 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
