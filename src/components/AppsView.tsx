import React, { useState } from 'react';
import {
  AddIcon,
  AndroidIcon,
  AppleIcon,
  CheckCircleIcon,
  ContentCopyIcon,
  FootballAppIcon,
} from './Icons';
import { RocketEmptyStateIllustration } from './Illustrations';
import { AdMobApp, AdMobRoute } from '../types';

interface AppsViewProps {
  mode: 'list' | 'create';
  apps: AdMobApp[];
  onAddApp: (app: AdMobApp) => void;
  onNavigate: (route: AdMobRoute) => void;
}

export const AppsView: React.FC<AppsViewProps> = ({
  mode,
  apps,
  onAddApp,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>(
    apps[0]?.id || 'app-football-live-scores'
  );

  // Add app wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [platform, setPlatform] = useState<'Android' | 'iOS'>('Android');
  const [storeListed, setStoreListed] = useState<boolean>(false);
  const [appName, setAppName] = useState('');
  const [enableUserMetrics, setEnableUserMetrics] = useState(true);
  const [createdApp, setCreatedApp] = useState<AdMobApp | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return;
    const randomSuffix = Math.floor(1000000000 + Math.random() * 8999999999);
    const newApp: AdMobApp = {
      id: `app-${Date.now()}`,
      appId: `ca-app-pub-8241957364028195~${randomSuffix}`,
      name: appName.trim(),
      platform,
      storeName: storeListed
        ? platform === 'Android'
          ? 'Google Play'
          : 'App Store'
        : undefined,
      storeListed,
      approvalStatus: 'Getting ready',
      adUnits: [],
      adUnitsCount: 0,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    onAddApp(newApp);
    setCreatedApp(newApp);
    setStep(3);
  };

  if (mode === 'create') {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
        <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa] px-5 sm:px-6 lg:px-8 pt-5 pb-4 border-b border-transparent">
          <div className="max-w-[820px] mx-auto flex items-center justify-between">
            <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
              Add app
            </h1>
            <button
              type="button"
              onClick={() => onNavigate('apps')}
              className="text-[14px] font-medium text-[#5f6368] hover:text-[#202124] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="px-2 sm:px-6 lg:px-8 pb-12">
          <div className="max-w-[820px] mx-auto admob-card p-5 sm:p-7">
            {/* Step indicator */}
            <div className="flex items-center gap-3 pb-6 mb-6 border-b border-[#e8eaed] text-[13px]">
              <span
                className={`inline-flex items-center gap-2 font-medium ${
                  step >= 1 ? 'text-[#1a73e8]' : 'text-[#5f6368]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] ${
                    step >= 1 ? 'bg-[#1a73e8] text-white' : 'bg-[#dadce0] text-[#5f6368]'
                  }`}
                >
                  1
                </span>
                Platform & store
              </span>
              <span className="h-[1px] flex-1 bg-[#dadce0]" />
              <span
                className={`inline-flex items-center gap-2 font-medium ${
                  step >= 2 ? 'text-[#1a73e8]' : 'text-[#5f6368]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] ${
                    step >= 2 ? 'bg-[#1a73e8] text-white' : 'bg-[#dadce0] text-[#5f6368]'
                  }`}
                >
                  2
                </span>
                App details
              </span>
              <span className="h-[1px] flex-1 bg-[#dadce0]" />
              <span
                className={`inline-flex items-center gap-2 font-medium ${
                  step === 3 ? 'text-[#188038]' : 'text-[#5f6368]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] ${
                    step === 3 ? 'bg-[#188038] text-white' : 'bg-[#dadce0] text-[#5f6368]'
                  }`}
                >
                  3
                </span>
                Done
              </span>
            </div>

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-google-sans text-[18px] text-[#202124]">
                    Set up a new app
                  </h2>
                  <p className="mt-1 text-[14px] text-[#5f6368]">
                    Select your app&apos;s platform and let us know whether it&apos;s already published on a supported store.
                  </p>
                </div>

                <div>
                  <p className="text-[14px] font-medium text-[#202124] mb-3">Platform</p>
                  <div className="flex flex-wrap gap-3">
                    {(['Android', 'iOS'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPlatform(p)}
                        className={`flex items-center gap-2.5 px-5 py-3 rounded-md border text-[14px] font-medium transition-colors cursor-pointer ${
                          platform === p
                            ? 'border-[#1a73e8] bg-[#e8f0fe] text-[#1a73e8]'
                            : 'border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f8f9fa]'
                        }`}
                      >
                        {p === 'Android' ? (
                          <AndroidIcon className="w-5 h-5" />
                        ) : (
                          <AppleIcon className="w-5 h-5" />
                        )}
                        <span>{p}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[14px] font-medium text-[#202124] mb-3">
                    Is the app listed on a supported app store?
                  </p>
                  <div className="space-y-2.5">
                    <label className="flex items-start gap-3 p-3 rounded-md border border-[#dadce0] hover:bg-[#f8f9fa] cursor-pointer">
                      <input
                        type="radio"
                        name="storeListed"
                        checked={storeListed}
                        onChange={() => setStoreListed(true)}
                        className="mt-1 accent-[#1a73e8]"
                      />
                      <div>
                        <p className="text-[14px] text-[#202124] font-medium">
                          Yes, it&apos;s listed on a supported app store
                        </p>
                        <p className="text-[13px] text-[#5f6368]">
                          Google Play, Apple App Store, Amazon Appstore, OPPO, Samsung, VIVO, or Xiaomi.
                        </p>
                      </div>
                    </label>
                    <label className="flex items-start gap-3 p-3 rounded-md border border-[#dadce0] hover:bg-[#f8f9fa] cursor-pointer">
                      <input
                        type="radio"
                        name="storeListed"
                        checked={!storeListed}
                        onChange={() => setStoreListed(false)}
                        className="mt-1 accent-[#1a73e8]"
                      />
                      <div>
                        <p className="text-[14px] text-[#202124] font-medium">No</p>
                        <p className="text-[13px] text-[#5f6368]">
                          You can link your app to a store later once it is published.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-4 py-2.5 rounded-[4px] text-[#1a73e8] hover:bg-[#f1f6fe] text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <form onSubmit={handleCreateSubmit} className="space-y-6">
                <div>
                  <h2 className="font-google-sans text-[18px] text-[#202124]">
                    Tell us about your {platform} app
                  </h2>
                  <p className="mt-1 text-[14px] text-[#5f6368]">
                    Enter a display name to identify this app in your AdMob account.
                  </p>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#3c4043] mb-1.5">
                    App name
                  </label>
                  <input
                    type="text"
                    required
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder={
                      platform === 'Android'
                        ? 'e.g., Football live scores'
                        : 'e.g., Football live scores iOS'
                    }
                    className="w-full max-w-[420px] h-11 px-3.5 rounded-[4px] border border-[#80868b] text-[14px] text-[#202124] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                  />
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableUserMetrics}
                    onChange={(e) => setEnableUserMetrics(e.target.checked)}
                    className="mt-1 accent-[#1a73e8]"
                  />
                  <div>
                    <p className="text-[14px] font-medium text-[#202124]">
                      Enable user metrics for this app
                    </p>
                    <p className="text-[13px] text-[#5f6368]">
                      Measure daily active users, session duration, and ARPU alongside your ad revenue.
                    </p>
                  </div>
                </label>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Add app
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-[4px] text-[#5f6368] hover:bg-[#f1f3f4] text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}

            {step === 3 && createdApp && (
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircleIcon className="w-6 h-6 text-[#188038] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-google-sans text-[19px] text-[#202124]">
                      You&apos;ve added {createdApp.name} to AdMob
                    </h2>
                    <p className="mt-1 text-[14px] text-[#5f6368]">
                      Your new App ID has been generated. You can now view it under Apps and on your Home dashboard.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[#f8f9fa] border border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] text-[#5f6368]">AdMob App ID</p>
                    <p className="font-mono text-[14px] text-[#202124] mt-0.5">
                      {createdApp.appId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(createdApp.appId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#dadce0] bg-white hover:bg-[#f1f3f4] text-[13px] font-medium text-[#3c4043] cursor-pointer"
                  >
                    <ContentCopyIcon className="w-4 h-4" />
                    <span>{copiedId === createdApp.appId ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-6 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    Done (Go to Home)
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('apps')}
                    className="px-4 py-2.5 rounded-[4px] text-[#1a73e8] hover:bg-[#f1f6fe] text-[14px] font-medium transition-colors cursor-pointer"
                  >
                    View all apps
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Apps List View
  const filteredApps = apps.filter(
    (app) =>
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.appId.toLowerCase().includes(search.toLowerCase())
  );

  const activeApp =
    apps.find((a) => a.id === selectedAppId) || apps[0] || null;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
      <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
        <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
            Apps
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('apps-create')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium shadow-xs transition-colors cursor-pointer"
          >
            <AddIcon className="w-4 h-4" />
            <span>Add app</span>
          </button>
        </div>
      </div>

      <div className="px-2 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-[1120px] mx-auto space-y-4">
          <section className="admob-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search apps by name or App ID"
                className="w-full sm:w-[320px] h-9 px-3 rounded-[4px] border border-[#dadce0] text-[13px] text-[#202124] placeholder-[#5f6368] focus:outline-none focus:border-[#1a73e8]"
              />
              <span className="text-[13px] text-[#5f6368]">
                {filteredApps.length} {filteredApps.length === 1 ? 'app' : 'apps'}
              </span>
            </div>

            <div className="admob-table-scroll">
              <div className="min-w-[740px]">
                <div className="grid grid-cols-[2.2fr_1fr_2.2fr_1.1fr_0.9fr] px-4 sm:px-6 py-3 border-b border-[#dadce0] text-[13px] font-medium text-[#3c4043]">
                  <div>App</div>
                  <div>Platform</div>
                  <div>App ID</div>
                  <div>Approval status</div>
                  <div>Ad units</div>
                </div>

                {filteredApps.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center px-4">
                    <RocketEmptyStateIllustration className="w-[144px] h-[104px]" />
                    <p className="mt-3 font-google-sans text-[16px] text-[#202124]">
                      No apps found
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#e8eaed]">
                    {filteredApps.map((app) => {
                      const isSelected = activeApp?.id === app.id;
                      const isFootball = app.id === 'app-football-live-scores';
                      return (
                        <div
                          key={app.id}
                          onClick={() => setSelectedAppId(app.id)}
                          className={`grid grid-cols-[2.2fr_1fr_2.2fr_1.1fr_0.9fr] items-center px-4 sm:px-6 py-3.5 text-[13px] text-[#202124] cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#f8fbff]' : 'hover:bg-[#f8f9fa]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 pr-3">
                            {isFootball ? (
                              <FootballAppIcon className="w-7 h-7 shrink-0" />
                            ) : (
                              <span className="w-7 h-7 rounded bg-[#f1f3f4] flex items-center justify-center shrink-0">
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
                              <p className="text-[11px] text-[#5f6368] truncate">
                                {app.storeName || 'Unlisted'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 text-[#5f6368]">
                            {app.platform === 'Android' ? (
                              <AndroidIcon className="w-4 h-4 text-[#34a853]" />
                            ) : (
                              <AppleIcon className="w-4 h-4 text-[#3c4043]" />
                            )}
                            <span>{app.platform}</span>
                          </div>
                          <div
                            className="flex items-center gap-1.5 font-mono text-[12px] text-[#5f6368]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="truncate">{app.appId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(app.appId)}
                              className="text-[#5f6368] hover:text-[#1a73e8] shrink-0 cursor-pointer"
                              title="Copy App ID"
                            >
                              <ContentCopyIcon className="w-3.5 h-3.5" />
                            </button>
                            {copiedId === app.appId && (
                              <span className="text-[11px] text-[#188038] font-sans">
                                Copied
                              </span>
                            )}
                          </div>
                          <div>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium ${
                                app.approvalStatus === 'Ready'
                                  ? 'bg-[#e6f4ea] text-[#137333]'
                                  : 'bg-[#fef7e0] text-[#b06000]'
                              }`}
                            >
                              {app.approvalStatus === 'Ready' && (
                                <CheckCircleIcon className="w-3.5 h-3.5" />
                              )}
                              {app.approvalStatus}
                            </span>
                          </div>
                          <div className="text-[#3c4043] font-medium">
                            {app.adUnitsCount}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Ad Units Section for Selected App (shows the Banner ad unit for Football live scores) */}
          {activeApp && (
            <section className="admob-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-[#e8eaed] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-google-sans text-[18px] font-normal text-[#202124]">
                    Ad units — {activeApp.name}
                  </h2>
                  <p className="text-[12px] text-[#5f6368] mt-0.5">
                    {activeApp.packageName || activeApp.appId}
                  </p>
                </div>
                <span className="text-[13px] text-[#5f6368]">
                  {activeApp.adUnits.length}{' '}
                  {activeApp.adUnits.length === 1 ? 'ad unit' : 'ad units'}
                </span>
              </div>

              <div className="admob-table-scroll">
                <div className="min-w-[660px]">
                  <div className="grid grid-cols-[1.6fr_1fr_2.4fr_1fr] px-4 sm:px-6 py-3 border-b border-[#dadce0] text-[13px] font-medium text-[#3c4043]">
                    <div>Ad unit</div>
                    <div>Ad format</div>
                    <div>Ad unit ID</div>
                    <div>Status</div>
                  </div>

                  {activeApp.adUnits.length === 0 ? (
                    <div className="px-6 py-8 text-center text-[13px] text-[#5f6368]">
                      No ad units created for this app yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#e8eaed]">
                      {activeApp.adUnits.map((unit) => (
                        <div
                          key={unit.id}
                          className="grid grid-cols-[1.6fr_1fr_2.4fr_1fr] items-center px-4 sm:px-6 py-3.5 text-[13px] text-[#202124] hover:bg-[#f8f9fa]"
                        >
                          <div className="font-medium text-[#202124]">{unit.name}</div>
                          <div>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-[#e8f0fe] text-[#1967d2] text-[12px] font-medium">
                              {unit.format}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 font-mono text-[12px] text-[#5f6368]">
                            <span className="truncate">{unit.adUnitId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(unit.adUnitId)}
                              className="text-[#5f6368] hover:text-[#1a73e8] shrink-0 cursor-pointer"
                              title="Copy Ad unit ID"
                            >
                              <ContentCopyIcon className="w-3.5 h-3.5" />
                            </button>
                            {copiedId === unit.adUnitId && (
                              <span className="text-[11px] text-[#188038] font-sans">
                                Copied
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#e6f4ea] text-[#137333]">
                              <CheckCircleIcon className="w-3.5 h-3.5" />
                              {unit.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
