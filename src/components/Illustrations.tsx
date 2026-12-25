import React from 'react';

interface IllustrationProps {
  className?: string;
}

/**
 * Exact isometric vector illustration matching Google AdMob's
 * "Missing payment information" card (Screenshot 1):
 * Red oval base, angled white laptop, green banknote on screen, red "?" alert tab.
 */
export const MissingPaymentIllustration: React.FC<IllustrationProps> = ({
  className = 'w-[108px] h-[88px] sm:w-[126px] sm:h-[100px]',
}) => (
  <svg
    viewBox="0 0 156 124"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <clipPath id="red-oval-clip">
        <ellipse cx="78" cy="79" rx="68" ry="37" />
      </clipPath>
    </defs>

    {/* Red circular/oval base */}
    <ellipse cx="78" cy="79" rx="68" ry="37" fill="#D93025" />

    {/* Cast shadow inside red oval */}
    <g clipPath="url(#red-oval-clip)">
      <path
        d="M25 83 L80 114 L148 91 L126 59 L64 56 Z"
        fill="#A50E0E"
        opacity="0.45"
      />
    </g>

    {/* Laptop bottom edge / thickness bevel */}
    <path
      d="M20 75 L73 105 C76 106.7 79.5 106.7 82.5 105 L118 85.5 L118 89.5 L82.5 109 C79.5 110.7 76 110.7 73 109 L20 79 Z"
      fill="#DADCE0"
    />
    <path
      d="M78 106.5 L118 85.5 L118 89.5 L78 110.2 Z"
      fill="#BDC1C6"
    />

    {/* Laptop keyboard top deck (isometric) */}
    <path
      d="M20 75 L57 54 L118 85.5 L82.5 105 C79.5 106.7 76 106.7 73 105 L20 75 Z"
      fill="#FFFFFF"
    />

    {/* Keyboard key grid (isometric subtle grey dots/rects) */}
    <g fill="#E8EAED">
      {/* Row 1 */}
      <polygon points="55,61 60,58.2 64,60.3 59,63.1" />
      <polygon points="62,64.7 67,61.9 71,64 66,66.8" />
      <polygon points="69,68.4 74,65.6 78,67.7 73,70.5" />
      <polygon points="76,72.1 81,69.3 85,71.4 80,74.2" />
      <polygon points="83,75.8 88,73 92,75.1 87,77.9" />
      <polygon points="90,79.5 95,76.7 99,78.8 94,81.6" />
      <polygon points="97,83.2 102,80.4 106,82.5 101,85.3" />
      {/* Row 2 */}
      <polygon points="48,65 53,62.2 57,64.3 52,67.1" />
      <polygon points="55,68.7 60,65.9 64,68 59,70.8" />
      <polygon points="62,72.4 67,69.6 71,71.7 66,74.5" />
      <polygon points="69,76.1 74,73.3 78,75.4 73,78.2" />
      <polygon points="76,79.8 81,77 85,79.1 80,81.9" />
      <polygon points="83,83.5 88,80.7 92,82.8 87,85.6" />
      <polygon points="90,87.2 95,84.4 99,86.5 94,89.3" />
      {/* Row 3 */}
      <polygon points="41,69 46,66.2 50,68.3 45,71.1" />
      <polygon points="48,72.7 53,69.9 57,72 52,74.8" />
      <polygon points="55,76.4 60,73.6 64,75.7 59,78.5" />
      <polygon points="62,80.1 67,77.3 71,79.4 66,82.2" />
      <polygon points="69,83.8 74,81 78,83.1 73,85.9" />
      <polygon points="76,87.5 81,84.7 85,86.8 80,89.6" />
      <polygon points="83,91.2 88,88.4 92,90.5 87,93.3" />
      {/* Trackpad */}
      <polygon points="49,81 58,76 70,82.4 61,87.4" fill="#F1F3F4" stroke="#E0E2E6" strokeWidth="0.8" />
    </g>

    {/* Laptop hinge */}
    <path d="M58 55 L117 85.5" stroke="#DADCE0" strokeWidth="2.5" strokeLinecap="round" />

    {/* Laptop screen outer lid (angled upright-back) */}
    <path
      d="M57 54 L73 10.5 C73.7 8.5 75.8 7.8 77.7 8.8 L131.5 36.2 C133.4 37.2 134.1 39.4 133.4 41.3 L118 85.5 Z"
      fill="#F8F9FA"
      stroke="#E8EAED"
      strokeWidth="1.2"
    />

    {/* Laptop inner display panel */}
    <path
      d="M62.5 52.8 L76.2 15.2 L127.4 41.2 L113.8 79.2 Z"
      fill="#E8EAED"
    />

    {/* Green banknote / dollar bill on laptop screen */}
    <g>
      {/* Main bill rectangle (isometric skewed) */}
      <path
        d="M73 45.5 L81.8 25 L114.5 41.5 L105.7 62 Z"
        fill="#81C995"
      />
      {/* Inner lighter border frame on bill */}
      <path
        d="M76.5 43.8 L83.5 28.5 L110.8 42.3 L103.8 57.6 Z"
        fill="none"
        stroke="#A8DAB5"
        strokeWidth="1.3"
      />
      {/* Center green seal circle on banknote */}
      <ellipse
        cx="93.7"
        cy="43.2"
        rx="5.4"
        ry="7.2"
        transform="rotate(24 93.7 43.2)"
        fill="#34A853"
      />
      {/* Tiny corner circles */}
      <circle cx="84.5" cy="33.5" r="1.4" fill="#34A853" />
      <circle cx="102.8" cy="52.6" r="1.4" fill="#34A853" />
    </g>

    {/* Red '?' alert badge/ribbon on right side of screen */}
    <path
      d="M107.8 27.8 L131 39.6 C132.5 40.4 133.1 42.2 132.4 43.8 L119.5 79.6 L101.5 64.5 Z"
      fill="#EA4335"
    />
    {/* Subtle bottom fold highlight */}
    <path
      d="M107.8 27.8 L111.5 29.7 L104.5 66 L101.5 64.5 Z"
      fill="#C5221F"
      opacity="0.22"
    />

    {/* White '?' inside the red alert ribbon */}
    <g transform="translate(117, 50) rotate(22)">
      <path
        d="M-3.2 -5.5 C-3.2 -8.3 -0.9 -10 2 -10 C4.8 -10 6.8 -8.3 6.8 -5.8 C6.8 -3.7 5.5 -2.6 3.7 -1.5 C2.3 -0.6 1.8 0.2 1.8 1.9 L1.8 2.6 L-0.9 2.6 L-0.9 1.6 C-0.9 -0.5 0 -1.8 1.7 -2.9 C3.2 -3.9 4 -4.5 4 -5.7 C4 -6.9 3.1 -7.7 1.8 -7.7 C0.4 -7.7 -0.6 -6.8 -0.6 -5.4 L-3.2 -5.5 Z"
        fill="#FFFFFF"
      />
      <circle cx="0.45" cy="6.2" r="1.65" fill="#FFFFFF" />
    </g>
  </svg>
);

/**
 * Exact cool-grey vector illustration matching Google AdMob's
 * "App performance -> No data to display" empty state (Screenshot 2):
 * Rocket ship on launchpad fueled by a gas pump station on the left.
 */
export const RocketEmptyStateIllustration: React.FC<IllustrationProps> = ({
  className = 'w-[144px] h-[106px]',
}) => (
  <svg
    viewBox="0 0 164 118"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Ground horizontal line */}
    <rect x="20" y="102" width="124" height="2.4" rx="1.2" fill="#DADCE0" />

    {/* Fuel pump station (left) */}
    <g>
      {/* Pump base */}
      <rect x="27" y="96" width="32" height="6" rx="1.5" fill="#BDC1C6" />
      {/* Pump body */}
      <path
        d="M31 61 C31 58.2 33.2 56 36 56 L50 56 C52.8 56 55 58.2 55 61 L55 96 L31 96 Z"
        fill="#D8DCE1"
      />
      {/* Left highlight strip */}
      <path
        d="M31 61 C31 58.2 33.2 56 36 56 L41 56 L41 96 L31 96 Z"
        fill="#E5E8EC"
      />
      {/* Pump display screen */}
      <rect x="35" y="62" width="16" height="11" rx="1.5" fill="#F8F9FA" />
      {/* Small horizontal meter bar */}
      <rect x="38" y="66.5" width="10" height="2" rx="1" fill="#CFD4DA" />
      {/* Pump lower divider band */}
      <rect x="31" y="79" width="24" height="2.2" fill="#C7CDD4" />
      {/* Nozzle hook on right edge */}
      <rect x="55" y="65" width="3.5" height="9" rx="1.2" fill="#BDC1C6" />
    </g>

    {/* Curved fuel hose connecting pump to rocket */}
    <path
      d="M57 70 C65 70 61 90 69 90 C76 90 74 63 83 63 L91 63"
      stroke="#CFD4DA"
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />

    {/* Rocket ship (center-right) */}
    <g>
      {/* Left side booster fin */}
      <path
        d="M84 62 C80.5 68 79 77 79 88 L79 98 L88 98 L88 68 Z"
        fill="#CFD4DA"
      />
      <path
        d="M84 62 C82 67 81 74 81 84 L81 98 L84.5 98 L84.5 64 Z"
        fill="#E0E3E7"
      />
      {/* Left booster tip nozzle */}
      <rect x="80.5" y="98" width="6" height="3.5" rx="0.8" fill="#BDC1C6" />

      {/* Right side booster fin */}
      <path
        d="M120 62 C123.5 68 125 77 125 88 L125 98 L116 98 L116 68 Z"
        fill="#C4C9D0"
      />
      <path
        d="M120 62 C121.5 66 122.5 73 122.5 84 L122.5 98 L118.5 98 L118.5 66 Z"
        fill="#D5D9DF"
      />
      {/* Right booster tip nozzle */}
      <rect x="117.5" y="98" width="6" height="3.5" rx="0.8" fill="#BDC1C6" />

      {/* Center engine exhaust nozzle */}
      <path d="M96 94 L108 94 L111 101.5 L93 101.5 Z" fill="#BDC1C6" />

      {/* Main rocket fuselage body */}
      <path
        d="M102 14 C112.5 24 117.5 42 117.5 66 C117.5 78 115 88 112 94 L92 94 C89 88 86.5 78 86.5 66 C86.5 42 91.5 24 102 14 Z"
        fill="#E3E6EA"
      />
      {/* Left lighter sheen on fuselage */}
      <path
        d="M102 14 C91.5 24 86.5 42 86.5 66 C86.5 78 89 88 92 94 L101 94 L101 14.5 Z"
        fill="#EEF0F3"
      />

      {/* Rocket nose cone cap */}
      <path
        d="M102 14 C106.8 18.8 110.2 25 112.5 32 L91.5 32 C93.8 25 97.2 18.8 102 14 Z"
        fill="#D5D9DF"
      />
      <path
        d="M102 14 C97.2 18.8 93.8 25 91.5 32 L101 32 L101 14.5 Z"
        fill="#E2E5E9"
      />

      {/* Center circular porthole window */}
      <circle cx="102" cy="48" r="7" fill="#FFFFFF" />
      <circle cx="102" cy="48" r="4.8" fill="#CFD4DA" />
      <circle cx="100.5" cy="46.5" r="1.5" fill="#E8EAED" />

      {/* Lower fuselage horizontal band */}
      <path d="M88.5 82 L115.5 82 L114.2 87 L89.8 87 Z" fill="#CFD4DA" />

      {/* Center vertical tail stabilizer fin */}
      <rect x="100.5" y="79" width="3" height="19" rx="1.5" fill="#BDC1C6" />
    </g>
  </svg>
);
