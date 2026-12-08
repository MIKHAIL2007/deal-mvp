import { CostSummary } from "./cost";
import { Source } from "./source";
import { clients, studios } from "../shared/projects";
import { PreferenceRow } from "./passport";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUp,
  BookOpen,
  Check,
  FlaskConical,
  History,
  LoaderCircle,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  type QuestionSuggestion,
  exampleMessage,
  fields,
  initialRequest,
  type Analysis,
  type View,
} from "../shared/types";
import { Empty, Private, SectionHead, Tag } from "./ui";
import type { Act } from "./useRoom";
export function Share({ v, act, busy }: { v: View; act: Act; busy: boolean }) {
  const [request, setRequest] = useState(
      v.client?.project?.description || initialRequest,
    ),
    [ids, setIds] = useState<string[]>(
      v.participants ? [] : ["light", "still"],
    );
  const returning = v.client?.returningPassport && v.client.memories.length > 0;
  const studio = studios[v.participants?.studioId ?? "forma"].name;
  return (
    <section className="card passport-card">
      <SectionHead
        title={returning || v.client?.passportHome ? "Choose what to share with " + studio : "Start your brief"}
        icon={Send}
      >
        <Private />
      </SectionHead>
      <form
        className="share-form"
        onSubmit={async (e) => {
          e.preventDefault();
          await act("share", {
            request,
            ids: ids.filter((id) =>
              v.client!.memories.some((m) => m.id === id),
            ),
          });
        }}
      >
        <label htmlFor={"req-" + v.run}>
          What do you need from the studio?
        </label>
        <textarea
          id={"req-" + v.run}
          value={request}
          onChange={(e) => setRequest(e.target.value)}
          required
          maxLength={2000}
          rows={3}
        />
        <div className="form-subhead">
          <h3>
            {v.participants && v.client!.memories.length
              ? "Saved preferences"
              : "Preferences to share"}
          </h3>
          <span>
            Share with {studios[v.participants?.studioId ?? "forma"].name} ·{" "}
            {v.client!.memories.filter((m) => ids.includes(m.id)).length} of{" "}
            {v.client!.memories.length} selected
          </span>
        </div>
        <p className="help">Only checked preferences will be shared.</p>
        <div className="pref-box">
          {v.client!.memories.map((m) => {
            const checkbox = (
              <label className="preference-check">
                <input
                  type="checkbox"
                  checked={ids.includes(m.id)}
                  onChange={() =>
                    setIds((current) =>
                      current.includes(m.id)
                        ? current.filter((id) => id !== m.id)
                        : [...current, m.id],
                    )
                  }
                />
                {m.label}
              </label>
            );
            return v.participants ? (
              <PreferenceRow
                key={m.id}
                {...{ m, act, busy }}
                selection={checkbox}
              />
            ) : (
              <div key={m.id} className="pref">
                {checkbox}
                <Source memory={m} />
              </div>
            );
          })}
        </div>
        <div className="actions">
          <button className="primary" disabled={busy || !request.trim()}>
            <Send size={16} />
            Share brief
          </button>
        </div>
      </form>
    </section>
  );
}
export function Profile({
  v,
  act,
  busy,
}: {
  v: View;
  act: Act;
  busy: boolean;
}) {
  return (
    <section className="card passport-card">
      <SectionHead title="My preference passport" icon={History}>
        <Private />
      </SectionHead>
      <div className="body">
        {v.client?.project && (
          <>
            {v.client.budget && <p>Usual budget: {v.client.budget}</p>}
            <p>
              Previous projects:{" "}
              {v.client.history?.join(", ") || "No previous projects"}
            </p>
          </>
        )}
        {v.client!.memories.map((m) =>
          v.participants ? (
            <PreferenceRow key={m.id} {...{ m, act, busy }} />
          ) : (
            <div className="memory" key={m.id}>
              <span className="memory-icon">
                <BookOpen size={18} />
              </span>
              <div>
                <h3>{m.label}</h3>
                <Source memory={m} />
              </div>
            </div>
          ),
        )}
      </div>
    </section>
  );
}
function Assistant({
  a,
  v,
  act,
  busy,
  question,
}: {
  a: Analysis;
  v: View;
  act: Act;
  busy: boolean;
  question?: ReactNode;
}) {
  const editable = v.stage !== "accepted",
    stale = a.status === "suggested" && a.base !== v.version;
  const older = v.analyses.some(
    (other) =>
      other.messageId === a.messageId &&
      other.base >= a.base &&
      v.analyses.indexOf(other) > v.analyses.indexOf(a),
  );
  const names = {
    client: clients[v.participants?.clientId ?? "anna"],
    studio: studios[v.participants?.studioId ?? "forma"].name,
  };
  const author = a.requester ?? "client",
    reviewer = author === "client" ? "studio" : "client";
  const complete = a.status === "applied" || a.status === "declined";
  function reviewTitle() {
    if (a.status === "applied")
      return a.decidedBy
        ? `Requested by ${names[author]} · Approved by ${names[a.decidedBy]}`
        : "Applied to brief";
    if (a.status === "declined")
      return a.decidedBy
        ? "Declined by " + names[a.decidedBy]
        : "Suggestion dismissed";
    if (!editable) return "Order complete · Request not approved";
    if (stale || older) return "This request needs review";
    if (v.role !== author) return "Requested by " + names[author];
    const labels = a.changes
      .map((c) => fields[c.field].label.toLowerCase())
      .join(", ");
    return `You requested ${labels} · Waiting for ${names[reviewer]}`;
  }
  return (
    <div
      data-analysis-id={a.id}
      data-reviewer={reviewer}
      className={"assistant " + a.status}
      data-testid="analysis"
      data-status={a.status}
    >
      <div className="ai-head">
        <span className="ai-symbol">
          <Sparkles size={16} />
        </span>
        <b>Deal assistant</b>
        <Tag tone={a.mode === "fixture" ? "warm" : "teal"}>
          {a.mode === "fixture" ? "Practice example" : "Live model"}
        </Tag>
      </div>
      {a.status === "running" ? (
        <p className="inline">
          <LoaderCircle className="spin" size={16} />
          Reading {names[author]}’s message…
        </p>
      ) : a.status === "error" ? (
        <>
          <strong>
            {a.error === "invalid_response"
              ? "The model returned an invalid response"
              : "Model unavailable"}
          </strong>
          <p>
            Message saved. The brief was at version {a.base} when this request
            began.
          </p>
          {editable && !older && (
            <div className="button-row">
              <button
                disabled={busy}
                onClick={() => act("analyze", { messageId: a.messageId })}
              >
                <RefreshCw size={14} />
                Retry analysis
              </button>
              {v.participants?.category !== "video" && (
                <button
                  onClick={() =>
                    act("message", { body: exampleMessage, mode: "fixture" })
                  }
                  disabled={busy}
                >
                  <FlaskConical size={14} />
                  Try practice example
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          {a.prompt ? (
            <p className="assistant-question">
              {a.prompt}{" "}
              <small>
                {a.resolvedBy
                  ? "Answered"
                  : !editable
                    ? "Order complete"
                    : stale || older
                      ? "Brief updated · review again"
                      : "Waiting for " + names[author]}
              </small>
            </p>
          ) : a.changes.length > 0 ? (
            <>
              <div className="change-title">{reviewTitle()}</div>
              {!complete &&
                a.changes.map((c) => (
                  <div key={c.field} className="change">
                    <span>{fields[c.field].label}</span>
                    <strong>
                      <small>{a.previous?.[c.field] ?? "Open"} → </small>
                      {c.value}
                    </strong>
                  </div>
                ))}
              <details className="source-quotes">
                <summary>View source</summary>
                {[...new Set(a.changes.map((c) => c.quote))].map((quote) => (
                  <q key={quote}>{quote}</q>
                ))}
                {a.replyOutcome === "yes" && (
                  <q>{v.messages.find((m) => m.id === a.messageId)?.body}</q>
                )}
              </details>
            </>
          ) : (
            <p>
              {a.replyOutcome === "expired"
                ? "This answer refers to an earlier question. Review the current brief."
                : a.replyOutcome === "deferred"
                  ? "Decision still open."
                  : a.replyOutcome === "no"
                    ? "Question closed. The brief stays as agreed."
                    : a.intent === "information"
                      ? "Information requested. The brief stays as agreed."
                      : "No brief changes suggested."}
            </p>
          )}
          {!complete &&
            a.changes.some((c) => c.field === "theme" && c.value === "Dark") &&
            v.shared.some((p) => p.id === "light") && (
              <p className="basis">
                Shared preference: “
                {v.shared.find((p) => p.id === "light")?.label}”.
              </p>
            )}
          {a.preview && <CostSummary value={a.preview} />}
          {a.prompt && stale && !older && !a.resolvedBy && editable && (
            <button
              onClick={() => act("analyze", { messageId: a.messageId })}
              disabled={busy}
            >
              Review again
            </button>
          )}
          {question}
          {a.status === "suggested" &&
            a.changes.length > 0 &&
            editable &&
            !older &&
            (stale ? (
              <div className="button-row">
                <small>Brief updated to v{v.version}</small>
                <button
                  onClick={() => act("analyze", { messageId: a.messageId })}
                  disabled={busy}
                >
                  Review again
                </button>
              </div>
            ) : (
              v.role === reviewer && (
                <div className="button-row">
                  <button
                    className="primary"
                    onClick={() => act("approve", { id: a.id })}
                    disabled={busy}
                  >
                    <Check size={16} />
                    Approve change
                  </button>
                  <button
                    onClick={() => act("decline", { id: a.id })}
                    disabled={busy}
                  >
                    Decline
                  </button>
                </div>
              )
            ))}
          {a.status === "applied" && (
            <small className="applied-note">
              <Check size={15} />
              Applied in version {a.base + 1}
            </small>
          )}
        </>
      )}
    </div>
  );
}
export function Discussion({
  v,
  act,
  busy,
}: {
  v: View;
  act: Act;
  busy: boolean;
}) {
  const [{ body, sources }, setDraft] = useState({
      body: "",
      sources: [] as string[],
    }),
    editor = useRef<HTMLTextAreaElement>(null),
    list = useRef<HTMLDivElement>(null),
    nearEnd = useRef(true);
  const clientName = clients[v.participants?.clientId ?? "anna"],
    studioName = studios[v.participants?.studioId ?? "forma"].name;
  const questions = v.studio?.questions ?? [];
  const initial = questions.find((q) => q.source === "initial");
  const unavailable = sources.some(
    (source) => !questions.some((q) => q.source === source),
  );
  const canSend =
    !busy && !unavailable && body.length <= 2000 && Boolean(body.trim());
  const pending = v.analyses.filter(
    (a, i) =>
      a.prompt &&
      !a.resolvedBy &&
      a.requester === v.role &&
      a.base === v.version &&
      !v.analyses.slice(i + 1).some((other) => other.messageId === a.messageId),
  );
  const [selected, select] = useState<string>();
  const addressed = selected
    ? pending.find((a) => a.id === selected)
    : pending.at(-1);
  const expiredQuestion = Boolean(
    !sources.length && selected && !addressed && body.trim(),
  );
  const last = v.analyses.at(-1);
  useEffect(() => {
    if (list.current && nearEnd.current)
      list.current.scrollTop = list.current.scrollHeight;
  }, [v.messages.length, v.analyses.length, last?.status]);
  const send = async () => {
    if (!canSend || expiredQuestion) return;
    nearEnd.current = true;
    const sent = sources.length
      ? await act("question", { body, sources })
      : await act("message", { body, replyTo: addressed?.id });
    if (sent) {
      setDraft({ body: "", sources: [] });
      select(undefined);
    }
  };
  function questionActions(q?: QuestionSuggestion) {
    if (!q || sources.includes(q.source)) return null;
    return (
      <div className="question-actions" data-source={q.source}>
        <p>{q.text}</p>
        <div className="button-row">
          {!sources.length && (
            <button
              className="quiet"
              disabled={busy}
              onClick={() =>
                act("question", { body: q.text, sources: [q.source] })
              }
            >
              Send question
            </button>
          )}
          <button
            disabled={busy}
            onClick={() => {
              setDraft((draft) =>
                draft.sources.includes(q.source)
                  ? draft
                  : {
                      body: draft.body ? draft.body + "\n" + q.text : q.text,
                      sources: [...draft.sources, q.source],
                    },
              );
              editor.current?.focus();
            }}
          >
            Edit question
          </button>
        </div>
      </div>
    );
  }
  return (
    <section className="card discussion">
      <SectionHead title="Conversation" icon={MessageSquare}>
        <Tag>{v.messages.length}</Tag>
      </SectionHead>
      <div
        className="thread"
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          nearEnd.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
      >
        {v.messages.length === 0 ? (
          <Empty title={"Waiting for " + clientName + "’s brief"}>
            {clientName}’s request and shared preferences will appear here.
          </Empty>
        ) : (
          v.messages.map((m) => (
            <div key={m.id}>
              <article className="message">
                <div className="msg-header">
                  <span
                    className={
                      "avatar sm " + (m.role === "client" ? "peach" : "mint")
                    }
                  >
                    {m.role === "client" ? clientName[0] : studioName[0]}
                  </span>
                  <b>
                    {m.role === "client" ? clientName : studioName + " Studio"}
                  </b>
                  <time>
                    {new Date(m.time).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <p className="bubble">{m.body}</p>
                {v.analyses
                  .filter((a) => a.messageId === m.id)
                  .map((a) => (
                    <Assistant
                      key={a.id}
                      {...{ a, v, act, busy }}
                      question={questionActions(
                        questions.find((q) => q.analysisId === a.id),
                      )}
                    />
                  ))}
              </article>
              {v.costs
                ?.filter((cost) => cost.afterMessage === m.id)
                .map((cost) => (
                  <CostSummary
                    key={cost.version}
                    value={cost}
                    version={cost.version}
                  />
                ))}
            </div>
          ))
        )}
      </div>
      {v.stage !== "draft" && v.stage !== "accepted" && (
        <div className="composer">
          {expiredQuestion && (
            <p role="status">
              This question has changed.{" "}
              <button
                onClick={() => {
                  select(undefined);
                  setDraft({ body: "", sources: [] });
                }}
              >
                Clear reply
              </button>
            </p>
          )}
          {addressed && !sources.length && (
            <label className="reply-context">
              Replying to Deal assistant
              {pending.length > 1 ? (
                <select
                  aria-label="Question to answer"
                  value={addressed.id}
                  onChange={(e) => select(e.target.value)}
                >
                  {pending.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.prompt}
                    </option>
                  ))}
                </select>
              ) : (
                <span>{addressed.prompt}</span>
              )}
            </label>
          )}
          {initial && !sources.includes(initial.source) && (
            <div className="suggest-question">
              <Sparkles size={16} />
              <div>
                <strong>Suggested question</strong>
                {questionActions(initial)}
              </div>
            </div>
          )}
          {unavailable && (
            <div role="status">
              This question has changed or was sent in another tab. Your draft
              is still here.{" "}
              <button
                type="button"
                onClick={() => setDraft({ body: "", sources: [] })}
              >
                Clear draft
              </button>
            </div>
          )}
          {body.length > 2000 && (
            <p role="status">Shorten your message to 2,000 characters.</p>
          )}
          {sources.length > 0 && (
            <label className="editor-label" htmlFor={"message-" + v.role}>
              Edit question <span>Only you can see this draft</span>
            </label>
          )}
          <form
            className={sources.length ? "editing-question" : ""}
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <textarea
              id={"message-" + v.role}
              ref={editor}
              disabled={busy}
              aria-label="Message"
              placeholder="Write a message…"
              rows={2}
              maxLength={2000}
              value={body}
              onChange={(e) => {
                const value = e.target.value;
                if (!value.trim()) select(undefined);
                else if (!selected && !sources.length && addressed)
                  select(addressed.id);
                setDraft((draft) => ({
                  body: value,
                  sources: value.trim() ? draft.sources : [],
                }));
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button
              className={
                sources.length ? "primary send-edited" : "primary square"
              }
              aria-label={
                sources.length ? "Send edited question" : "Send message"
              }
              disabled={!canSend || expiredQuestion}
            >
              {sources.length ? (
                <>
                  Send edited question <Send size={15} />
                </>
              ) : (
                <ArrowUp size={19} />
              )}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
