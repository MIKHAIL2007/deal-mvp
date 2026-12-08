import {
  fields,
  type Brief,
  type Change,
  type CostChange,
  type Example,
  type PriceRange,
} from "../shared/types";
import type { Category } from "../shared/projects";

export function estimate(
  brief: Brief,
  catalog: Example[],
  rate: number,
  category: Category = "web",
) {
  let matches: Example[],
    extraHours = 0;
  let missing = "";
  if (category === "video") {
    matches = brief.duration
      ? catalog.filter((e) => e.work === "Video edit")
      : [];
    if (!brief.duration)
      missing = "Choose a video duration to estimate the edit.";
    extraHours =
      (brief.duration === "60 seconds" ? 2 : 0) +
      (brief.captions === "Include captions" ? 1 : 0);
  } else {
    matches = catalog.filter(
      (e) => e.work === brief.work && e.formats === brief.formats,
    );
    if (!brief.work || !brief.formats) {
      const open = [
        !brief.work && "scope of work",
        !brief.formats && "layouts",
      ].filter(Boolean);
      missing = "Confirm " + open.join(" and ") + " to estimate the page.";
    } else if (!matches.length)
      missing = "The studio needs to quote this scope individually.";
  }
  const costs = matches.map((e) => (e.hours + extraHours) * rate);
  const range: PriceRange | null = costs.length
    ? [Math.min(...costs), Math.max(...costs)]
    : null;
  return { matches, range, missing, extraHours };
}
export function costChange(
  brief: Brief,
  changes: Change[],
  catalog: Example[],
  rate: number,
  category: Category,
): CostChange {
  const next = { ...brief };
  for (const c of changes) next[c.field] = c.value;
  const before = estimate(brief, catalog, rate, category),
    after = estimate(next, catalog, rate, category);
  const reason = changes
    .map((c) => {
      if (c.field === "captions")
        return c.value === "Include captions"
          ? "Captions added"
          : "Captions excluded";
      return fields[c.field].label + " · " + c.value;
    })
    .join(". ");
  return {
    before: before.range,
    after: after.range,
    missing: after.missing,
    reason,
  };
}
