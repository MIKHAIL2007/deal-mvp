export const devices = {
  phone:
    /(?<![\p{L}\p{N}])(?:смартфон|телефон|мобильн|мобайл|айфон|андроид|iphone|android|smartphone|mobile|phone)[\p{L}\p{N}]*/iu,
  desktop:
    /(?<![\p{L}\p{N}])(?:компьютер|ноутбук|десктоп|монитор|макбук|desktop|laptop|computer|notebook|macbook)[\p{L}\p{N}]*|(?<![\p{L}\p{N}])(?:пк|pc)(?![\p{L}\p{N}])/iu,
};
export type Device = keyof typeof devices;
export const roles = [
  "requested layout",
  "excluded layout",
  "page content",
  "unspecified",
  "undecided",
] as const;
export type DeviceRole = (typeof roles)[number];
export type Readings = Record<Device, DeviceRole>;

// A device governed by an image or contact noun supplies evidence about content.
// Mask that noun phrase only. Another occurrence can still select a layout.
const device = `(?:${devices.phone.source}|${devices.desktop.source})`;
const modifier = String.raw`(?:[\p{L}-]+(?:ого|его|ых|их|ой|ей)|моего|нашего|вашего)\s+`;
const object =
  `(?:${modifier})*${device}` + String.raw`(?![\p{L}\p{N}]|\s+(?:верси|макет))`;
const contentPhrase = new RegExp(
  String.raw`(?<!\p{L})(?:фото(?:графи[\p{L}]*)?|сним(?:ок|к[\p{L}]*)|изображени[\p{L}]*|иллюстраци[\p{L}]*|рисун(?:ок|к[\p{L}]*)|номер[\p{L}]*)\s+` +
    object +
    String.raw`(?:\s*(?:,|и|или)\s+` +
    object +
    ")*",
  "giu",
);
const picturedDevice =
  String.raw`(?:(?:an?|the|dark|light|old|new|open|vintage|black|white)\s+)*` +
  String.raw`(?:mobile\s+phones?|desktop\s+computers?|laptops?|phones?|smartphones?|mobiles?|desktops?|computers?)\b`;
const englishContent = new RegExp(
  String.raw`\b(?:photo(?:graph)?|image|drawing|picture|illustration)\s+of\s+` +
    picturedDevice +
    String.raw`(?:\s+(?:and|or)\s+` +
    picturedDevice +
    ")*" +
    String.raw`|\b(?:phone|mobile) number\b`,
  "giu",
);

// If the last device modifies a deliverable noun, find where that noun
// phrase starts. Bare modifiers can share a head ("mobile and desktop layouts").
function photoEnd(phrase: string, following: string) {
  if (!/^\s+(?:layout|mockup|version)s?\b/i.test(following))
    return phrase.length;
  let end = phrase.length;
  for (const join of phrase.matchAll(/\s+(?:and|or)\s+/gi)) {
    const left = phrase.slice(0, join.index);
    const right = phrase.slice(join.index + join[0].length);
    if (
      /^(?:an?|the)\s+/i.test(right) ||
      /\b(?:phones?|smartphones?|laptops?|computers?)$/i.test(left)
    )
      end = join.index;
  }
  return end;
}

export function formatSource(text: string) {
  const content: string[] = [];
  const mask = (phrase: string) => {
    content.push(phrase);
    // Keep source offsets so a cropped quote cannot shed its governing noun.
    return "«…»".padEnd(phrase.length);
  };
  const layoutText = text
    .replace(contentPhrase, mask)
    .replace(englishContent, (phrase, offset: number, source: string) => {
      const end = photoEnd(phrase, source.slice(offset + phrase.length));
      return mask(phrase.slice(0, end)) + phrase.slice(end);
    });
  return { layoutText, content };
}

// Keep a cancellation and the neighbouring request tied to their own devices.
// Unnamed sentences (e.g. "Подготовьте оба варианта") remain available.
export function deviceExcerpt(text: string, d: Device) {
  const other = devices[d === "phone" ? "desktop" : "phone"];
  return text
    .split(/(?<=[.!?;])\s+|,\s+(?=(?:а|но|зато)\s)/iu)
    .filter((part) => devices[d].test(part) || !other.test(part))
    .join(" ");
}

// Require wording about a layout, viewing, or a device used as a destination.
// A bare device is also a possible answer to a format question.
export function hasLayoutBasis(text: string, d: Device) {
  const target = `(?:${devices[d].source})`;
  const other = devices[d === "phone" ? "desktop" : "phone"].source;
  const list = `(?:(?:${other})\\s*(?:и|или|,|and|or)\\s+)?${target}`;
  // In "mobile and desktop layouts" the trailing noun governs both conjuncts.
  const beforeLayout = `${target}(?:\\s+(?:and|и)\\s+(?:${other}))?`;
  const layout = String.raw`(?:макет|верс|формат|вариант|интерфейс|экран|аудитори|пользовател|layout|mockup|version)[\p{L}]*`;
  const destination = String.raw`(?<!\p{L})(?:для|под|на|с|через|for|on)\s+(?:(?:both|the|a|(?:экран|диспле)[\p{L}]*)\s+)?`;
  const link = String.raw`\s*[:—–-]?\s*(?:(?:только|for|both)\s+)*`;
  const relation = new RegExp(
    [
      `${destination}(?:${modifier})*${list}`,
      `${layout}${link}${list}`,
      String.raw`${beforeLayout}\s+${layout}`,
      String.raw`(?<!\p{L})(?:пользуются|используют|предпочитают)\s+${list}`,
    ].join("|"),
    "iu",
  );
  if (relation.test(text)) return true;
  return new RegExp(
    String.raw`^\s*(?:(?:только|ещё|еще|плюс|и|only)\s+)?` +
      list +
      String.raw`[.!?]?\s*$`,
    "iu",
  ).test(text);
}

// A retained device can be inherited. A new one must be a requested layout in
// this message. Removing a device requires its exclusion or a requested alternative.
export function groundedFormat(
  value: string,
  quote: string,
  text: string,
  previous: string | undefined,
  readings: Readings | undefined,
) {
  if (!readings) return false;
  const start = text.indexOf(quote);
  if (start < 0) return false;
  const source = formatSource(text).layoutText;
  const evidence = source.slice(start, start + quote.length);
  const has = (v: string | undefined, d: Device) =>
    v === "Mobile and desktop layouts" ||
    v === (d === "phone" ? "Mobile layout" : "Desktop layout");
  let requested = false,
    excluded = false;
  for (const d of ["phone", "desktop"] as const) {
    const mentioned = devices[d].test(evidence);
    const include = readings[d] === "requested layout";
    const exclude = readings[d] === "excluded layout";
    if (
      (include || exclude) &&
      (!mentioned || !hasLayoutBasis(source, d) || !hasLayoutBasis(evidence, d))
    )
      return false;
    if (has(value, d)) {
      if (exclude || (!has(previous, d) && !include)) return false;
      requested ||= include;
    } else {
      if (include) return false;
      excluded ||= exclude && has(previous, d);
    }
  }
  return requested || excluded;
}
