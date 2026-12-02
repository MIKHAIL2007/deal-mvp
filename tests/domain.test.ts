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
      { work: "Только дизайн", formats: "Телефон и компьютер" },
      examples,
      5000,
    ).range,
    [20000, 30000],
  );
  assert.equal(
    estimate({ work: "Только вёрстка" }, examples, 5000).range,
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
    assert.ok(!raw.includes("Без анимации"));
  }
  assert.deepEqual(
    ctx.preferences.map((p) => ({ ...p })),
    [{ id: "light", label: "Обычно выбираю светлый фон" }],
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
    { field: "formats", value: "Телефон", quote: "смартфон" },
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
test("После изменения брифа согласование сохраняет отправленные условия и исходный бриф", () => {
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
    JSON.stringify([{ field: "theme", value: "Тёмная", quote: "тёмная тема" }]),
  );
  atomic(() => command(room(run), "client", "apply", { id: patch }));
  atomic(() => command(room(run), "client", "accept", { version: 1 }));
  for (const role of ["studio", "client"] as const) {
    const v = roleView(run, role);
    assert.deepEqual(v.brief, { theme: "Тёмная" });
    assert.deepEqual(v.acceptedBrief, {});
    assert.equal(v.offer!.briefVersion, 1);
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
  assert.throws(() => check("В шапке страницы нужно расписание.", "Компьютер"));
  assert.throws(() =>
    check("Нужна версия для ноутбука.", "Телефон и компьютер"),
  );
  assert.doesNotThrow(() =>
    check("Добавьте вариант для ноутбука.", "Телефон и компьютер", "Телефон"),
  );
  assert.throws(() =>
    check("На обложке будет нарисован ноутбук.", "Компьютер"),
  );
  assert.throws(() =>
    check("На макете для телефона нарисуйте ноутбук.", "Компьютер"),
  );
  assert.throws(() =>
    check(
      "На обложке будет нарисован ноутбук.",
      "Компьютер",
      undefined,
      "ноутбук",
    ),
  );
  assert.throws(() =>
    check(
      "На макете для ноутбука покажите фото старого ноутбука.",
      "Компьютер",
      undefined,
      "старого ноутбука",
    ),
  );
  assert.doesNotThrow(() =>
    check("Добавьте фото телефона и компьютерную версию.", "Компьютер"),
  );
  const catalog = "Разместите снимок нового телефона и ноутбука.";
  for (const before of [undefined, "Телефон", "Телефон и компьютер"]) {
    assert.throws(() => check(catalog, "Компьютер", before));
    assert.throws(() => check(catalog, "Компьютер", before, "ноутбука"));
  }
  assert.doesNotThrow(() =>
    check("На макете для ноутбука покажите фото ноутбука.", "Компьютер"),
  );
});
test("Изображённое или исключённое устройство не может стать форматом через наследование", async () => {
  const { groundedFormat } = await import("../server/formats");
  const text =
    "В каталоге представлены телефоны. Подготовьте версию для ноутбука.";
  const roles = { phone: "page content", desktop: "requested layout" } as const;
  assert.ok(groundedFormat("Компьютер", text, text, undefined, roles));
  assert.equal(
    groundedFormat("Телефон и компьютер", text, text, undefined, roles),
    false,
  );
  assert.equal(
    groundedFormat("Компьютер", text, text, "Телефон и компьютер", {
      phone: "page content",
      desktop: "unspecified",
    }),
    false,
  );
  assert.equal(
    groundedFormat("Телефон и компьютер", text, text, "Телефон", {
      phone: "excluded layout",
      desktop: "requested layout",
    }),
    false,
  );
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
    changes: [{ field: "formats", value: "Компьютер", quote: request }],
    question: "",
    error: "",
    model: "unit",
  });
  v.brief = { formats: "Компьютер" };
  assert.ok(defaultTerms(v).scope.includes(request));
  v.analyses.push({
    ...v.analyses[0],
    id: "new",
    messageId: "update",
    base: 2,
    changes: [
      { field: "formats", value: "Телефон", quote: "Только смартфон." },
    ],
  });
  v.brief = { formats: "Телефон" };
  const draft = defaultTerms(v);
  assert.match(draft.scope, /телефон/i);
  assert.doesNotMatch(draft.scope, /компьютер|анимаци/i);
  v.studio!.draft = { ...draft, scope: "Редакция менеджера" };
  assert.equal(defaultTerms(v).scope, "Редакция менеджера");
});

test("Поручение студии сохраняет заказанные этапы и отделяет работу клиента", async () => {
  const { workContext, supportsWork } = await import("../server/work");
  const input = "Вёрстку сделает наша команда. Спроектируйте внешний вид.";
  assert.equal(workContext(input).request, "Спроектируйте внешний вид.");
  assert.equal(supportsWork("Только дизайн", workContext(input).request), true);
  assert.equal(
    supportsWork("Дизайн и вёрстка", workContext(input).request),
    false,
  );
  assert.equal(workContext("Дизайн готов.").request, "");
  assert.equal(
    supportsWork("Только дизайн", "На обложке будет нарисован ноутбук."),
    false,
  );
  const material = workContext(
    "Эскизы утверждены. Превратите их в работающую страницу.",
  );
  assert.ok(material.input.includes("Эскизы утверждены."));
  assert.equal(material.request, "Превратите их в работающую страницу.");
  const commission = "Сверстайте страницу по макетам нашей команды.";
  assert.equal(workContext(commission).request, commission);
  assert.equal(supportsWork("Только вёрстка", commission), true);
  assert.equal(
    supportsWork("Только дизайн", "Нужен макет для ноутбука."),
    false,
  );
  assert.equal(
    supportsWork("Дизайн и вёрстка", "Нарисуйте макеты. Затем соберите сайт."),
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
      { id: "light" as const, label: "Обычно выбираю светлый фон" },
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
            value: "Только вёрстка",
            quote: "Сверстайте страницу.",
          },
        ],
      },
      { ...ctx, message: { id: "m", text } },
    ).changes;
  };
  assert.deepEqual(proposal("", "Светлая"), [
    { field: "work", value: "Только вёрстка", quote: "Сверстайте страницу." },
  ]);
  for (const text of [
    "",
    "На странице покажите тёмный снимок.",
    "Обычно выбираю тёмную тему, но пока не решил.",
  ]) {
    assert.deepEqual(
      proposal(text, "Тёмная").map((c) => c.field),
      ["work"],
    );
  }
  assert.equal(
    proposal(
      "Обычно выбираю светлый фон, но сайту нужна тёмная тема.",
      "Тёмная",
    )[0].field,
    "theme",
  );
  assert.deepEqual(
    proposal("В архиве лежит макет со светлым фоном.", "Светлая").map(
      (c) => c.field,
    ),
    ["work"],
  );
  assert.deepEqual(
    proposal("Для сайта нужна не светлая тема.", "Светлая").map((c) => c.field),
    ["work"],
  );
  assert.equal(
    proposal("Сделайте тёмную тему и добавьте фотографию.", "Тёмная")[0].field,
    "theme",
  );
  assert.equal(
    proposal("Поменяйте фон всей страницы на тёмный", "Тёмная")[0].field,
    "theme",
  );
  assert.deepEqual(
    proposal("Нужна только светлая тема.", "Тёмная").map((c) => c.field),
    ["work"],
  );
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
