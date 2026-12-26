import React from 'react';
import {
  AdMobLogoMark,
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
  apps: AdMobApp[];
}

interface NavItemConfig {
  route: AdMobRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  dividerAfter?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  desktopExpanded,
  apps,
}) => {
  const navItems: NavItemConfig[] = [
    { route: 'home', label: 'Home', icon: HomeNavIcon },
    { route: 'apps', label: 'Apps', icon: AppsNavIcon },
    { route: 'ad-units', label: 'Ad units', icon: AdUnitsNavIcon },
    { route: 'reports', label: 'Reports', icon: ReportsNavIcon },
    { route: 'mediation', label: 'Mediation', icon: MediationNavIcon },
    { route: 'campaigns', label: 'Campaigns', icon: CampaignsNavIcon, dividerAfter: true },
    { route: 'policy', label: 'Policy center', icon: PolicyNavIcon },
    { route: 'blocking', label: 'Blocking controls', icon: BlockingNavIcon },
    { route: 'privacy', label: 'Privacy & messaging', icon: PrivacyNavIcon, dividerAfter: true },
    { route: 'payments', label: 'Payments', icon: PaymentsNavIcon },
    { route: 'settings', label: 'Settings', icon: SettingsNavIcon },
    { route: 'labs', label: 'Labs', icon: LabsNavIcon, dividerAfter: true },
    { route: 'publisher-data', label: 'Publisher data', icon: TuneNavIcon },
  ];

  const handleSelect = (route: AdMobRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const renderNavList = (expanded: boolean) => (
    <nav className="py-2 pr-2" aria-label="Primary navigation">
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
              className={`w-full flex items-center gap-4 h-[44px] pl-5 pr-4 rounded-r-full text-[14px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#e8f0fe] text-[#1a73e8]'
                  : 'text-[#3c4043] hover:bg-[#f1f3f4]'
              }`}
            >
              <span className="relative shrink-0">
                <Icon
                  className={`w-[20px] h-[20px] ${
                    isActive ? 'text-[#1a73e8]' : 'text-[#5f6368]'
                  }`}
                />
              </span>

              {expanded && (
                <span className="flex-1 text-left truncate">
                  {item.label}
                </span>
              )}
            </button>

            {/* Quick Apps sub-items when expanded & on Apps */}
            {expanded &&
              item.route === 'apps' &&
              (activeRoute === 'apps' || activeRoute === 'apps-create') && (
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
                      onClick={() => handleSelect('apps')}
                      className="w-full text-left px-3 py-1.5 rounded-md text-[13px] text-[#5f6368] hover:bg-[#f1f3f4] truncate cursor-pointer"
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
  );

  return (
    <>
      {/* Desktop collapsible sidebar (lg+) */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-[#dadce0] transition-[width] duration-200 admob-sidebar-scroll overflow-y-auto sticky top-[64px] h-[calc(100vh-64px)] ${
          desktopExpanded ? 'w-[252px]' : 'w-[68px]'
        }`}
      >
        {renderNavList(desktopExpanded)}
      </aside>

      {/* Mobile / Tablet slide-over navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Scrim */}
          <div
            className="fixed inset-0 bg-black/40 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col overflow-hidden">
            <div className="h-[60px] px-4 border-b border-[#dadce0] flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handleSelect('home')}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <AdMobLogoMark className="w-[30px] h-[30px]" />
                <span className="font-google-sans text-[20px] text-[#5f6368]">AdMob</span>
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#f1f3f4] cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto admob-sidebar-scroll">
              {renderNavList(true)}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
