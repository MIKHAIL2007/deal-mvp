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
  return (
    <section className="card">
      <SectionHead title="Start your brief" icon={Send}>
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
          <h3>Preferences to share</h3>
          <span>
            {ids.length} of {v.client!.memories.length}
          </span>
        </div>
        <p className="help">Only checked preferences will be shared.</p>
        <div className="pref-box">
          {v.client!.memories.map((m) => (
            <div key={m.id} className="pref">
              <label>
                <input
                  type="checkbox"
                  checked={ids.includes(m.id)}
                  onChange={() =>
                    setIds(
                      ids.includes(m.id)
                        ? ids.filter((id) => id !== m.id)
                        : [...ids, m.id],
                    )
                  }
                />
                {m.label}
              </label>
              <Source memory={m} />
            </div>
          ))}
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
    <section className="card">
      <SectionHead title="Your preferences" icon={History}>
        <Private />
      </SectionHead>
      <div className="body">
        {v.client?.project && (
          <>
            <p>Usual budget: {v.client.budget}</p>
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
  return (
    <div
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
          Reading your message…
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
          {a.changes.length > 0 ? (
            <>
              <div className="change-title">
                {a.status === "applied"
                  ? "Applied to brief"
                  : a.status === "declined"
                    ? "Suggestion dismissed"
                    : "Suggested brief update"}
              </div>
              {a.changes.map((c) => (
                <div key={c.field} className="change">
                  <span>{fields[c.field].label}</span>
                  <strong>{c.value}</strong>
                </div>
              ))}
              <div className="source-quotes">
                {[...new Set(a.changes.map((c) => c.quote))].map((quote) => (
                  <q key={quote}>{quote}</q>
                ))}
              </div>
            </>
          ) : (
            <p>No brief changes suggested.</p>
          )}
          {a.changes.some((c) => c.field === "theme" && c.value === "Dark") &&
            v.shared.some((p) => p.id === "light") && (
              <p className="basis">
                Shared preference: “
                {v.shared.find((p) => p.id === "light")?.label}”.
              </p>
            )}
          {a.preview && <CostSummary value={a.preview} />}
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
              <div className="button-row">
                <button
                  className="primary"
                  onClick={() => act("apply", { id: a.id })}
                  disabled={busy}
                >
                  <Check size={16} />
                  Apply to brief
                </button>
                <button
                  onClick={() => act("decline", { id: a.id })}
                  disabled={busy}
                >
                  Dismiss
                </button>
              </div>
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
  const last = v.analyses.at(-1);
  useEffect(() => {
    if (list.current && nearEnd.current)
      list.current.scrollTop = list.current.scrollHeight;
  }, [v.messages.length, v.analyses.length, last?.status]);
  const send = async () => {
    if (!canSend) return;
    nearEnd.current = true;
    const sent = sources.length
      ? await act("question", { body, sources })
      : await act("message", { body });
    if (sent) setDraft({ body: "", sources: [] });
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
              disabled={!canSend}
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
