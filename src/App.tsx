import { useState, useEffect, useCallback } from 'react';
import { PublisherProvider, usePublisher } from './PublisherPreferences';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { AppsView } from './components/AppsView';
import { AdUnitsView } from './components/AdUnitsView';
import { ReportsView } from './components/ReportsView';
import { PaymentsView } from './components/PaymentsView';
import { PublisherDataView } from './components/PublisherDataView';
import { SecondaryViews } from './components/SecondaryViews';
import { FeedbackModal, LearnMoreModal, LegalModal } from './components/Modals';
import {
  AdMobAdUnit,
  AdMobApp,
  AdMobNotification,
  AdMobRoute,
  DateRangePreset,
  PaymentProfile,
  PublisherDataState,
} from './types';
import {
  INITIAL_APPS,
  INITIAL_PAYMENT_PROFILE,
  PUBLISHER_ID,
  loadPublisherData,
  savePublisherData,
} from './utils/publisherData';

const ROUTE_TO_HASH: Record<AdMobRoute, string> = {
  home: '#/v2/home',
  apps: '#/v2/apps',
  'apps-create': '#/v2/apps/create',
  'ad-units': '#/v2/ad-units',
  reports: '#/v2/reports',
  mediation: '#/v2/mediation',
  campaigns: '#/v2/campaigns',
  policy: '#/v2/policy-center',
  blocking: '#/v2/blocking-controls',
  privacy: '#/v2/privacy-and-messaging',
  payments: '#/v2/payments',
  settings: '#/v2/settings',
  labs: '#/v2/labs',
  'publisher-data': '#/v2/publisher-data',
};

const HASH_TO_ROUTE: Record<string, AdMobRoute> = Object.entries(ROUTE_TO_HASH).reduce(
  (acc, [route, hash]) => {
    acc[hash] = route as AdMobRoute;
    return acc;
  },
  {} as Record<string, AdMobRoute>
);

const APPS_KEY = 'admob_v2_apps_v1';
const desktopQuery = '(min-width: 64rem)';

function loadApps(): AdMobApp[] {
  try {
    const saved = JSON.parse(localStorage.getItem(APPS_KEY) ?? 'null');
    if (Array.isArray(saved) && saved[0]?.id === INITIAL_APPS[0].id &&
        saved[0].adUnits?.[0]?.id === INITIAL_APPS[0].adUnits[0].id &&
        saved.every(app => typeof app?.name === 'string' && Array.isArray(app.adUnits))) {
      return saved;
    }
  } catch {
    // Use the built-in app when storage is blocked or unreadable.
  }
  return INITIAL_APPS;
}

function getRouteFromHash(): AdMobRoute {
  const hash = window.location.hash;
  if (hash && HASH_TO_ROUTE[hash]) {
    return HASH_TO_ROUTE[hash];
  }
  return 'home';
}

const accountNotifications = (email: string): AdMobNotification[] => [
  {
    id: 'notif-1',
    title: 'Your app "Football live scores" is ready to serve ads',
    description:
      'Your Android app passed review and your Banner ad unit is actively serving ads from the AdMob Network.',
    timestamp: '2 days ago',
    unread: true,
    severity: 'success',
    actionLabel: 'View apps',
    targetRoute: 'apps',
  },
  {
    id: 'notif-2',
    title: 'Payment method verified',
    description: `Wire transfer to bank account •••• 4821 is set as your primary payment method for ${email}.`,
    timestamp: '4 days ago',
    unread: true,
    severity: 'success',
    actionLabel: 'View payments',
    targetRoute: 'payments',
  },
  {
    id: 'notif-3',
    title: 'Account approved',
    description: `Your Google AdMob publisher account (${PUBLISHER_ID}) is approved and ready for full ad serving.`,
    timestamp: '1 week ago',
    unread: false,
    severity: 'success',
    actionLabel: 'Policy center',
    targetRoute: 'policy',
  },
  {
    id: 'notif-4',
    title: 'app-ads.txt verified for Football live scores',
    description:
      'Your authorized seller entry was successfully crawled and verified on your developer website.',
    timestamp: '1 week ago',
    unread: false,
    severity: 'info',
    actionLabel: 'View apps',
    targetRoute: 'apps',
  },
];

export function App() {
  return <PublisherProvider><Dashboard /></PublisherProvider>;
}

function Dashboard() {
  const { preferences } = usePublisher();
  const [activeRoute, setActiveRoute] = useState<AdMobRoute>(() => getRouteFromHash());
  const [wideScreen, setWideScreen] = useState(() => window.matchMedia(desktopQuery).matches);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useState(true);
  const [dateRange, setDateRange] = useState<DateRangePreset>(
    'Last 7 days vs previous 7 days'
  );
  const [readIds, setReadIds] = useState<string[]>([]);
  const notifications = accountNotifications(preferences.email).map(item => ({
    ...item, unread: item.unread && !readIds.includes(item.id),
  }));
  const [paymentEdits, setPaymentEdits] = useState<Partial<PaymentProfile>>({});
  const paymentProfile = {
    ...INITIAL_PAYMENT_PROFILE,
    ...paymentEdits,
    fullName: paymentEdits.fullName || preferences.displayName,
    email: preferences.email,
  };
  const [apps, setApps] = useState<AdMobApp[]>(loadApps);
  const [currentAppId, setCurrentAppId] = useState(apps[0].id);
  const currentApp = apps.find(app => app.id === currentAppId) ?? apps[0];
  const [publisherData, setPublisherData] = useState<PublisherDataState>(() =>
    loadPublisherData()
  );
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const handleResize = () => {
      setWideScreen(desktop.matches);
      setMobileMenuOpen(false);
    };
    desktop.addEventListener('change', handleResize);
    return () => desktop.removeEventListener('change', handleResize);
  }, []);

  useEffect(() => {
    if (apps === INITIAL_APPS) return;
    try {
      localStorage.setItem(APPS_KEY, JSON.stringify(apps));
    } catch {
      // The session still works without persistent browser storage.
    }
  }, [apps]);

  // Initialize hash to #/v2/home on first load & listen for browser back/forward
  useEffect(() => {
    if (!window.location.hash || !HASH_TO_ROUTE[window.location.hash]) {
      window.history.replaceState(null, '', '#/v2/home');
    }
    const handleHashChange = () => {
      setMobileMenuOpen(false);
      setActiveRoute(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleUpdatePublisherData = useCallback((next: PublisherDataState) => {
    setPublisherData(next);
    return savePublisherData(next);
  }, []);

  const handleNavigate = useCallback((route: AdMobRoute) => {
    setActiveRoute(route);
    const nextHash = ROUTE_TO_HASH[route];
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleToggleSidebar = () => {
    if (!wideScreen) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setDesktopSidebarExpanded((prev) => !prev);
    }
  };

  const handleMarkAllRead = () => {
    setReadIds(notifications.map(item => item.id));
  };

  const handleMarkRead = (id: string) => {
    setReadIds(ids => ids.includes(id) ? ids : [...ids, id]);
  };

  const handleAddApp = (newApp: AdMobApp) => {
    setApps((prev) => [...prev, newApp]);
    setCurrentAppId(newApp.id);
  };

  const handleOpenApp = (id: string) => {
    setCurrentAppId(id);
    handleNavigate('apps');
  };

  const handleAddUnit = (appId: string, unit: AdMobAdUnit) => {
    setApps(prev => prev.map(app => app.id === appId
      ? { ...app, adUnits: [...app.adUnits, unit] }
      : app
    ));
  };

  const handleSavePaymentProfile = (profile: PaymentProfile) => {
    setPaymentEdits({
      ...profile,
      fullName: profile.fullName === preferences.displayName ? undefined : profile.fullName,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-[#202124]">
      <TopBar
        onToggleSidebar={handleToggleSidebar}
        menuExpanded={wideScreen ? desktopSidebarExpanded : mobileMenuOpen}
        onNavigate={handleNavigate}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onMarkRead={handleMarkRead}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onOpenLearnMore={() => setLearnMoreOpen(true)}
      />

      <div className="flex-1 flex min-w-0">
        <Sidebar
          activeRoute={activeRoute}
          onNavigate={handleNavigate}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          desktopExpanded={desktopSidebarExpanded}
          currentApp={currentApp}
          onOpenApp={handleOpenApp}
          apps={apps}
        />

        <main className="flex-1 min-w-0">
          {activeRoute === 'home' && (
            <HomeView
              dateRange={dateRange}
              onChangeDateRange={setDateRange}
              publisherData={publisherData}
              apps={apps}
              onNavigate={handleNavigate}
              onOpenApp={handleOpenApp}
              onOpenLegal={(type) => setLegalModal(type)}
            />
          )}

          {(activeRoute === 'apps' || activeRoute === 'apps-create') && (
            <AppsView
              mode={activeRoute === 'apps-create' ? 'create' : 'list'}
              apps={apps}
              currentApp={currentApp}
              onSelectApp={setCurrentAppId}
              onAddApp={handleAddApp}
              onNavigate={handleNavigate}
            />
          )}

          {activeRoute === 'ad-units' && (
            <AdUnitsView apps={apps} currentApp={currentApp} onSelectApp={setCurrentAppId} onAddUnit={handleAddUnit} />
          )}

          {activeRoute === 'reports' && (
            <ReportsView
              dateRange={dateRange}
              onChangeDateRange={setDateRange}
              publisherData={publisherData}
              apps={apps}
            />
          )}

          {activeRoute === 'payments' && (
            <PaymentsView
              paymentProfile={paymentProfile}
              publisherData={publisherData}
              onSavePaymentProfile={handleSavePaymentProfile}
              onNavigate={handleNavigate}
            />
          )}

          {activeRoute === 'publisher-data' && (
            <PublisherDataView
              publisherData={publisherData}
              onUpdatePublisherData={handleUpdatePublisherData}
              onNavigate={handleNavigate}
            />
          )}

          {activeRoute !== 'home' &&
            activeRoute !== 'apps' &&
            activeRoute !== 'apps-create' &&
            activeRoute !== 'ad-units' &&
            activeRoute !== 'reports' &&
            activeRoute !== 'payments' &&
            activeRoute !== 'publisher-data' && (
              <SecondaryViews route={activeRoute} primaryApp={apps[0]} onNavigate={handleNavigate} />
            )}
        </main>
      </div>

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      <LearnMoreModal
        open={learnMoreOpen}
        onClose={() => setLearnMoreOpen(false)}
        onGoToPayments={handleNavigate}
      />
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export default App;
