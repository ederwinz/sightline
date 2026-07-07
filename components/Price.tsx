import { formatMoney } from "@/lib/data";

interface PriceProps {
  value: number;
  className?: string;
}

/**
 * Shared price display. All prices across Sightline render through this so
 * formatting (currency, tabular numerals) is identical everywhere.
 */
export function Price({ value, className = "" }: PriceProps) {
  return <span className={`tnum ${className}`}>{formatMoney(value)}</span>;
}
