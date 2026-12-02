export const themeInstruction = `Classify only the customer's choice for THIS page's overall colour theme in the given message.
dark = the customer chooses a dark page theme or background;
light = the customer chooses a light page theme or background;
undecided = the customer explicitly leaves the current page theme open;
unspecified = no current choice, including a habitual preference or the colour of an image, a logo, or a single block.
Return the exact label in answer and the supplied message_id.`;

const colours = {
  Тёмная: "(?:т[её]мн|ч[её]рн|dark)",
  Светлая: "(?:светл|бел|light)",
};
const historical =
  /обычно|раньше|как правило|привы[кч]|прошл[\p{L}]*\s+(?:заказ|проект)|истори[ию]|предпочитал/iu;
const unchosen =
  /не\s+(?:реш|выбр|определ|зна|хоч|нуж|надо)|пока\s+дума|под\s+вопросом|\?/iu;
const local =
  /фотограф|фото|снимок|снимк|логотип|картинк|иллюстрац|баннер|афиш|шапк|кнопк|подвал/iu;
const choice =
  /хочу|хотим|давайте|выбира|выбра|бер[её]м|остав|сдела|делаем|оформите|оформим|оформить|оформляем|поменя|замени|переключ|использу|нуж|пусть|будет|долж|предпочитаю|этот раз|в этом заказе/iu;

export function themeBasis(text: string, value: string): string | undefined {
  if (value !== "Тёмная" && value !== "Светлая") return;
  const colour = colours[value] + "[\\p{L}]*";
  const target =
    "(?:тем[ауыое]|фон|оформлен|палитр|гамм|режим|интерфейс|страниц|сайт|лендинг|тон(?:а|ах|ов)|theme|background)[\\p{L}]*";
  const join = String.raw`(?:\s+(?:вс[её]й?|всего|страниц[\p{L}]*|сайта|лендинга|будет|нужен|нужна|сдела[\p{L}]*|долж[\p{L}]*|быть|пусть|целиком|на|в))*[\s—–:-]+`;
  const linked = new RegExp(
    `(?:${colour}\\s+${target}|${target}${join}${colour})`,
    "iu",
  );
  const negated = new RegExp(`(?<!\\p{L})не\\s+${colour}`, "iu");

  // A clause can choose a theme while the next requests an image. Use the
  // intact source clause so cropping "обычно" cannot manufacture a choice.
  for (const raw of text.match(/[^.!?;,]+[.!?]?/gu) ?? []) {
    const clauses = raw.split(/\s+и\s+(?=[\p{L}]+(?:йте|ите|ьте)\s)/iu);
    for (const part of clauses) {
      const clause = part.trim();
      if (
        historical.test(clause) ||
        unchosen.test(clause) ||
        negated.test(clause) ||
        local.test(clause)
      )
        continue;
      const match = linked.exec(clause);
      if (!match) continue;
      const bareChoice = clause.replace(/[.!]$/u, "").trim() === match[0];
      if (bareChoice || choice.test(clause)) return clause;
    }
  }
}
