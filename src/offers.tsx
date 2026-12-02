import { useState } from "react";
import {
  BookOpen,
  Calculator,
  Check,
  CheckCheck,
  ClipboardList,
  FileCheck2,
  FileText,
  PenLine,
  Save,
  Send,
} from "lucide-react";
import { fields, type Terms, type View } from "../shared/types";
import { dateLabel, Empty, money, Private, SectionHead, Tag } from "./ui";
import type { Act } from "./useRoom";
export function Estimate({ v, all = false }: { v: View; all?: boolean }) {
  const s = v.studio!;
  return (
    <section className="card">
      <SectionHead
        title={all ? "Опыт студии" : "Оценка студии"}
        icon={all ? BookOpen : Calculator}
      >
        <Private />
      </SectionHead>
      <div className="body">
        {!all && (
          <>
            <span className="small-title">Ориентир по стоимости</span>
            <div className="estimate-price">
              {s.range
                ? s.range[0] === s.range[1]
                  ? money(s.range[0])
                  : money(s.range[0]) + " – " + money(s.range[1])
                : "Ручная оценка"}
            </div>
            {!s.range && (
              <p className="help">
                Для такого сочетания работ и форматов аналогов пока нет. Укажите
                цену в предложении.
              </p>
            )}
          </>
        )}
        {(all ? s.examples : s.matches).length > 0 && (
          <details className="examples" open={all}>
            <summary>
              {all ? "Проекты и фактические часы" : "Основание оценки"}
            </summary>
            {(all ? s.examples : s.matches).map((ex) => (
              <div key={ex.title}>
                <strong>{ex.title}</strong>
                <span>
                  {ex.hours} ч × {money(s.rate)}
                </span>
                <p>{ex.note}</p>
              </div>
            ))}
          </details>
        )}
      </div>
    </section>
  );
}
export function defaultTerms(v: View): Terms {
  if (v.studio?.draft) return v.studio.draft;
  const b = v.brief;
  const opening = v.analyses.filter((a) => a.messageId === v.messages[0]?.id);
  const revised = v.analyses.some(
    (a) => a.status === "applied" && a.messageId !== v.messages[0]?.id,
  );
  const initialReviewed = opening.some(
    (a) =>
      a.status === "applied" || (a.status === "suggested" && !a.changes.length),
  );
  const conditions = [
    b.work,
    b.formats && "Макеты: " + b.formats.toLocaleLowerCase("ru"),
    b.theme && b.theme + " тема",
    b.motion ||
      (v.shared.some((p) => p.id === "still") ? "Без анимации" : null),
  ].filter(Boolean);
  // After a confirmed revision the original wording is a source for the
  // editor. Bulk copying it back could reinstate a superseded requirement.
  const scope = [
    !revised && initialReviewed ? v.request : "",
    conditions.length ? conditions.join(". ") + "." : "",
  ]
    .filter(Boolean)
    .join("\n");
  const range = v.studio?.range;
  const due = new Date();
  due.setDate(due.getDate() + ((5 - due.getDay() + 7) % 7 || 7));
  const local = [
    due.getFullYear(),
    String(due.getMonth() + 1).padStart(2, "0"),
    String(due.getDate()).padStart(2, "0"),
  ].join("-");
  return {
    scope,
    cents: range ? Math.round((range[0] + range[1]) / 2) : 0,
    due: local,
  };
}
function Editor({
  v,
  act,
  busy,
  reset,
}: {
  v: View;
  act: Act;
  busy: boolean;
  reset: () => void;
}) {
  const [initial] = useState(() => defaultTerms(v)),
    [scope, setScope] = useState(initial.scope),
    [price, setPrice] = useState(
      initial.cents ? String(initial.cents / 100) : "",
    ),
    [due, setDue] = useState(initial.due);
  const [base, setBase] = useState({
    briefVersion: v.version,
    draftRevision: v.studio!.draftRevision,
    offerVersion: v.offer?.version ?? 0,
  });
  const [saved, setSaved] = useState(false);
  const stale =
    v.version !== base.briefVersion ||
    v.studio!.draftRevision !== base.draftRevision ||
    (v.offer?.version ?? 0) !== base.offerVersion;
  const fragments = Array.from(
    new Intl.Segmenter("ru", { granularity: "sentence" }).segment(v.request),
    (s) => s.segment.trim(),
  ).filter(Boolean);
  const superseded = v.analyses
    .filter((a) => a.messageId === v.messages[0]?.id && a.status === "applied")
    .flatMap((a) => a.changes)
    .filter((c) => v.brief[c.field] && c.value !== v.brief[c.field]);
  function include(fragment: string) {
    setScope((current) => [current, fragment].filter(Boolean).join("\n"));
    setSaved(false);
  }
  const submit = async (action: string) => {
    const cents = Math.round(Number(price.replace(",", ".")) * 100);
    if (await act(action, { ...base, scope, cents, due })) {
      setBase({
        ...base,
        draftRevision: base.draftRevision + 1,
        offerVersion: base.offerVersion + Number(action === "send"),
      });
      setSaved(action === "draft");
    }
  };
  return (
    <section className="card">
      <SectionHead title="Черновик предложения" icon={PenLine}>
        <Private />
      </SectionHead>
      <form
        className="body offer-form"
        onSubmit={(e) => {
          e.preventDefault();
          const submitter = (e.nativeEvent as SubmitEvent)
            .submitter as HTMLButtonElement;
          void submit(submitter?.value || "send");
        }}
        onChange={() => setSaved(false)}
      >
        <p className="help">По подтверждённому брифу v{base.briefVersion}</p>
        <div className="offer-source" aria-label="Исходные требования">
          <h3>Исходные требования</h3>
          <p className="help">
            Выберите фразы, которые действуют для брифа v{base.briefVersion}.
          </p>
          {superseded.map((c) => (
            <p className="basis" key={c.field}>
              В брифе v{v.version} поле «{fields[c.field].label}» изменилось с «
              {c.value}» на «{v.brief[c.field]}».
            </p>
          ))}
          {fragments.map((fragment, index) => {
            const included = scope.includes(fragment);
            return (
              <div className="source-line" key={index}>
                <span>{fragment}</span>
                <button
                  type="button"
                  disabled={included || stale}
                  onClick={() => include(fragment)}
                >
                  {included ? "В составе" : "Включить"}
                </button>
              </div>
            );
          })}
        </div>
        <label>
          Состав работ
          <textarea
            required
            maxLength={2000}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            rows={4}
          />
        </label>
        {scope.length > 2000 && (
          <p className="notice">Сократите состав работ до 2000 символов.</p>
        )}
        <div className="form-pair">
          <label>
            Цена, €
            <input
              inputMode="decimal"
              pattern="[0-9]+([.,][0-9]{1,2})?"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <label>
            Дата сдачи
            <input
              type="date"
              required
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
        </div>
        {stale ? (
          <div className="notice">
            Бриф или условия обновлены.{" "}
            <button type="button" onClick={reset}>
              Открыть свежий черновик
            </button>
          </div>
        ) : (
          <div className="button-row">
            <button
              className="primary"
              value="send"
              disabled={busy || scope.length > 2000}
            >
              <Send size={16} />
              {v.offer ? "Отправить новую версию" : "Отправить предложение"}
            </button>
            <button value="draft" disabled={busy || scope.length > 2000}>
              <Save size={16} />
              Сохранить
            </button>
          </div>
        )}
        {saved && <p role="status">Черновик сохранён</p>}
      </form>
    </section>
  );
}
export function OfferCard({
  v,
  act,
  busy,
}: {
  v: View;
  act: Act;
  busy: boolean;
}) {
  const o = v.offer!;
  return (
    <section
      className={"card offer-card " + (v.accepted ? "accepted" : "")}
      data-testid="offer"
    >
      <SectionHead
        title={v.accepted ? "Принятое предложение" : "Предложение студии"}
        icon={v.accepted ? FileCheck2 : FileText}
      >
        <Tag tone="teal">Версия {o.version}</Tag>
      </SectionHead>
      <div className="body">
        <p className="small-title">Согласуемые работы</p>
        <p className="scope">{o.scope}</p>
        <div className="terms">
          <div>
            <span>Цена заказа</span>
            <strong>{money(o.cents)}</strong>
          </div>
          <div>
            <span>Дата сдачи</span>
            <strong>{dateLabel(o.due)}</strong>
          </div>
        </div>
        {v.accepted ? (
          <div className="success">
            <CheckCheck size={17} />
            Анна приняла версию {o.version}
          </div>
        ) : v.role === "client" ? (
          <button
            className="primary"
            disabled={busy}
            onClick={() => act("accept", { version: o.version })}
          >
            <Check size={16} />
            Принять предложение
          </button>
        ) : (
          <p className="help">Ожидает решения клиента</p>
        )}
      </div>
    </section>
  );
}
export function Offers({ v, act, busy }: { v: View; act: Act; busy: boolean }) {
  const [editor, setEditor] = useState(0);
  return (
    <div className="stack">
      {v.offer && <OfferCard {...{ v, act, busy }} />}
      {v.role === "studio" && v.stage !== "draft" && v.stage !== "accepted" ? (
        <>
          <Estimate v={v} />
          <Editor
            key={editor}
            {...{ v, act, busy }}
            reset={() => setEditor((n) => n + 1)}
          />
        </>
      ) : !v.offer ? (
        <section className="card">
          <Empty icon={ClipboardList} title="Предложение появится здесь">
            {v.stage === "draft"
              ? "Сначала клиент передаёт бриф студии."
              : "Студия готовит состав работ, цену и дату сдачи."}
          </Empty>
        </section>
      ) : null}
    </div>
  );
}
