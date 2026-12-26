import React from 'react';

interface IconProps {
  className?: string;
}

const adMobLogo = new URL('../assets/toolbar-admob.svg?inline', import.meta.url).href;
const accountAvatar = new URL('../assets/account-avatar.svg?inline', import.meta.url).href;

export const AdMobWordmark = ({ onClick, inDrawer = false }: { onClick: () => void; inDrawer?: boolean }) => (
  <button
    type="button"
    aria-label="Google AdMob Home"
    onClick={onClick}
    className={`inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded text-[19.5px] font-[390] leading-6 tracking-[-0.275px] text-[#3c3d42] ${
      inDrawer
        ? 'gap-[13px] outline-none focus-visible:bg-black/5 [-webkit-tap-highlight-color:transparent]'
        : 'gap-3 focus-visible:outline-[#1a73e8] max-[350px]:gap-2.5 max-[350px]:text-[18px] max-[310px]:gap-1.5 max-[310px]:text-[16px]'
    }`}
  >
    <img src={adMobLogo} alt="" className="size-[21.333px]" />
    <span id={inDrawer ? undefined : 'app-brand'}><span className="font-medium">Google</span> AdMob</span>
  </button>
);

interface AvatarProps extends IconProps {
  photo: string | null;
  fallback?: string;
}

export const AccountAvatar: React.FC<AvatarProps> = ({ photo, fallback = accountAvatar, className = 'w-8 h-8' }) => (
  <img
    src={photo || fallback}
    alt="Account profile picture"
    className={`shrink-0 rounded-full object-cover ${className}`}
    onError={event => { if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback; }}
  />
);

export const MenuIcon: React.FC<IconProps> = ({ className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" className={className} aria-hidden="true">
    <path d="M2.2 6h19.6M2.2 12h19.6M2.2 18h19.6" />
  </svg>
);

export const NotificationsOutlineIcon: React.FC<IconProps> = ({ className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 5.5-3 9-3 9h18s-3-3.5-3-9ZM10.2 21a2 2 0 0 0 3.6 0" />
  </svg>
);

export const HelpOutlineIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" />
  </svg>
);

export const FeedbackOutlineIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17l-.59.59-.58.58V4h16v12zm-9-4h2v2h-2zm0-6h2v4h-2z" />
  </svg>
);

export const CalendarIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5v-5z" />
  </svg>
);

export const ArrowDropDownIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M7 10l5 5 5-5z" />
  </svg>
);

export const OpenInNewIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
  </svg>
);

function navigationIcon(path: string): React.FC<IconProps> {
  return function NavigationIcon({ className = 'size-[18px]' }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d={path} />
      </svg>
    );
  };
}

export const HomeNavIcon = navigationIcon(
  'M3 10q0-1 .8-1.7l7-5.7a2 2 0 0 1 2.4 0l7 5.7Q21 9 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 21v-8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v8'
);

export const AppsNavIcon = navigationIcon(
  'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2z M12 18h.01'
);

export const AdUnitsNavIcon = navigationIcon(
  'M4 3h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1Z M15 3h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1V4q0-1 1-1Z M4 14h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1Z M15 14h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1v-5q0-1 1-1Z'
);

export const MediationNavIcon = navigationIcon(
  'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'
);

export const CampaignsNavIcon = navigationIcon(
  'M5 6h4q5 0 12-4v16q-7-4-12-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z M8 6v8 M6 14l1.7 6.5a2 2 0 0 0 4-1L10 14'
);

export const ReportsNavIcon = navigationIcon('M3 3v18h18 M8 16v-4 M13 16V5 M18 16V9');

export const PolicyNavIcon = navigationIcon(
  'M12 2c3 2 6 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5q4 0 9-3Z M8 12l3 3 5-6'
);

export const BlockingNavIcon = navigationIcon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M5 5l14 14');

export const PrivacyNavIcon = navigationIcon(
  'M5 10h14a2 2 0 0 1 2 2v8q0 2-2 2H5q-2 0-2-2v-8a2 2 0 0 1 2-2z M7 10V7a5 5 0 0 1 10 0v3 M12 15v2'
);

export const PaymentsNavIcon = navigationIcon('M4 4h16a2 2 0 0 1 2 2v12q0 2-2 2H4q-2 0-2-2V6a2 2 0 0 1 2-2z M2 9h20 M6 15h4');

export const SettingsNavIcon = navigationIcon(
  'M10 2h4l.7 2.5 2 .9 2.4-1.1 2 3.5-1.8 1.9v4.6l1.8 1.9-2 3.5-2.4-1.1-2 .9L14 22h-4l-.7-2.5-2-.9-2.4 1.1-2-3.5 1.8-1.9V9.7L2.9 7.8l2-3.5 2.4 1.1 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0'
);

export const LabsNavIcon = navigationIcon('M8 2h8 M9 2v8L3 19q-1.5 3 2 3h14q3.5 0 2-3l-6-9V2 M6 15h12');

export const TuneNavIcon = navigationIcon('M3 5h12m3 0h3 M3 12h4m3 0h11 M3 19h11m3 0h4 M15 2v6 M7 9v6 M14 16v6');

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
  </svg>
);

export const CheckCircleIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
  </svg>
);

export const ErrorOutlineIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
  </svg>
);

export const AddIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
  </svg>
);

export const AndroidIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

export const AppleIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
  </svg>
);

export const ContentCopyIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
  </svg>
);

export const AccountBalanceIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4 10h3v7H4zm6.5 0h3v7h-3zM2 19h20v3H2zm15-9h3v7h-3zm-5-9L2 6v2h20V6z" />
  </svg>
);

export const FootballAppIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="7" fill="#188038" />
    <circle cx="18" cy="18" r="10.5" fill="#FFFFFF" />
    <polygon points="18,12.5 22.5,15.8 20.8,21 15.2,21 13.5,15.8" fill="#202124" />
    <path
      d="M18 12.5V7.6M22.5 15.8L27.6 14.1M20.8 21L24 25.4M15.2 21L12 25.4M13.5 15.8L8.4 14.1"
      stroke="#202124"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);
