import { clients } from "../shared/projects";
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
    <section className="card proposal-section">
      <SectionHead
        title={all ? "Studio portfolio" : "Studio estimate"}
        icon={all ? BookOpen : Calculator}
      >
        <Private />
      </SectionHead>
      <div className="body">
        {!all && (
          <>
            <span className="small-title">Estimated price</span>
            <div className="estimate-price">
              {s.range
                ? s.range[0] === s.range[1]
                  ? money(s.range[0])
                  : money(s.range[0]) + " – " + money(s.range[1])
                : "Set a price"}
            </div>
            {!s.range && (
              <p className="help">
                No matching projects yet. Enter your own price below.
              </p>
            )}
          </>
        )}
        {(all ? s.examples : s.matches).length > 0 && (
          <details className="examples" open={all}>
            <summary>
              {all ? "Past projects and hours" : "Estimate details"}
            </summary>
            {!all && !!s.extraHours && (
              <p>
                Current duration and captions add {s.extraHours} h to each
                reference edit.
              </p>
            )}
            {(all ? s.examples : s.matches).map((ex) => (
              <div key={ex.title}>
                <strong>{ex.title}</strong>
                <span>
                  {ex.hours} h × {money(s.rate)}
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
      a.status === "applied" ||
      (a.status === "suggested" &&
        !a.prompt &&
        (!a.intent || a.intent === "instruction") &&
        !a.changes.length),
  );
  const sharedNoAnimation = v.shared.some(({ label }) =>
    /^(?:no animation|без анимации)\.?$/iu.test(label.trim()),
  );
  const conditions = [
    b.duration,
    b.captions,
    b.pace,
    b.work,
    b.formats,
    b.theme && b.theme + " theme",
    b.motion || (sharedNoAnimation ? "No animation" : null),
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
    new Intl.Segmenter("en", { granularity: "sentence" }).segment(v.request),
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
    <section className="card proposal-section">
      <SectionHead title="Proposal draft" icon={PenLine}>
        <span className="private">Studio only</span>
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
        <p className="help">Based on confirmed brief v{base.briefVersion}</p>
        <div className="offer-source" aria-label="Original requirements">
          <h3>Original requirements</h3>
          <p className="help">
            Include any requirements that still apply to brief v
            {base.briefVersion}.
          </p>
          {superseded.map((c) => (
            <p className="basis" key={c.field}>
              In brief v{v.version} the field “{fields[c.field].label}” changed
              from “{c.value}” to “{v.brief[c.field]}”.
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
                  {included ? "Included" : "Include"}
                </button>
              </div>
            );
          })}
        </div>
        <label>
          Scope of work
          <textarea
            required
            maxLength={2000}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            rows={4}
          />
        </label>
        {scope.length > 2000 && (
          <p className="notice">Shorten the scope to 2,000 characters.</p>
        )}
        <div className="form-pair">
          <label>
            Price (€)
            <input
              inputMode="decimal"
              pattern="[0-9]+([.,][0-9]{1,2})?"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <label>
            Delivery date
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
            The brief or proposal has changed.{" "}
            <button type="button" onClick={reset}>
              Open latest draft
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
              {v.offer ? "Send revised proposal" : "Send proposal"}
            </button>
            <button value="draft" disabled={busy || scope.length > 2000}>
              <Save size={16} />
              Save draft
            </button>
          </div>
        )}
        {saved && <p role="status">Draft saved</p>}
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
  const briefChanged = !v.accepted && o.briefVersion !== v.version;
  return (
    <section
      className={"card offer-card " + (v.accepted ? "accepted" : "")}
      data-testid="offer"
    >
      <SectionHead
        title={v.accepted ? "Accepted proposal" : "Studio proposal"}
        icon={v.accepted ? FileCheck2 : FileText}
      >
        {briefChanged && <Tag>Brief changed</Tag>}
        <Tag tone="teal">Version {o.version}</Tag>
      </SectionHead>
      <div className="body">
        {briefChanged && (
          <p className="notice">
            This proposal uses brief v{o.briefVersion}. {v.role === "studio"
              ? `Review brief v${v.version} and send a revised proposal.`
              : "The studio needs to send revised terms before you can accept."}
          </p>
        )}
        <p className="small-title">Scope of work</p>
        <p className="scope">{o.scope}</p>
        <div className="terms">
          <div>
            <span>Total price</span>
            <strong>{money(o.cents)}</strong>
          </div>
          <div>
            <span>Delivery date</span>
            <strong>{dateLabel(o.due)}</strong>
          </div>
        </div>
        {v.accepted ? (
          <div className="success">
            <CheckCheck size={17} />
            {clients[v.participants?.clientId ?? "anna"]} accepted version{" "}
            {o.version}
          </div>
        ) : v.role === "client" ? (
          <button
            className="primary"
            disabled={busy || briefChanged}
            onClick={() => act("accept", { version: o.version })}
          >
            <Check size={16} />
            Accept proposal
          </button>
        ) : briefChanged ? null : (
          <p className="help">
            Waiting for {clients[v.participants?.clientId ?? "anna"]} to review
          </p>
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
        <section className="card proposal-section">
          <Empty icon={ClipboardList} title="Waiting for a proposal">
            {v.stage === "draft"
              ? "Share the brief to start this order."
              : "The studio will send the scope, price and delivery date here."}
          </Empty>
        </section>
      ) : null}
    </div>
  );
}
