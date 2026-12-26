import React, { useLayoutEffect, useRef } from 'react';
import {
  AdMobWordmark,
  HomeNavIcon,
  AppsNavIcon,
  AdUnitsNavIcon,
  ReportsNavIcon,
  MediationNavIcon,
  CampaignsNavIcon,
  PolicyNavIcon,
  BlockingNavIcon,
  PrivacyNavIcon,
  PaymentsNavIcon,
  SettingsNavIcon,
  LabsNavIcon,
  TuneNavIcon,
  CloseIcon,
  AddIcon,
} from './Icons';
import { AdMobApp, AdMobRoute } from '../types';

interface SidebarProps {
  activeRoute: AdMobRoute;
  onNavigate: (route: AdMobRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  desktopExpanded: boolean;
  currentApp: AdMobApp;
  onOpenApp: (id: string) => void;
  apps: AdMobApp[];
}

interface NavItem {
  route: AdMobRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  dividerAfter?: boolean;
}

const navItems: NavItem[] = [
  { route: 'home', label: 'Home', icon: HomeNavIcon },
  { route: 'apps', label: 'Apps', icon: AppsNavIcon },
  { route: 'ad-units', label: 'Ad units', icon: AdUnitsNavIcon },
  { route: 'mediation', label: 'Mediation', icon: MediationNavIcon },
  { route: 'campaigns', label: 'Campaigns', icon: CampaignsNavIcon },
  { route: 'reports', label: 'Reports', icon: ReportsNavIcon, dividerAfter: true },
  { route: 'policy', label: 'Policy center', icon: PolicyNavIcon },
  { route: 'blocking', label: 'Blocking controls', icon: BlockingNavIcon },
  { route: 'privacy', label: 'Privacy & messaging', icon: PrivacyNavIcon, dividerAfter: true },
  { route: 'payments', label: 'Payments', icon: PaymentsNavIcon },
  { route: 'settings', label: 'Settings', icon: SettingsNavIcon },
  { route: 'labs', label: 'Labs', icon: LabsNavIcon, dividerAfter: true },
  { route: 'publisher-data', label: 'Publisher data', icon: TuneNavIcon },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  desktopExpanded,
  currentApp,
  onOpenApp,
  apps,
}) => {
  const drawer = useRef<HTMLDialogElement>(null);
  const expanded = mobileOpen || desktopExpanded;
  const initials = currentApp.name.trim().split(/\s+/).slice(0, 2)
    .map(word => Array.from(word)[0]).join('').toUpperCase();

  useLayoutEffect(() => {
    const dialog = drawer.current;
    if (!mobileOpen || !dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  const handleSelect = (route: AdMobRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const openApp = (id: string) => {
    onOpenApp(id);
    onCloseMobile();
  };

  const navigation = (
    <div id="main-navigation" className="admob-sidebar-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
      <button
        type="button"
        onClick={() => openApp(currentApp.id)}
        title={currentApp.name}
        aria-label={`Current app: ${currentApp.name}, ${currentApp.platform}`}
        className={`flex w-full cursor-pointer flex-col justify-center gap-[5px] border-b border-[#e3e5e8] px-4 pt-px text-left transition-colors hover:bg-[#f8f9fa] focus-visible:-outline-offset-2 ${expanded ? 'h-20' : 'h-[60px]'}`}
      >
        {expanded && (
          <span className="text-[11px] font-medium leading-[14px] tracking-[0.55px] text-[#3c4043] uppercase">Current app</span>
        )}
        <span className="flex w-full items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[4px] border border-[#1967d2] bg-[#1a73e8] pt-px text-[11px] font-[540] text-white">
            {initials}
          </span>
          {expanded && (
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-[550] leading-[18px] text-[#202124]">{currentApp.name}</span>
              <span className="block pt-px text-[11px] leading-4 text-[#3c4043]">{currentApp.platform}</span>
            </span>
          )}
        </span>
      </button>
      <nav className="pt-[7.5px] pr-2.5 pb-2" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeRoute === item.route ||
            (item.route === 'apps' && activeRoute === 'apps-create');

          return (
            <React.Fragment key={item.route}>
              <button
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                title={!expanded ? item.label : undefined}
                className={`flex h-10 w-full cursor-pointer items-center gap-3.5 rounded-r-full pl-5 pr-4 text-[13.5px] font-medium transition-colors focus-visible:-outline-offset-2 ${
                  isActive
                    ? 'bg-[#e6effe] text-[#174ea6]'
                    : 'text-[#202124] hover:bg-[#f1f3f4]'
                }`}
              >
                <Icon className={`size-[18px] shrink-0 ${isActive ? '' : 'text-[#3c4043]'}`} />

                {expanded && (
                  <span className="flex-1 truncate pb-px text-left">
                    {item.label}
                  </span>
                )}
              </button>

              {expanded && item.route === 'apps' && isActive && (
                <div className="pl-12 pr-2 py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleSelect('apps-create')}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] transition-colors cursor-pointer ${
                      activeRoute === 'apps-create'
                        ? 'text-[#1a73e8] font-medium bg-[#f1f6fe]'
                        : 'text-[#5f6368] hover:bg-[#f1f3f4]'
                    }`}
                  >
                    <AddIcon className="w-4 h-4" />
                    <span>Add app</span>
                  </button>
                  {apps.slice(0, 4).map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => openApp(app.id)}
                      className={`w-full cursor-pointer truncate rounded-md px-3 py-1.5 text-left text-[13px] hover:bg-[#f1f3f4] ${
                        app.id === currentApp.id ? 'text-[#174ea6]' : 'text-[#5f6368]'
                      }`}
                    >
                      {app.name}
                    </button>
                  ))}
                </div>
              )}

              {item.dividerAfter && (
                <div className="my-2 ml-4 mr-2 border-t border-[#e8eaed]" />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );

  // The pinned rail sits directly beneath the app bar's wordmark. A mobile
  // drawer covers that bar, so it carries its own copy and close control.
  if (!mobileOpen) {
    return (
      <aside
        aria-labelledby="app-brand"
        className={`sticky top-16 hidden h-[calc(100dvh-64px)] shrink-0 flex-col border-r border-[#dadce0] bg-white transition-[width] duration-200 motion-reduce:transition-none lg:flex ${
          desktopExpanded ? 'w-[252px]' : 'w-[68px]'
        }`}
      >
        {navigation}
      </aside>
    );
  }

  return (
    <dialog
      ref={drawer}
      aria-label="Google AdMob navigation"
      className="admob-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[270px] max-w-[90vw] overflow-hidden bg-white text-[#202124] shadow-2xl backdrop:bg-black/40"
      onCancel={onCloseMobile}
      onClick={event => { if (event.target === event.currentTarget) onCloseMobile(); }}
    >
      <aside className="flex h-full flex-col">
        <div className="flex h-[59px] shrink-0 items-center justify-between border-b border-[#dadce0] bg-linear-to-b from-[#d9d9d9] to-white pl-[21.333px] pr-2 pt-[3px] sm:h-16 sm:pt-0">
          <AdMobWordmark inDrawer onClick={() => handleSelect('home')} />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#3c4043] hover:bg-black/5"
          >
            <CloseIcon />
          </button>
        </div>
        {navigation}
      </aside>
    </dialog>
  );
};
