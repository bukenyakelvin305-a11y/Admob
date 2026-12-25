import { useState, useEffect, useCallback } from 'react';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { AppsView } from './components/AppsView';
import { ReportsView } from './components/ReportsView';
import { PaymentsView } from './components/PaymentsView';
import { PublisherDataView } from './components/PublisherDataView';
import { SecondaryViews } from './components/SecondaryViews';
import { FeedbackModal, LearnMoreModal, LegalModal } from './components/Modals';
import {
  AdMobApp,
  AdMobNotification,
  AdMobRoute,
  DateRangePreset,
  PaymentProfile,
  PublisherDataState,
} from './types';
import {
  ACCOUNT_EMAIL,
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
  reports: '#/v2/reports',
  mediation: '#/v2/mediation',
  campaigns: '#/v2/campaigns',
  policy: '#/v2/policy-center',
  blocking: '#/v2/blocking-controls',
  privacy: '#/v2/privacy-and-messaging',
  payments: '#/v2/payments',
  settings: '#/v2/settings',
  'publisher-data': '#/v2/publisher-data',
};

const HASH_TO_ROUTE: Record<string, AdMobRoute> = Object.entries(ROUTE_TO_HASH).reduce(
  (acc, [route, hash]) => {
    acc[hash] = route as AdMobRoute;
    return acc;
  },
  {} as Record<string, AdMobRoute>
);

function getRouteFromHash(): AdMobRoute {
  const hash = window.location.hash;
  if (hash && HASH_TO_ROUTE[hash]) {
    return HASH_TO_ROUTE[hash];
  }
  return 'home';
}

const INITIAL_NOTIFICATIONS: AdMobNotification[] = [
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
    description: `Wire transfer to bank account •••• 4821 is set as your primary payment method for ${ACCOUNT_EMAIL}.`,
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
  const [activeRoute, setActiveRoute] = useState<AdMobRoute>(() => getRouteFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useState(true);
  const [dateRange, setDateRange] = useState<DateRangePreset>(
    'Last 7 days vs previous 7 days'
  );
  const [notifications, setNotifications] =
    useState<AdMobNotification[]>(INITIAL_NOTIFICATIONS);
  const [paymentProfile, setPaymentProfile] = useState<PaymentProfile>(
    INITIAL_PAYMENT_PROFILE
  );
  const [apps, setApps] = useState<AdMobApp[]>(INITIAL_APPS);
  const [publisherData, setPublisherData] = useState<PublisherDataState>(() =>
    loadPublisherData()
  );
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  // Initialize hash to #/v2/home on first load & listen for browser back/forward
  useEffect(() => {
    if (!window.location.hash || !HASH_TO_ROUTE[window.location.hash]) {
      window.history.replaceState(null, '', '#/v2/home');
    }
    const handleHashChange = () => {
      setActiveRoute(getRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleUpdatePublisherData = useCallback((next: PublisherDataState) => {
    setPublisherData(next);
    savePublisherData(next);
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
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setDesktopSidebarExpanded((prev) => !prev);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleMarkRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const handleAddApp = (newApp: AdMobApp) => {
    setApps((prev) => [...prev, newApp]);
  };

  const handleSavePaymentProfile = (profile: PaymentProfile) => {
    setPaymentProfile(profile);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-[#202124]">
      <TopBar
        onToggleSidebar={handleToggleSidebar}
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
              onOpenLegal={(type) => setLegalModal(type)}
            />
          )}

          {(activeRoute === 'apps' || activeRoute === 'apps-create') && (
            <AppsView
              mode={activeRoute === 'apps-create' ? 'create' : 'list'}
              apps={apps}
              onAddApp={handleAddApp}
              onNavigate={handleNavigate}
            />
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
            activeRoute !== 'reports' &&
            activeRoute !== 'payments' &&
            activeRoute !== 'publisher-data' && (
              <SecondaryViews route={activeRoute} onNavigate={handleNavigate} />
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
