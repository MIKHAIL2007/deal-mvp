export const themeInstruction = `Classify only the customer's choice for THIS page's overall colour theme in the given message.
dark = the customer chooses a dark page theme or background;
light = the customer chooses a light page theme or background;
undecided = the customer explicitly leaves the current page theme open;
unspecified = no current choice, including a habitual preference or the colour of an image, a logo, or a single block.
Return the exact label in answer and the supplied message_id.`;

const colours = {
  Dark: "(?:т[её]мн|ч[её]рн|dark)",
  Light: "(?:светл|бел|light)",
};
const historical =
  /usually|typically|normally|in the past|last (?:project|order)|обычно|раньше|как правило|привы[кч]|прошл[\p{L}]*\s+(?:заказ|проект)|истори[ию]|предпочитал/iu;
const unchosen =
  /undecided|haven[’']t (?:chosen|decided)|not (?:yet |sure|decided)|не\s+(?:реш|выбр|определ|зна|хоч|нуж|надо)|пока\s+дума|под\s+вопросом|\?/iu;
const local =
  /photo|image|picture|logo|button|banner|illustration|фотограф|фото|снимок|снимк|логотип|картинк|иллюстрац|баннер|афиш|шапк|кнопк|подвал/iu;
// In a mixed clause, the selected style can directly qualify a page whose
// contents are then described, e.g. “a light palette for the site featuring …”.
const pageWithContents =
  /^\s+(?:for|on|across|throughout|для|на)\s+(?:(?:the|this|our|an?|entire|whole|всей|всего|этой|этого|всю|весь)\s+)*(?:page|web\s?page|website|site|страниц[аеуы]|сайт[аеуы]?)\s+(?:with|featuring|including|showing|containing|с|со)\s/iu;
const choice =
  /\b(?:use|choose|want|switch|change|set|give|make|keep|prefer|go with|should be|please)\b|хочу|хотим|давайте|выбира|выбра|бер[её]м|остав|сдела|делаем|оформите|оформим|оформить|оформляем|поменя|замени|переключ|использу|нуж|пусть|будет|долж|предпочитаю|этот раз|в этом заказе/iu;

export function themeBasis(text: string, value: string): string | undefined {
  if (value !== "Dark" && value !== "Light") return;
  const colour = colours[value] + "[\\p{L}]*";
  const target =
    "(?:тем[ауыое]|фон|оформлен|палитр|гамм|режим|интерфейс|страниц|сайт|лендинг|тон(?:а|ах|ов)|theme|background|palette|appearance|colour scheme|color scheme|page|site)[\\p{L}]*";
  const join = String.raw`(?:\s+(?:вс[её]й?|всего|страниц[\p{L}]*|сайта|лендинга|будет|нужен|нужна|сдела[\p{L}]*|долж[\p{L}]*|быть|пусть|целиком|на|в|to|be|should|is|a|the|of|entire|page|site))*[\s—–:-]+`;
  const linked = new RegExp(
    `(?:${colour}\\s+${target}|${target}${join}${colour})`,
    "iu",
  );
  const negated = new RegExp(`(?<!\\p{L})(?:не|not|no)\\s+${colour}`, "iu");

  // A clause can choose a theme while the next requests an image. Use the
  // intact source clause so cropping "обычно" cannot manufacture a choice.
  for (const raw of text.match(/[^.!?;,]+[.!?]?/gu) ?? []) {
    const clauses = raw.split(/\s+и\s+(?=[\p{L}]+(?:йте|ите|ьте)\s)/iu);
    for (const part of clauses) {
      const clause = part.trim();
      if (
        historical.test(clause) ||
        unchosen.test(clause) ||
        negated.test(clause)
      )
        continue;
      const match = linked.exec(clause);
      if (!match) continue;
      let styling = clause;
      if (local.test(clause)) {
        const end = match.index + match[0].length;
        styling = clause.slice(0, end);
        if (local.test(styling) || !pageWithContents.test(clause.slice(end)))
          continue;
      }
      const bareChoice = clause.replace(/[.!]$/u, "").trim() === match[0];
      if (bareChoice || choice.test(styling)) return clause;
    }
  }
}
