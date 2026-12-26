import React, { useState, useRef, useEffect } from 'react';
import {
  AdMobLogoMark,
  AccountAvatar,
  MenuIcon,
  NotificationsOutlineIcon,
  HelpOutlineIcon,
  FeedbackOutlineIcon,
  OpenInNewIcon,
  ErrorOutlineIcon,
  CheckCircleIcon,
  ContentCopyIcon,
} from './Icons';
import { AdMobNotification, AdMobRoute } from '../types';
import { usePublisher } from '../PublisherPreferences';
import { PUBLISHER_ID } from '../utils/publisherData';

interface TopBarProps {
  onToggleSidebar: () => void;
  onNavigate: (route: AdMobRoute) => void;
  notifications: AdMobNotification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onOpenFeedback: () => void;
  onOpenLearnMore: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleSidebar,
  onNavigate,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onOpenFeedback,
  onOpenLearnMore,
}) => {
  const { preferences } = usePublisher();
  const [openMenu, setOpenMenu] = useState<'notifications' | 'help' | 'account' | null>(null);
  const [helpQuery, setHelpQuery] = useState('');
  const [copiedPubId, setCopiedPubId] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const helpArticles = [
    {
      title: 'Understand estimated earnings, match rate, and eCPM',
      action: () => {
        setOpenMenu(null);
        onNavigate('reports');
      },
    },
    {
      title: 'Manage your banner ad units in AdMob',
      action: () => {
        setOpenMenu(null);
        onNavigate('ad-units');
      },
    },
    {
      title: 'Manage your payment methods and payout threshold',
      action: () => {
        setOpenMenu(null);
        onNavigate('payments');
      },
    },
    {
      title: 'Add a new app to your AdMob account',
      action: () => {
        setOpenMenu(null);
        onNavigate('apps-create');
      },
    },
    {
      title: 'AdMob policies and restrictions',
      action: () => {
        setOpenMenu(null);
        onNavigate('policy');
      },
    },
  ].filter((a) => a.title.toLowerCase().includes(helpQuery.toLowerCase()));

  const handleCopyPubId = () => {
    navigator.clipboard?.writeText(PUBLISHER_ID).catch(() => {});
    setCopiedPubId(true);
    setTimeout(() => setCopiedPubId(false), 1800);
  };

  return (
    <header className="sticky top-0 z-40 h-[60px] sm:h-[64px] w-full bg-white border-b border-[#dadce0] px-4 max-[360px]:px-2 flex items-center justify-between select-none">
      {/* Left: Hamburger + AdMob Logo */}
      <div className="flex items-center gap-4 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Main menu"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#3c4043] hover:bg-[#f1f3f4] active:bg-[#e8eaed] transition-colors cursor-pointer"
        >
          <MenuIcon className="w-[24px] h-[24px]" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 rounded-md py-1 pr-2 focus:outline-none cursor-pointer"
          aria-label="Google AdMob Home"
        >
          <AdMobLogoMark className="w-[34px] h-[34px] sm:w-[32px] sm:h-[32px]" />
          <span className="hidden sm:inline-block font-google-sans text-[21px] font-normal tracking-[-0.01em] text-[#5f6368]">
            AdMob
          </span>
        </button>
      </div>

      {/* Right: Notifications, Help, Feedback, User Avatar */}
      <div ref={menuContainerRef} className="relative flex items-center gap-1 sm:gap-2">
        {/* Notifications Bell */}
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'notifications' ? null : 'notifications')}
          aria-label={`Notifications, ${unreadCount} unread`}
          className={`relative w-11 h-11 rounded-full flex items-center justify-center text-[#3c4043] hover:bg-[#f1f3f4] transition-colors cursor-pointer ${
            openMenu === 'notifications' ? 'bg-[#e8f0fe] text-[#1a73e8]' : ''
          }`}
        >
          <NotificationsOutlineIcon className="w-[24px] h-[24px]" />
          {unreadCount > 0 && (
            <span className="absolute top-[5px] right-[4px] min-w-[20px] h-[20px] px-1 rounded-full bg-[#c5221f] text-white text-[12px] font-medium leading-none flex items-center justify-center shadow-sm">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Help (?) */}
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'help' ? null : 'help')}
          aria-label="Help"
          className={`w-11 h-11 rounded-full flex items-center justify-center text-[#3c4043] hover:bg-[#f1f3f4] transition-colors cursor-pointer ${
            openMenu === 'help' ? 'bg-[#e8f0fe] text-[#1a73e8]' : ''
          }`}
        >
          <HelpOutlineIcon className="w-[24px] h-[24px]" />
        </button>

        {/* Send Feedback */}
        <button
          type="button"
          onClick={() => {
            setOpenMenu(null);
            onOpenFeedback();
          }}
          aria-label="Send feedback"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#3c4043] hover:bg-[#f1f3f4] transition-colors cursor-pointer"
        >
          <FeedbackOutlineIcon className="w-[23px] h-[23px]" />
        </button>

        {/* Google Account Avatar */}
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'account' ? null : 'account')}
          aria-label="Google Account"
          aria-expanded={openMenu === 'account'}
          title={`${preferences.displayName} (${preferences.email})`}
          className="ml-1 w-10 h-10 rounded-full flex items-center justify-center hover:ring-4 hover:ring-[#f1f3f4] transition-all cursor-pointer"
        >
          <AccountAvatar photo={preferences.photo} className="w-[34px] h-[34px]" />
        </button>

        {/* Notifications Popover */}
        {openMenu === 'notifications' && (
          <div className="absolute right-0 top-[54px] w-[calc(100vw-24px)] max-w-[380px] bg-white rounded-lg border border-[#dadce0] shadow-xl overflow-hidden z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#e8eaed]">
              <div className="flex items-center gap-2">
                <h3 className="font-google-sans text-[16px] font-medium text-[#202124]">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-medium bg-[#fce8e6] text-[#c5221f] rounded-full">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-[13px] font-medium text-[#1a73e8] hover:underline cursor-pointer"
                >
                  Mark all as read
                </button>
              )}
            </div>
            <div className="max-h-[400px] overflow-y-auto divide-y divide-[#f1f3f4]">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3.5 transition-colors hover:bg-[#f8f9fa] ${
                    item.unread ? 'bg-[#fefefe]' : 'opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 shrink-0 ${
                        item.severity === 'success'
                          ? 'text-[#188038]'
                          : item.severity === 'alert'
                            ? 'text-[#d93025]'
                            : item.severity === 'warning'
                              ? 'text-[#f29900]'
                              : 'text-[#1a73e8]'
                      }`}
                    >
                      {item.severity === 'success' ? (
                        <CheckCircleIcon className="w-5 h-5" />
                      ) : (
                        <ErrorOutlineIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[14px] font-medium text-[#202124] leading-snug">
                          {item.title}
                        </p>
                        {item.unread && (
                          <span className="w-2 h-2 rounded-full bg-[#1a73e8] shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-[13px] text-[#5f6368] mt-1 leading-relaxed wrap-anywhere">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[11px] text-[#70757a]">{item.timestamp}</span>
                        {item.actionLabel && item.targetRoute && (
                          <button
                            type="button"
                            onClick={() => {
                              onMarkRead(item.id);
                              setOpenMenu(null);
                              onNavigate(item.targetRoute!);
                            }}
                            className="text-[13px] font-medium text-[#1a73e8] hover:underline cursor-pointer"
                          >
                            {item.actionLabel}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help Popover */}
        {openMenu === 'help' && (
          <div className="absolute right-0 top-[54px] w-[calc(100vw-24px)] max-w-[340px] bg-white rounded-lg border border-[#dadce0] shadow-xl overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-[#e8eaed]">
              <h3 className="font-google-sans text-[16px] font-medium text-[#202124] mb-2.5">
                Help
              </h3>
              <input
                type="text"
                value={helpQuery}
                onChange={(e) => setHelpQuery(e.target.value)}
                placeholder="Describe your issue"
                className="w-full h-9 px-3 rounded border border-[#dadce0] text-[13px] text-[#202124] placeholder-[#5f6368] focus:outline-none focus:border-[#1a73e8]"
              />
            </div>
            <div className="py-1.5">
              <p className="px-4 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#5f6368]">
                Popular help resources
              </p>
              {helpArticles.map((article) => (
                <button
                  key={article.title}
                  type="button"
                  onClick={article.action}
                  className="w-full text-left px-4 py-2.5 text-[13px] text-[#202124] hover:bg-[#f1f3f4] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>{article.title}</span>
                </button>
              ))}
              {helpArticles.length === 0 && (
                <p className="px-4 py-3 text-[13px] text-[#5f6368]">No matching articles found.</p>
              )}
            </div>
            <div className="border-t border-[#e8eaed] px-4 py-2.5 bg-[#f8f9fa]">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onOpenLearnMore();
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1a73e8] hover:underline cursor-pointer"
              >
                <span>Visit AdMob Help Center</span>
                <OpenInNewIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Account Popover */}
        {openMenu === 'account' && (
          <div className="absolute right-0 top-[54px] w-[calc(100vw-24px)] max-w-[320px] max-h-[calc(100dvh-80px)] overflow-y-auto bg-white rounded-xl border border-[#dadce0] shadow-xl p-4 z-50">
            <div className="flex flex-col items-center text-center pb-4 border-b border-[#e8eaed]">
              <AccountAvatar photo={preferences.photo} className="w-16 h-16 mb-2.5" />
              <p className="font-google-sans text-[16px] font-medium text-[#202124] wrap-anywhere">
                {preferences.displayName}
              </p>
              <p className="text-[13px] text-[#5f6368] wrap-anywhere">{preferences.email}</p>
              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e6f4ea] text-[#137333] text-[11px] font-medium">
                <CheckCircleIcon className="w-3.5 h-3.5" />
                <span>Account approved</span>
              </div>
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1f3f4] text-[12px] text-[#3c4043]">
                <span>Publisher ID: {PUBLISHER_ID}</span>
                <button
                  type="button"
                  onClick={handleCopyPubId}
                  title="Copy Publisher ID"
                  className="text-[#5f6368] hover:text-[#1a73e8] cursor-pointer"
                >
                  <ContentCopyIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              {copiedPubId && (
                <span className="text-[11px] text-[#188038] mt-1">Copied to clipboard</span>
              )}
            </div>
            <div className="pt-3 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate('settings');
                }}
                className="w-full text-left px-3 py-2 rounded-md text-[13px] text-[#3c4043] hover:bg-[#f1f3f4] cursor-pointer"
              >
                Account settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate('payments');
                }}
                className="w-full text-left px-3 py-2 rounded-md text-[13px] text-[#3c4043] hover:bg-[#f1f3f4] cursor-pointer"
              >
                Payment profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigate('publisher-data');
                }}
                className="w-full text-left px-3 py-2 rounded-md text-[13px] text-[#1a73e8] font-medium hover:bg-[#f1f6fe] cursor-pointer"
              >
                Publisher data
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
