import { fields } from "../shared/types";

export const openWork = "Unspecified";
export const workChoices = [...fields.work.options, openWork] as const;
export type WorkChoice = (typeof workChoices)[number];

export const workInstruction = `What work is the customer commissioning from the studio?
Design only = visual design, not development.
Implementation only = code, HTML/CSS, or building a page from supplied designs.
Design and implementation = the customer explicitly asks the studio for both.
Unspecified = the decision is open or the message only describes materials, page contents, colours or devices.
Select an allowed answer and return the supplied message_id.`;

// Keep supplied material as a reference (a later "по ним" may refer to it).
// Work undertaken by the client is outside the studio's assignment.
const supplied =
  /\b(?:ready|approved|finali[sz]ed|already (?:have|designed|prepared)|supplied|provided)\b|(?:у нас|у клиента)\s+(?:уже\s+)?(?:есть|готов)|согласован|утвержд[её]н|уже\s+лежа[тл]|готов[ыао]?\s*(?:[.!?,;]|$)/iu;
const clientWork =
  /\b(?:our (?:team|developer|designer|artist)|in.house|ourselves)\b|(?:наш[аиуе]й?|сво[яию]й?)\s+команд|(?:сделаем|делаем|сверстаем|напишем|бер[её]м|выполним)\s+(?:сами|на себя)/iu;
const addressed =
  /\b(?:we (?:only )?need you|please|your (?:studio|team)|we want you)\b|(?:от|у)\s+(?:вас|студии|агентства)|(?:вам|студии|агентству)\s+поруч|заказыва|поручаем|нуж(?:на|но|ен|ны)|требуется|сверстайте|соберите|нарисуйте|создайте|превратите|подготовьте|реализуйте|доработайте/iu;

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
      ? `Client message: ${relevant.join(" ")}\nClassify the studio assignment: ${request}`
      : request || text;
  return { request, input };
}

// This checks the kind of work evidenced in the selected request. Assignment
// and the decision between one or both stages belong to the live classifier.
export function supportsWork(value: WorkChoice, request: string) {
  const design =
    /дизайн|(?:нарис|отрис)[\p{L}]*\s+(?:[\p{L}-]+\s+){0,2}(?:макет|эскиз|прототип|интерфейс|страниц|сайт|экран|лендинг)|спроектир|проектирован|визуальн|прототипир|(?:разработ|созда)[\p{L}]*\s+(?:график|макет|концепц)|\bdesign(?:ing)?\b|visual concept|draw (?:the )?mockups/iu.test(
      request,
    );
  const markup =
    /turn .{0,35}into a (?:working|live) (?:web ?page|website|site)|в[её]рст|верста|\b(?:build|implement(?:ation)?|develop(?:ment)?|coding|code|code-only|html|css)\b|фронтенд|frontend|код(?:иров|инг|ить|е|ом|(?!\p{L}))|программир|реализ[\p{L}]*\s+(?:сайт|страниц)|(?:соб(?:[ие]р|р)|преврат|ожив|работающ)[\p{L}\s-]{0,40}(?:страниц|сайт|макет|браузер)/iu.test(
      request,
    );
  switch (value) {
    case "Design only":
      return design;
    case "Implementation only":
      return markup;
    case "Design and implementation":
      return design && markup;
    case openWork:
      return false;
  }
}
