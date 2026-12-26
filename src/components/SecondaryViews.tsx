import React, { useState } from 'react';
import {
  CheckCircleIcon,
  ContentCopyIcon,
  OpenInNewIcon,
} from './Icons';
import { RocketEmptyStateIllustration } from './Illustrations';
import { AdMobApp, AdMobRoute } from '../types';
import { usePublisher } from '../PublisherPreferences';
import {
  ADSENSE_CUSTOMER_ID,
  PUBLISHER_ID,
} from '../utils/publisherData';

interface SecondaryViewProps {
  primaryApp: AdMobApp;
  route: Exclude<
    AdMobRoute,
    'home' | 'apps' | 'apps-create' | 'ad-units' | 'reports' | 'payments' | 'publisher-data'
  >;
  onNavigate: (route: AdMobRoute) => void;
}

export const SecondaryViews: React.FC<SecondaryViewProps> = ({ route, primaryApp, onNavigate }) => {
  const { preferences, updatePreferences, money, storageError } = usePublisher();
  const [blockedCategories, setBlockedCategories] = useState<Record<string, boolean>>({
    'Gambling & Betting': true,
    'Alcohol': false,
    'Dating': false,
    'Politics': false,
    'Social Casino Games': false,
    'Weight Loss': false,
  });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  if (route === 'mediation') {
    return (
      <PageShell title="Mediation">
        <div className="admob-card p-6 sm:p-8 flex flex-col items-center text-center">
          <RocketEmptyStateIllustration className="w-[144px] h-[104px]" />
          <h2 className="mt-4 font-google-sans text-[19px] text-[#202124]">
            Maximize revenue with AdMob Mediation
          </h2>
          <p className="mt-2 max-w-[520px] text-[14px] text-[#5f6368] leading-relaxed">
            Serve ads to Football live scores from multiple sources, including the AdMob Network, third-party ad networks, and bidding ad sources, all in one place.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('apps')}
              className="px-5 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium cursor-pointer"
            >
              View apps &amp; ad units
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-4 py-2.5 rounded-[4px] text-[#1a73e8] hover:bg-[#f1f6fe] text-[14px] font-medium cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  if (route === 'campaigns') {
    return (
      <PageShell title="Campaigns">
        <div className="admob-card p-6 sm:p-8 flex flex-col items-center text-center">
          <RocketEmptyStateIllustration className="w-[144px] h-[104px]" />
          <h2 className="mt-4 font-google-sans text-[19px] text-[#202124]">
            No campaigns running
          </h2>
          <p className="mt-2 max-w-[520px] text-[14px] text-[#5f6368] leading-relaxed">
            Promote your own apps for free with house ad campaigns, or manage direct-sold deals across your Banner ad unit.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="mt-5 px-5 py-2.5 rounded-[4px] bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[14px] font-medium cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </PageShell>
    );
  }

  if (route === 'policy') {
    const activeUnits = primaryApp.adUnits.filter(unit => unit.status === 'Active');
    return (
      <PageShell title="Policy center">
        <div className="space-y-4">
          <div className="admob-card p-5 sm:p-6 flex items-start gap-4">
            <CheckCircleIcon className="w-7 h-7 text-[#188038] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-google-sans text-[18px] text-[#202124]">
                No issues found
              </h2>
              <p className="mt-1 text-[14px] text-[#5f6368]">
                Your account and app (Football live scores) are approved and in good standing with no policy violations or ad serving restrictions.
              </p>
            </div>
          </div>

          <div className="admob-card p-5 sm:p-6">
            <h3 className="font-google-sans text-[16px] font-medium text-[#202124]">
              Account readiness checklist
            </h3>
            <div className="mt-4 divide-y divide-[#e8eaed] text-[14px]">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[#202124] font-medium">Payment information</p>
                  <p className="text-[13px] text-[#5f6368] wrap-anywhere">
                    Wire transfer payment method verified for {preferences.email}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#e6f4ea] text-[#137333] shrink-0">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[#202124] font-medium">
                    App approval — Football live scores
                  </p>
                  <p className="text-[13px] text-[#5f6368]">
                    Linked to Google Play · {activeUnits.length === 1
                      ? `1 active ${activeUnits[0].format} ad unit`
                      : `${activeUnits.length} active ad units`}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#e6f4ea] text-[#137333] shrink-0">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  Ready
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[#202124] font-medium">app-ads.txt verification</p>
                  <p className="text-[13px] text-[#5f6368]">
                    Authorized seller file crawled and verified
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#e6f4ea] text-[#137333] shrink-0">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  if (route === 'blocking') {
    return (
      <PageShell title="Blocking controls">
        <div className="admob-card overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-[#e8eaed]">
            <h2 className="font-google-sans text-[18px] text-[#202124]">
              Sensitive categories
            </h2>
            <p className="text-[13px] text-[#5f6368] mt-0.5">
              Choose which sensitive ad categories are allowed or blocked across all of your apps.
            </p>
          </div>
          <div className="divide-y divide-[#e8eaed]">
            {Object.entries(blockedCategories).map(([category, isBlocked]) => (
              <div
                key={category}
                className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-[14px] text-[#202124]">{category}</p>
                  <p className="text-[12px] text-[#5f6368]">
                    {isBlocked ? 'Blocked' : 'Allowed'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!isBlocked}
                  onClick={() =>
                    setBlockedCategories((prev) => ({
                      ...prev,
                      [category]: !prev[category],
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    !isBlocked ? 'bg-[#1a73e8]' : 'bg-[#bdc1c6]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      !isBlocked ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </PageShell>
    );
  }

  if (route === 'privacy') {
    const cards = [
      {
        title: 'European regulations',
        desc: 'Manage GDPR consent messages for users in the EEA, the UK, and Switzerland using Google User Messaging Platform (UMP).',
        status: 'Active',
      },
      {
        title: 'US state regulations',
        desc: 'Provide opt-out options for users in applicable US states under CPRA and state privacy frameworks.',
        status: 'Active',
      },
      {
        title: 'IDFA (App Tracking Transparency)',
        desc: 'Configure an explainer message shown right before Apple’s iOS App Tracking Transparency alert.',
        status: 'Not configured',
      },
    ];

    return (
      <PageShell title="Privacy & messaging">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div key={card.title} className="admob-card p-5 flex flex-col justify-between">
              <div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    card.status === 'Active'
                      ? 'bg-[#e6f4ea] text-[#137333]'
                      : 'bg-[#f1f3f4] text-[#5f6368]'
                  }`}
                >
                  {card.status}
                </span>
                <h2 className="mt-3 font-google-sans text-[17px] text-[#202124]">
                  {card.title}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#5f6368]">
                  {card.desc}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#e8eaed]">
                <button
                  type="button"
                  onClick={() => onNavigate('apps')}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1a73e8] hover:underline cursor-pointer"
                >
                  <span>Manage</span>
                  <OpenInNewIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </PageShell>
    );
  }

  if (route === 'labs') {
    const experiments = [
      {
        key: 'compareReports',
        title: 'Compare periods on report charts',
        description: 'Show the previous period as a faded line behind the current period.',
      },
      {
        key: 'compactTables',
        title: 'Compact report tables',
        description: 'Reduce the space between rows to see more of your report at once.',
      },
    ] as const;

    return (
      <PageShell title="Labs">
        <section className="admob-card divide-y divide-[#e8eaed] overflow-hidden">
          <div className="px-5 py-4 sm:px-6">
            <h2 className="font-google-sans text-[18px]">Reporting experiments</h2>
            <p className="mt-1 text-[13px] text-[#5f6368]">
              {storageError ? 'Browser storage is unavailable. Changes will last for this session only.' : 'Try experimental features in this browser. You can turn them off at any time.'}
            </p>
          </div>
          {experiments.map(({ key, title, description }) => (
            <div key={key} className="flex items-center justify-between gap-5 px-5 py-5 sm:px-6">
              <div>
                <h3 id={`${key}-title`} className="text-[14px] font-medium">{title}</h3>
                <p id={`${key}-description`} className="mt-1 text-[13px] text-[#5f6368]">{description}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences[key]}
                aria-labelledby={`${key}-title`}
                aria-describedby={`${key}-description`}
                onClick={() => updatePreferences({ [key]: !preferences[key] })}
                className="flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-[#bdc1c6] transition-colors aria-checked:bg-[#1a73e8] focus-visible:outline-[#1a73e8]"
              >
                <span className={`size-4 rounded-full bg-white shadow transition-transform ${preferences[key] ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
          <div className="px-3 py-3 sm:px-4">
            <button type="button" onClick={() => onNavigate('reports')}
              className="cursor-pointer rounded px-2 py-1.5 text-[14px] font-medium text-[#1a73e8] transition-colors hover:bg-[#f1f6fe]">
              View report
            </button>
          </div>
        </section>
      </PageShell>
    );
  }

  // Settings View
  const accountRows = [
    { key: 'name', label: 'Account name', value: preferences.displayName, copyable: false },
    { key: 'email', label: 'Account email', value: preferences.email, copyable: true },
    { key: 'status', label: 'Account status', value: 'Approved', copyable: false, badge: true },
    { key: 'pubId', label: 'Publisher ID', value: PUBLISHER_ID, copyable: true },
    { key: 'customerId', label: 'AdSense customer ID', value: ADSENSE_CUSTOMER_ID, copyable: true },
    { key: 'timezone', label: 'Reporting time zone', value: '(UTC-08:00) Los Angeles', copyable: false },
    { key: 'currency', label: 'Reporting currency', value: `${money.name} (${money.symbol})`, copyable: false },
    { key: 'sellerStatus', label: 'Seller information visibility', value: 'Transparent', copyable: false },
  ];

  return (
    <PageShell title="Settings">
      <div className="admob-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#e8eaed]">
          <h2 className="font-google-sans text-[18px] text-[#202124]">
            Account Information
          </h2>
          <p className="text-[13px] text-[#5f6368] mt-0.5">
            Key identifiers and regional settings for your Google AdMob publisher account.
          </p>
        </div>

        <div className="divide-y divide-[#e8eaed]">
          {accountRows.map((row) => (
            <div
              key={row.key}
              className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[14px]"
            >
              <span className="text-[#5f6368]">{row.label}</span>
              <div className="flex min-w-0 items-center gap-2 wrap-anywhere">
                {row.badge ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e6f4ea] text-[#137333] text-[12px] font-medium">
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    {row.value}
                  </span>
                ) : (
                  <span className="font-medium text-[#202124]">{row.value}</span>
                )}
                {row.copyable && (
                  <button
                    type="button"
                    onClick={() => handleCopy(row.key, row.value)}
                    className="text-[#5f6368] hover:text-[#1a73e8] cursor-pointer"
                    title={`Copy ${row.label}`}
                  >
                    <ContentCopyIcon className="w-4 h-4" />
                  </button>
                )}
                {copiedKey === row.key && (
                  <span className="text-[12px] text-[#188038]">Copied</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
};

const PageShell: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="min-h-[calc(100vh-64px)] bg-[#f8f9fa]">
    <div className="sticky top-[60px] sm:top-[64px] z-30 bg-[#f8f9fa] px-5 sm:px-6 lg:px-8 pt-5 pb-4">
      <div className="max-w-[1120px] mx-auto">
        <h1 className="font-google-sans text-[23px] sm:text-[24px] font-normal text-[#202124]">
          {title}
        </h1>
      </div>
    </div>
    <div className="px-2 sm:px-6 lg:px-8 pb-12">
      <div className="max-w-[1120px] mx-auto">{children}</div>
    </div>
  </div>
);
