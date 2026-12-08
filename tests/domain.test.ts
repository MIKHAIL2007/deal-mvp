import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "deal-unit-"));
process.env.DEAL_DB = join(dir, "unit.sqlite");
const { db, createRoom, room, share, roleView, estimate, atomic, one } =
  await import("../server/data");
const { command } = await import("../server/orders");
const { context, validate } = await import("../server/model");
after(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});
test("Диапазон в центах и отсутствие аналогов", () => {
  const v = roleView(createRoom(), "studio"),
    examples = v.studio!.examples;
  assert.deepEqual(
    estimate(
      { work: "Design only", formats: "Mobile and desktop layouts" },
      examples,
      5000,
    ).range,
    [20000, 30000],
  );
  assert.equal(
    estimate({ work: "Implementation only" }, examples, 5000).range,
    null,
  );
});
test("Снимок разрешений и контекст модели", () => {
  const run = createRoom(),
    id = atomic(() =>
      share(room(run), "client", "Нужен сайт курса.", ["light"]),
    );
  const client = roleView(run, "client"),
    studio = roleView(run, "studio");
  const ctx = context(room(run), client.messages.find((m) => m.id === id)!);
  for (const payload of [studio, ctx]) {
    const raw = JSON.stringify(payload);
    for (const m of client.client!.memories) assert.ok(!raw.includes(m.quote));
    assert.ok(!raw.includes("No animation"));
  }
  assert.deepEqual(
    ctx.preferences.map((p) => ({ ...p })),
    [{ id: "light", label: "I usually prefer a light background" }],
  );
  assert.equal(client.studio, undefined);
  const valid = {
    message_id: id,
    changes: [],
    question: "Какие форматы нужны?",
  };
  assert.doesNotThrow(() => validate(valid, ctx));
  for (const c of [
    { field: "cents", value: "200", quote: "сайт" },
    { field: "formats", value: "4K", quote: "сайт" },
    { field: "formats", value: "Mobile layout", quote: "смартфон" },
  ])
    assert.throws(() => validate({ ...valid, changes: [c] }, ctx));
  assert.throws(() =>
    validate({ ...valid, message_id: "другая реплика" }, ctx),
  );
});
test("Роли, конфликт черновика, неизменяемые предложения и одно принятие", () => {
  const run = createRoom();
  atomic(() => share(room(run), "client", "Дизайн для курса.", []));
  const cmd = (role: "client" | "studio", act: string, input: unknown) =>
    atomic(() => command(room(run), role, act, input));
  const data = {
    scope: "Первый макет",
    due: "2026-12-11",
    cents: 27399,
    briefVersion: 1,
    draftRevision: 0,
    offerVersion: 0,
  };
  assert.throws(() => cmd("client", "send", data));
  assert.throws(() => cmd("studio", "send", { ...data, due: "2026-02-31" }));
  cmd("studio", "draft", data);
  assert.throws(() => cmd("studio", "send", data));
  cmd("studio", "send", { ...data, draftRevision: 1 });
  cmd("studio", "send", {
    ...data,
    scope: "Два макета",
    draftRevision: 2,
    offerVersion: 1,
    cents: 27500,
  });
  assert.throws(() => cmd("studio", "accept", { version: 2 }));
  assert.throws(() => cmd("client", "accept", { version: 1 }));
  cmd("client", "accept", { version: 2 });
  cmd("client", "accept", { version: 2 });
  assert.equal(
    one<{ n: number }>("SELECT count(*) n FROM acceptances WHERE run=?", run)
      ?.n,
    1,
  );
  assert.equal(
    one<{ cents: number }>(
      "SELECT cents FROM offers WHERE run=? AND version=1",
      run,
    )?.cents,
    27399,
  );
  assert.equal(roleView(run, "client").offer?.cents, 27500);
});
test("A revised brief requires a new proposal even when the price stays the same", () => {
  const run = createRoom();
  const id = atomic(() =>
    share(room(run), "client", "Для запуска нужна тёмная тема.", []),
  );
  const terms = {
    scope: "Первый экран",
    cents: 10000,
    due: "2026-12-11",
    briefVersion: 1,
    draftRevision: 0,
    offerVersion: 0,
  };
  atomic(() => command(room(run), "studio", "send", terms));
  const patch = crypto.randomUUID();
  db.prepare(
    "INSERT INTO analyses(id,run,messageId,base,mode,status,model,changes) VALUES(?,?,?,1,'fixture','suggested','unit',?)",
  ).run(
    patch,
    run,
    id,
    JSON.stringify([{ field: "theme", value: "Dark", quote: "тёмная тема" }]),
  );
  atomic(() => command(room(run), "studio", "apply", { id: patch }));
  assert.throws(
    () => atomic(() => command(room(run), "client", "accept", { version: 1 })),
    { status: 409 },
  );
  for (const role of ["studio", "client"] as const) {
    const v = roleView(run, role);
    assert.equal(v.offer!.scope, terms.scope);
    assert.equal(v.offer!.briefVersion, 1);
    assert.equal(v.accepted, null);
  }
  atomic(() => command(room(run), "studio", "send", {
    ...terms, scope: "Тёмный первый экран", briefVersion: 2, draftRevision: 1, offerVersion: 1,
  }));
  atomic(() => command(room(run), "client", "accept", { version: 2 }));
  for (const role of ["studio", "client"] as const) {
    const v = roleView(run, role);
    assert.deepEqual(v.brief, { theme: "Dark" });
    assert.deepEqual(v.acceptedBrief, v.brief);
    assert.equal(v.offer!.briefVersion, 2);
    assert.equal(v.offer!.cents, terms.cents);
    assert.equal(v.version, 2);
  }
});
test("Проверка формата требует выбранного целевого устройства в цитате", () => {
  function check(text: string, value: string, previous?: string, quote = text) {
    return validate(
      {
        message_id: "m",
        changes: [{ field: "formats", value, quote }],
        question: "",
      },
      {
        message: { id: "m", text },
        previous_question: null,
        brief: previous ? { formats: previous } : {},
        preferences: [],
      },
      { phone: "unspecified", desktop: "requested layout" },
    );
  }
  assert.throws(() =>
    check("В шапке страницы нужно расписание.", "Desktop layout"),
  );
  assert.throws(() =>
    check("Нужна версия для ноутбука.", "Mobile and desktop layouts"),
  );
  assert.doesNotThrow(() =>
    check(
      "Добавьте вариант для ноутбука.",
      "Mobile and desktop layouts",
      "Mobile layout",
    ),
  );
  assert.throws(() =>
    check("На обложке будет нарисован ноутбук.", "Desktop layout"),
  );
  assert.throws(() =>
    check("На макете для телефона нарисуйте ноутбук.", "Desktop layout"),
  );
  assert.throws(() =>
    check(
      "На обложке будет нарисован ноутбук.",
      "Desktop layout",
      undefined,
      "ноутбук",
    ),
  );
  assert.throws(() =>
    check(
      "На макете для ноутбука покажите фото старого ноутбука.",
      "Desktop layout",
      undefined,
      "старого ноутбука",
    ),
  );
  assert.doesNotThrow(() =>
    check("Добавьте фото телефона и компьютерную версию.", "Desktop layout"),
  );
  const catalog = "Разместите снимок нового телефона и ноутбука.";
  for (const before of [
    undefined,
    "Mobile layout",
    "Mobile and desktop layouts",
  ]) {
    assert.throws(() => check(catalog, "Desktop layout", before));
    assert.throws(() => check(catalog, "Desktop layout", before, "ноутбука"));
  }
  assert.doesNotThrow(() =>
    check("На макете для ноутбука покажите фото ноутбука.", "Desktop layout"),
  );
});
test("Изображённое или исключённое устройство не может стать форматом через наследование", async () => {
  const { groundedFormat } = await import("../server/formats");
  const text =
    "В каталоге представлены телефоны. Подготовьте версию для ноутбука.";
  const roles = { phone: "page content", desktop: "requested layout" } as const;
  assert.ok(groundedFormat("Desktop layout", text, text, undefined, roles));
  assert.equal(
    groundedFormat("Mobile and desktop layouts", text, text, undefined, roles),
    false,
  );
  assert.equal(
    groundedFormat("Desktop layout", text, text, "Mobile and desktop layouts", {
      phone: "page content",
      desktop: "unspecified",
    }),
    false,
  );
  assert.equal(
    groundedFormat("Mobile and desktop layouts", text, text, "Mobile layout", {
      phone: "excluded layout",
      desktop: "requested layout",
    }),
    false,
  );
});
test("A shared layout noun grounds both device roles in the actual quoted span", async () => {
  const { formatSource, groundedFormat, hasLayoutBasis } = await import(
    "../server/formats"
  );
  const both = "Mobile and desktop layouts";
  const requested = {
    phone: "requested layout",
    desktop: "requested layout",
  } as const;
  for (const phrase of [
    "mobile and desktop layouts",
    "desktop and mobile versions",
    "smartphone and laptop mockups",
    "layouts for both mobile and desktop",
  ]) {
    assert.ok(hasLayoutBasis(phrase, "phone"));
    assert.ok(hasLayoutBasis(phrase, "desktop"));
    const text = "Please include " + phrase + ".";
    assert.ok(groundedFormat(both, phrase, text, undefined, requested));
    assert.equal(
      groundedFormat(both, "and", text, undefined, requested),
      false,
    );
  }
  for (const phrase of [
    "mobile and desktop",
    "mobile or desktop layouts",
    "mobile, but only desktop layouts",
  ]) {
    assert.equal(
      groundedFormat(both, phrase, phrase, undefined, requested),
      false,
    );
  }
  const coordinated = "Please include mobile and desktop layouts.";
  assert.equal(
    groundedFormat(
      both,
      "mobile and desktop",
      coordinated,
      undefined,
      requested,
    ),
    false,
  );
  for (const role of ["excluded layout", "undecided"] as const) {
    assert.equal(
      groundedFormat(both, coordinated, coordinated, undefined, {
        ...requested,
        phone: role,
      }),
      false,
    );
  }
  const picture = "a photo of a phone and a desktop computer";
  const text = "For the mobile layout, include " + picture + ".";
  const source = formatSource(text);
  assert.deepEqual(source.content, [picture.slice(2)]);
  assert.equal(source.layoutText.length, text.length);
  assert.ok(hasLayoutBasis(source.layoutText, "phone"));
  assert.equal(hasLayoutBasis(source.layoutText, "desktop"), false);
  assert.equal(
    groundedFormat(both, picture, text, undefined, requested),
    false,
  );
  const photographedLayouts = "Show a picture of mobile and desktop layouts.";
  assert.equal(
    groundedFormat(
      both,
      photographedLayouts,
      photographedLayouts,
      undefined,
      requested,
    ),
    false,
  );
});
test("A photo stops before a separately ordered layout and keeps source offsets", async () => {
  const { formatSource, groundedFormat } = await import("../server/formats");
  for (const [photo, separator, layout, target] of [
    ["photo of a phone", " and a ", "desktop layout", "desktop"],
    ["photo of a laptop", " and a ", "mobile layout", "phone"],
    ["picture of a mobile phone", " and ", "desktop mockups", "desktop"],
    [
      "image of a phone and a desktop computer",
      " and a ",
      "mobile version",
      "phone",
    ],
  ] as const) {
    const text = "📁 Please include a " + photo + separator + layout + ".";
    const { layoutText, content } = formatSource(text);
    assert.deepEqual(content, [photo]);
    assert.equal(layoutText.length, text.length);
    assert.equal(layoutText.indexOf(layout), text.indexOf(layout));
    const roles = {
      phone: "page content",
      desktop: "page content",
      [target]: "requested layout",
    } as const;
    const value = target === "desktop" ? "Desktop layout" : "Mobile layout";
    assert.ok(groundedFormat(value, layout, text, undefined, roles));
    assert.equal(groundedFormat(value, photo, text, undefined, roles), false);
  }
  for (const photo of [
    "photo of a phone and a desktop computer",
    "photo of mobile and desktop",
  ]) {
    const text =
      "Include a " +
      photo +
      (photo.endsWith("desktop") ? " layouts." : " in the header.");
    assert.deepEqual(formatSource(text).content, [photo]);
  }
});
test("Черновик использует подтверждённую замену и сохраняет редакцию менеджера", async () => {
  const { defaultTerms } = await import("../src/offers");
  const run = createRoom(),
    request = "Страница выставки. Нужен макет для компьютера.";
  const opening = atomic(() => share(room(run), "client", request, []));
  const v = roleView(run, "studio");
  v.analyses.push({
    id: "old",
    messageId: opening,
    base: 1,
    mode: "live",
    status: "applied",
    changes: [{ field: "formats", value: "Desktop layout", quote: request }],
    question: "",
    error: "",
    model: "unit",
  });
  v.brief = { formats: "Desktop layout" };
  assert.ok(defaultTerms(v).scope.includes(request));
  v.analyses.push({
    ...v.analyses[0],
    id: "new",
    messageId: "update",
    base: 2,
    changes: [
      { field: "formats", value: "Mobile layout", quote: "Только смартфон." },
    ],
  });
  v.brief = { formats: "Mobile layout" };
  const draft = defaultTerms(v);
  assert.match(draft.scope, /mobile/i);
  assert.doesNotMatch(draft.scope, /desktop|animation/i);
  v.studio!.draft = { ...draft, scope: "Редакция менеджера" };
  assert.equal(defaultTerms(v).scope, "Редакция менеджера");
});

test("Proposal scope uses the shared animation wording and confirmed motion", async () => {
  const { defaultTerms } = await import("../src/offers");
  const v = roleView(createRoom(), "studio");
  v.brief = { theme: "Dark" };
  v.shared = [{ id: "still", label: "Gentle animation is welcome" }];
  assert.equal(defaultTerms(v).scope, "Dark theme.");
  v.shared = [];
  assert.equal(defaultTerms(v).scope, "Dark theme.");
  for (const label of ["No animation", "Без анимации", "NO ANIMATION."]) {
    v.shared = [{ id: "other-record", label }];
    assert.equal(defaultTerms(v).scope, "Dark theme. No animation.");
  }
  v.brief.motion = "Include animation";
  assert.equal(defaultTerms(v).scope, "Dark theme. Include animation.");
});

test("Поручение студии сохраняет заказанные этапы и отделяет работу клиента", async () => {
  const { workContext, supportsWork } = await import("../server/work");
  const input = "Вёрстку сделает наша команда. Спроектируйте внешний вид.";
  assert.equal(workContext(input).request, "Спроектируйте внешний вид.");
  assert.equal(supportsWork("Design only", workContext(input).request), true);
  assert.equal(
    supportsWork("Design and implementation", workContext(input).request),
    false,
  );
  assert.equal(workContext("Дизайн готов.").request, "");
  assert.equal(
    supportsWork("Design only", "На обложке будет нарисован ноутбук."),
    false,
  );
  const material = workContext(
    "Эскизы утверждены. Превратите их в работающую страницу.",
  );
  assert.ok(material.input.includes("Эскизы утверждены."));
  assert.equal(material.request, "Превратите их в работающую страницу.");
  const commission = "Сверстайте страницу по макетам нашей команды.";
  assert.equal(workContext(commission).request, commission);
  assert.equal(supportsWork("Implementation only", commission), true);
  assert.equal(supportsWork("Design only", "Нужен макет для ноутбука."), false);
  assert.equal(
    supportsWork(
      "Design and implementation",
      "Нарисуйте макеты. Затем соберите сайт.",
    ),
    true,
  );
});

test("Тема требует текущего выбора для страницы; лишняя тема не блокирует состав работ", () => {
  const request = "Макеты готовы. Сверстайте страницу.";
  const ctx = {
    message: { id: "m", text: request },
    previous_question: null,
    brief: {},
    preferences: [
      { id: "light" as const, label: "I usually prefer a light background" },
    ],
  };
  const proposal = (themeText: string, value: string) => {
    const text = themeText ? request + " " + themeText : request;
    return validate(
      {
        message_id: "m",
        question: "",
        changes: [
          { field: "theme", value, quote: text },
          {
            field: "work",
            value: "Implementation only",
            quote: "Сверстайте страницу.",
          },
        ],
      },
      { ...ctx, message: { id: "m", text } },
    ).changes;
  };
  assert.deepEqual(proposal("", "Light"), [
    {
      field: "work",
      value: "Implementation only",
      quote: "Сверстайте страницу.",
    },
  ]);
  for (const text of [
    "",
    "На странице покажите тёмный снимок.",
    "Обычно выбираю тёмную тему, но пока не решил.",
  ]) {
    assert.deepEqual(
      proposal(text, "Dark").map((c) => c.field),
      ["work"],
    );
  }
  assert.equal(
    proposal(
      "Обычно выбираю светлый фон, но сайту нужна тёмная тема.",
      "Dark",
    )[0].field,
    "theme",
  );
  assert.deepEqual(
    proposal("В архиве лежит макет со светлым фоном.", "Light").map(
      (c) => c.field,
    ),
    ["work"],
  );
  assert.deepEqual(
    proposal("Для сайта нужна не светлая тема.", "Light").map((c) => c.field),
    ["work"],
  );
  assert.equal(
    proposal("Сделайте тёмную тему и добавьте фотографию.", "Dark")[0].field,
    "theme",
  );
  assert.equal(
    proposal("Поменяйте фон всей страницы на тёмный", "Dark")[0].field,
    "theme",
  );
  assert.deepEqual(
    proposal("Нужна только светлая тема.", "Dark").map((c) => c.field),
    ["work"],
  );
});

test("Theme evidence distinguishes page styling from the contents of a photograph", async () => {
  const { themeBasis } = await import("../server/theme");
  for (const [text, colour] of [
    ["Use a dark theme for the entire page with the concert photos.", "Dark"],
    [
      "Use a light palette for the website featuring rehearsal pictures.",
      "Light",
    ],
    ["Сделайте тёмную тему для всей страницы с фотографиями концерта.", "Dark"],
  ])
    assert.equal(themeBasis(text, colour), text);

  for (const text of [
    "Add a photo of a dark laptop to the hero section.",
    "Use a dark background for the concert photo on the entire page.",
    "Give the header of the page with concert photos a dark background.",
    "Use a dark theme for a poster on the entire page with concert photos.",
    "Give the photo a dark background for the entire page with the timetable.",
    "Use the page with a photograph of a dark theme as the reference.",
    "Use a light theme for the page with a dark concert photo.",
    "I usually use a dark theme for the page with concert photos.",
    "Should we use a dark theme for the page with concert photos?",
  ])
    assert.equal(themeBasis(text, "Dark"), undefined, text);
});

test("Отправленный вопрос привязан к источнику и выдерживает повтор из другой вкладки", () => {
  const run = createRoom(),
    other = createRoom();
  const incoming = atomic(() =>
    share(room(run), "client", "Формат выберем завтра.", []),
  );
  const otherMessage = atomic(() =>
    share(room(other), "client", "Ещё думаем.", []),
  );
  const decision = crypto.randomUUID();
  db.prepare(
    "INSERT INTO analyses(id,run,messageId,base,mode,status,model,question) VALUES(?,?,?,1,'live','suggested','unit',?)",
  ).run(decision, run, incoming, "Какой экран нужен?");
  const post = (role: "studio" | "client", body: string, sources: string[]) =>
    atomic(() => command(room(run), role, "question", { body, sources }));
  const body = "  Уточните размер\nи пришлите ссылку.  ";
  assert.throws(() => post("client", body, ["initial"]));
  assert.throws(() => post("studio", body, ["initial", otherMessage]));
  assert.throws(() => post("studio", "  ", ["initial"]));
  assert.equal(roleView(run, "studio").messages.length, 1);
  assert.deepEqual(
    roleView(run, "studio").studio!.questions.map((q) => q.source),
    ["initial", incoming],
  );
  const first = post("studio", body, ["initial", incoming]);
  assert.deepEqual(post("studio", body, [incoming, "initial"]), first);
  assert.throws(() => post("studio", "Новая редакция", ["initial"]));
  const view = roleView(run, "studio"),
    message = view.messages.at(-1)!;
  assert.equal(message.body, body);
  assert.equal(message.role, "studio");
  assert.equal(view.messages.length, 2);
  assert.equal(view.version, 1);
  assert.deepEqual(view.brief, {});
  assert.deepEqual(view.studio!.questions, []);
  assert.equal(view.analyses.length, 1);
  assert.equal(roleView(run, "client").analyses[0].question, "");
  assert.throws(() =>
    atomic(() =>
      command(room(run), "studio", "analyze", { messageId: message.id }),
    ),
  );
  assert.equal(
    roleView(other, "studio").studio!.questions[0].source,
    "initial",
  );
  const replyId = crypto.randomUUID();
  db.prepare(
    "INSERT INTO messages(id,run,role,body,time) VALUES(?,?,'client','Сейчас пришлю',?)",
  ).run(replyId, run, new Date().toISOString());
  const reply = roleView(run, "client").messages.at(-1)!;
  assert.equal(context(room(run), reply).previous_question, body);

  db.prepare(
    "INSERT INTO analyses(id,run,messageId,base,mode,status,model,question) VALUES(?,?,?,1,'live','suggested','unit',?)",
  ).run(crypto.randomUUID(), run, incoming, "Какой экран нужен?");
  assert.deepEqual(roleView(run, "studio").studio!.questions, []);
});

test("Legacy orders preserve authored text and can apply a pending pre-English change", () => {
  const run = createRoom();
  const request = "Для курса нужен дизайн. Без  изменений в этой цитате.";
  const messageId = atomic(() => share(room(run), "client", request, []));
  const fields = JSON.stringify({
    work: "Только дизайн",
    formats: "Телефон и компьютер",
  });
  db.prepare("UPDATE briefs SET fields=? WHERE run=? AND version=1").run(
    fields,
    run,
  );
  const oldExamples = [4, 6].map((hours) => ({
    title: "Старый проект " + hours,
    note: "Текст исполнителя",
    hours,
    work: "Только дизайн",
    formats: "Телефон и компьютер",
  }));
  db.prepare("UPDATE studio_memory SET payload=? WHERE run=?").run(
    JSON.stringify(oldExamples),
    run,
  );
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO analyses(id,run,messageId,base,mode,status,model,changes) VALUES(?,?,?,1,'live','suggested','legacy',?)",
  ).run(
    id,
    run,
    messageId,
    JSON.stringify([
      { field: "theme", value: "Светлая", quote: "Без  изменений" },
    ]),
  );
  const cmd = (role: "studio" | "client", action: string, input: unknown) =>
    atomic(() => command(room(run), role, action, input));
  const studio = roleView(run, "studio").studio!;
  assert.deepEqual(studio.range, [20000, 30000]);
  assert.equal(studio.matches[0].title, oldExamples[0].title);
  const scope = "Согласовано — два макета.\nФормулировка  клиента.";
  cmd("studio", "send", {
    scope,
    due: "2026-12-11",
    cents: 27500,
    briefVersion: 1,
    draftRevision: 0,
    offerVersion: 0,
  });
  cmd("studio", "apply", { id });
  // Releases through 024 allowed acceptance after the brief changed.
  db.prepare("INSERT INTO acceptances VALUES(?,1)").run(run);
  db.prepare("UPDATE rooms SET stage='accepted' WHERE run=?").run(run);
  cmd("client", "accept", { version: 1 });
  for (const role of ["studio", "client"] as const) {
    const view = roleView(run, role);
    assert.deepEqual(view.acceptedBrief, {
      work: "Design only",
      formats: "Mobile and desktop layouts",
    });
    assert.deepEqual(view.brief, { ...view.acceptedBrief, theme: "Light" });
    assert.deepEqual(view.analyses[0].changes, [
      { field: "theme", value: "Light", quote: "Без  изменений" },
    ]);
    assert.equal(view.messages[0].body, request);
    assert.equal(view.offer!.scope, scope);
    assert.equal(view.version, 2);
    assert.equal(view.offer!.briefVersion, 1);
  }
  assert.equal(
    one<{ fields: string }>(
      "SELECT fields FROM briefs WHERE run=? AND version=1",
      run,
    )!.fields,
    fields,
  );
});

test("Mira's accepted proposal records a price without inventing a passport budget", () => {
  const parent = createRoom(undefined, undefined, "mira");
  const config = {
    clientId: "mira", studioId: "forma", setting: "personal", category: "web",
    description: "Exhibition site",
  } as const;
  const first = createRoom(parent, config);
  assert.ok(!("budget" in roleView(first, "client").client!));
  atomic(() => share(room(first), "client", config.description, []));
  atomic(() => command(room(first), "studio", "send", {
    scope: "Exhibition site", due: "2027-01-20", cents: 27500,
    briefVersion: 1, draftRevision: 0, offerVersion: 0,
  }));
  atomic(() => command(room(first), "client", "accept", { version: 1 }));
  assert.equal(roleView(first, "client").offer!.cents, 27500);
  assert.ok(!("budget" in roleView(first, "client").client!));
  for (const setting of ["personal", "corporate"] as const) {
    const next = createRoom(first, { ...config, studioId: "meridian", setting });
    const passport = roleView(next, "client").client!;
    assert.ok(!("budget" in passport));
    assert.deepEqual(passport.history, setting === "personal" ? [config.description] : []);
    assert.equal(passport.returningPassport, setting === "personal");
  }
});

test("Passport consent is a per-studio snapshot, isolated by category, context and demo", async () => {
  const { addPreference, editPreference } = await import(
    "../server/project-store"
  );
  const parent = createRoom(),
    config = {
      clientId: "mira",
      studioId: "forma",
      setting: "personal",
      category: "web",
      description: "Exhibition site",
    } as const;
  const first = createRoom(parent, config);
  addPreference(
    first,
    "Prefer wide margins",
    "Museum stylebook",
    "Give the text room to breathe.",
    "Passport",
    "spacing",
  );
  atomic(() => share(room(first), "client", config.description, ["spacing"]));
  const second = createRoom(first, { ...config, studioId: "meridian" });
  editPreference(second, "spacing", "Prefer generous margins");
  assert.equal(
    roleView(first, "studio").shared[0].label,
    "Prefer wide margins",
  );
  assert.equal(
    roleView(second, "client").client!.memories[0].label,
    "Prefer generous margins",
  );
  for (const other of [
    createRoom(first, { ...config, setting: "corporate" }),
    createRoom(first, { ...config, clientId: "leo" }),
    createRoom(first, { ...config, category: "video", studioId: "splice" }),
    createRoom(createRoom(), config),
  ]) {
    assert.deepEqual(roleView(other, "client").client!.memories, []);
    assert.throws(() =>
      atomic(() => share(room(other), "client", "Project", ["spacing"])),
    );
    assert.equal(room(other).version, 0);
  }
  editPreference(second, "spacing");
  assert.equal(
    roleView(first, "studio").shared[0].label,
    "Prefer wide margins",
  );
});
test("A single decision prices its brief version once at the studio's rate", async () => {
  const { decide } = await import("../server/model");
  const { write } = await import("../server/data");
  const parent = createRoom();
  for (const [studioId, rate] of [
    ["splice", 6000],
    ["meridian", 8000],
  ] as const) {
    const run = createRoom(parent, {
      clientId: "mira",
      studioId,
      setting: "personal",
      category: "video",
      description: "Film",
    });
    const msg = atomic(() =>
      share(room(run), "client", "A 30-second cut with captions.", []),
    );
    const changes = [
      { field: "duration", value: "30 seconds", quote: "30-second" },
      { field: "captions", value: "Include captions", quote: "with captions" },
    ];
    const id = crypto.randomUUID();
    write(
      "INSERT INTO analyses(id,run,messageId,base,mode,status,model,changes) VALUES(?,?,?,1,'live','suggested','unit',?)",
      id,
      run,
      msg,
      JSON.stringify(changes),
    );
    const view = roleView(run, "client");
    assert.deepEqual(view.analyses[0].preview!.after, [4 * rate, 5 * rate]);
    assert.deepEqual(view.costs, []);
    for (let i = 0; i < 2; i++)
      atomic(() => decide(room(run), "studio", id, true));
    const v = roleView(run, "client");
    assert.equal(v.version, 2);
    assert.equal(v.costs!.length, 1);
    assert.deepEqual(v.costs![0].after, [4 * rate, 5 * rate]);
    assert.equal(v.costs![0].afterMessage, msg);
    assert.deepEqual(v.costs, roleView(run, "studio").costs);
  }
});

test("Approval belongs to the counterpart, current analysis and original message", async () => {
  const { addMessage, write } = await import("../server/data");
  const run = createRoom();
  const msg = atomic(() => share(room(run), "client", "Use a dark theme.", []));
  function suggestion() {
    const id = crypto.randomUUID();
    write(
      "INSERT INTO analyses(id,run,messageId,base,mode,status,model,changes) VALUES(?,?,?,1,'live','suggested','unit',?)",
      id,
      run,
      msg,
      JSON.stringify([{ field: "theme", value: "Dark", quote: "dark theme" }]),
    );
    return id;
  }
  const old = suggestion(),
    current = suggestion();
  function decision(id: string, role: "studio" | "client", action: string) {
    return atomic(() => command(room(run), role, action, { id }));
  }
  assert.throws(() => decision(old, "studio", "approve"), /newer analysis/);
  for (const action of ["approve", "decline", "apply"])
    assert.throws(
      () => decision(current, "client", action),
      /other participant/,
    );
  atomic(() => addMessage(room(run), "studio", "Thank you."));
  decision(current, "studio", "approve");
  decision(current, "studio", "apply");
  assert.throws(
    () => decision(current, "studio", "decline"),
    /already has a decision/,
  );
  const view = roleView(run, "client");
  assert.equal(view.version, 2);
  assert.deepEqual(
    view.costs?.map((c) => c.afterMessage),
    [msg],
  );
  assert.equal(view.analyses[1].decidedBy, "studio");
  // A pre-023 applied analysis has no attributed counterpart decision.
  write("DELETE FROM review_decisions WHERE analysisId=?", current);
  assert.equal(roleView(run, "studio").analyses[1].decidedBy, null);
});

test("A client workspace owns its child projects and starts an independent demo", async () => {
  const { newProject } = await import("../server/passport");
  const { addPreference } = await import("../server/project-store");
  const home = createRoom(undefined, undefined, "mira");
  const config = {
    clientId: "mira", studioId: "forma", category: "web",
    description: "Design a gallery website", setting: "personal",
  } as const;
  assert.equal(roleView(home, "client").client!.homeOwner, "mira");
  assert.deepEqual(roleView(home, "client").client!.memories, []);
  assert.throws(() => share(room(home), "client", config.description, []));
  const first = newProject(room(home), config).run;
  addPreference(first, "Spacious layout", "My notebook", "Leave room around each work.", "Passport");
  for (const parent of [home, first]) {
    assert.throws(() => newProject(room(parent), { ...config, clientId: "leo" }), { status: 403 });
  }
  const next = newProject(room(first), { ...config, studioId: "meridian" }).run;
  assert.equal(roleView(next, "client").client!.memories[0].label, "Spacious layout");
  assert.equal(roleView(next, "studio").participants!.studioId, "meridian");
  const separate = newProject(room(createRoom(undefined, undefined, "mira")), config).run;
  assert.deepEqual(roleView(separate, "client").client!.memories, []);
});

test("The client can edit a private passport before opening any order", async () => {
  const { editEntry, newProject } = await import("../server/passport");
  const home = createRoom(undefined, undefined, "anna");
  const scope = { setting: "personal", category: "web" } as const;
  const section = roleView(home, "client").client!.sections!.find(s => s.setting === scope.setting && s.category === scope.category)!;
  assert.equal(section.memories.length, 2);
  assert.equal(roleView(home, "client").client!.hasProjects, false);
  assert.equal(roleView(home, "studio").client, undefined);
  const preference = { scope, id: "still", label: "Gentle motion" };
  assert.throws(() => editEntry(room(home), { ...preference, scope: { ...scope, setting: "corporate" } }), { status: 404 });
  editEntry(room(home), preference);
  editEntry(room(home), { scope, id: "light", label: null });
  const first = newProject(room(home), { ...scope, clientId: "anna", studioId: "forma", description: "Design a website" }).run;
  assert.equal(roleView(first, "client").client!.passportHome, home);
  assert.deepEqual(roleView(first, "client").client!.memories.map(m => m.label), ["Gentle motion"]);
  assert.deepEqual(roleView(first, "studio").shared, []);
});
