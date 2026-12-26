interface MetricValueProps {
  value: string;
  className: string;
}

export function MetricValue({ value, className }: MetricValueProps) {
  if (!value.startsWith('UGX ')) {
    return <p title={value} className={`metric-value ${className}`}>{value}</p>;
  }

  // Leave room for the currency code and the full amount even in narrow columns.
  const amount = value.slice(4);
  const digits = amount.replace(/,/g, '').length;
  const widthInEm = 1.7 + digits * 0.6 + (amount.length - digits) * 0.25;
  return (
    <p title={value} className={`metric-value whitespace-nowrap [container-type:inline-size] ${className}`}>
      <span className="leading-none" style={{ fontSize: `min(1em, ${100 / widthInEm}cqi)` }}>
        <span className="text-[0.68em] font-medium leading-none">UGX </span>{amount}
      </span>
    </p>
  );
}