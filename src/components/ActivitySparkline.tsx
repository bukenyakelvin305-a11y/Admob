interface ActivitySparklineProps {
  label: string;
  current: number[];
  previous: number[];
  currentValue: string;
  previousValue: string;
}

export function ActivitySparkline({
  label, current, previous, currentValue, previousValue,
}: ActivitySparklineProps) {
  // Both periods share an extent so the same value always lands at the same height.
  const min = Math.min(...current, ...previous);
  const max = Math.max(...current, ...previous);
  const center = (min + max) / 2;
  const span = Math.max(max - min, max * 0.04);

  const points = (values: number[]) => {
    const samples = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0];
    return samples.map((value, index) => {
      const x = 2 + 68 * index / (samples.length - 1);
      const y = span ? 27 - 46 * (value - center) / span : 50;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(' ');
  };

  return (
    <div
      className="group/trend min-w-8 max-w-[54px] sm:max-w-[76px] flex-1 rounded-sm focus-visible:outline-[#1a73e8]"
      role="img"
      tabIndex={0}
      aria-label={`${label}: current period ${currentValue}, previous period ${previousValue}`}
    >
      <svg
        viewBox="0 0 72 54"
        className="w-full"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <polyline
          points={points(previous)}
          stroke="#447fd2"
          strokeOpacity="0.23"
          strokeWidth="2.15"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={points(current)}
          stroke="#386ccb"
          strokeWidth="2.35"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full right-0 z-20 mb-1 hidden grid-cols-[auto_1fr_auto] items-center gap-x-1.5 gap-y-1 rounded border border-[#dadce0] bg-white px-2 py-1.5 text-[11px] tabular-nums shadow-md group-hover/trend:grid group-focus/trend:grid"
      >
        <span className="h-0.5 w-3 bg-[#386ccb]" />Current<span className="text-right">{currentValue}</span>
        <span className="h-0.5 w-3 bg-[#d4e2f5]" />Previous<span className="text-right">{previousValue}</span>
      </div>
    </div>
  );
}