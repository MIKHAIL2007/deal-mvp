import { fields } from "../shared/types";

export const openWork = "Не определено";
export const workChoices = [...fields.work.options, openWork] as const;
export type WorkChoice = (typeof workChoices)[number];

export const workInstruction = `Заполни поле «Состав работ» по сообщению заказчика. Выбери точную формулировку:
«Только дизайн» = от студии нужны макеты или визуальная концепция, вёрстку ей не поручали.
«Только вёрстка» = от студии нужна вёрстка, HTML/CSS или сборка страницы по макетам.
«Дизайн и вёрстка» = прямо заказаны и графический дизайн, и написание кода страницы.
«Не определено» = ещё решают или сообщены только материалы, содержание, пожелания по стилю или устройствам.
Бери в расчёт только работу, которую поручили студии.`;

// Keep supplied material as a reference (a later "по ним" may refer to it).
// Work undertaken by the client is outside the studio's assignment.
const supplied =
  /(?:у нас|у клиента)\s+(?:уже\s+)?(?:есть|готов)|согласован|утвержд[её]н|уже\s+лежа[тл]|готов[ыао]?\s*(?:[.!?,;]|$)/iu;
const clientWork =
  /(?:наш[аиуе]й?|сво[яию]й?)\s+команд|(?:сделаем|делаем|сверстаем|напишем|бер[её]м|выполним)\s+(?:сами|на себя)/iu;
const addressed =
  /(?:от|у)\s+(?:вас|студии|агентства)|(?:вам|студии|агентству)\s+поруч|заказыва|поручаем|нуж(?:на|но|ен|ны)|требуется|сверстайте|соберите|нарисуйте|создайте|превратите|подготовьте|реализуйте|доработайте/iu;

export function workContext(text: string) {
  const parts = text.split(
    /(?<=[.!?;:])\s+|,\s+(?=(?:а|но|зато|от вас|у вас)\s)/iu,
  );
  const relevant = parts.filter(
    (part) => !clientWork.test(part) || addressed.test(part),
  );
  const assignments = relevant.filter(
    (part) => !supplied.test(part) || addressed.test(part),
  );
  const request =
    assignments.length === parts.length ? text : assignments.join(" ");
  const input =
    request && relevant.length > assignments.length
      ? `Реплика клиента: «${relevant.join(" ")}»\nКакой состав работ указан в поручении «${request}»?`
      : request || text;
  return { request, input };
}

// This checks the kind of work evidenced in the selected request. Assignment
// and the decision between one or both stages belong to the live classifier.
export function supportsWork(value: WorkChoice, request: string) {
  const design =
    /дизайн|(?:нарис|отрис)[\p{L}]*\s+(?:[\p{L}-]+\s+){0,2}(?:макет|эскиз|прототип|интерфейс|страниц|сайт|экран|лендинг)|спроектир|проектирован|визуальн|прототипир|(?:разработ|созда)[\p{L}]*\s+(?:график|макет|концепц)|design/iu.test(
      request,
    );
  const markup =
    /в[её]рст|верста|html|css|фронтенд|frontend|код(?:иров|инг|ить|е|ом|(?!\p{L}))|программир|реализ[\p{L}]*\s+(?:сайт|страниц)|(?:соб(?:[ие]р|р)|преврат|ожив|работающ)[\p{L}\s-]{0,40}(?:страниц|сайт|макет|браузер)/iu.test(
      request,
    );
  switch (value) {
    case "Только дизайн":
      return design;
    case "Только вёрстка":
      return markup;
    case "Дизайн и вёрстка":
      return design && markup;
    case openWork:
      return false;
  }
}
