import { Calculator } from "lucide-react";
import type { CostChange, PriceRange } from "../shared/types";
import { money } from "./ui";
const rangeText = (range: PriceRange | null) =>
  !range
    ? "Pending"
    : range[0] === range[1]
      ? money(range[0])
      : money(range[0]) + "–" + money(range[1]);
export function CostSummary({
  value,
  version,
}: {
  value: CostChange;
  version?: number;
}) {
  const unchanged =
    value.before &&
    value.after &&
    value.before.every((n, i) => n === value.after![i]);
  return (
    <section
      className={version ? "cost-entry" : "cost-preview"}
      aria-label={version ? "Estimated cost" : "Estimate preview"}
    >
      <header>
        <Calculator size={16} />
        <strong>{version ? "Estimated cost" : "Estimate preview"}</strong>
        {version && <small>Brief v{version}</small>}
      </header>
      <div>
        {rangeText(value.before)} → <b>{rangeText(value.after)}</b>
        {unchanged && " · Unchanged"}
      </div>
      <p>{value.reason}</p>
      {value.missing && <p>{value.missing}</p>}
    </section>
  );
}
