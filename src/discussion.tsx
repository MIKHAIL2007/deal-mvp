import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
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
  type Memory,
  type View,
} from "../shared/types";
import { Empty, Private, SectionHead, Tag } from "./ui";
import type { Act } from "./useRoom";
export function Source({ memory: m }: { memory: Memory }) {
  return (
    <details className="source">
      <summary>
        <BookOpen size={13} />
        Источник
        <ChevronDown size={12} />
      </summary>
      <div>
        <b>{m.project}</b> · {m.studio}
        <blockquote>«{m.quote}»</blockquote>
      </div>
    </details>
  );
}
export function Share({ v, act, busy }: { v: View; act: Act; busy: boolean }) {
  const [request, setRequest] = useState(initialRequest),
    [ids, setIds] = useState<string[]>(["light", "still"]);
  return (
    <section className="card">
      <SectionHead title="Первый бриф" icon={Send}>
        <Private />
      </SectionHead>
      <form
        className="share-form"
        onSubmit={async (e) => {
          e.preventDefault();
          await act("share", { request, ids });
        }}
      >
        <label htmlFor={"req-" + v.run}>Запрос для студии</label>
        <textarea
          id={"req-" + v.run}
          value={request}
          onChange={(e) => setRequest(e.target.value)}
          required
          maxLength={2000}
          rows={3}
        />
        <div className="form-subhead">
          <h3>Пожелания из профиля</h3>
          <span>
            {ids.length} из {v.client!.memories.length}
          </span>
        </div>
        <p className="help">
          Выберите, чем поделиться со студией в этом заказе.
        </p>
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
            Передать бриф
          </button>
        </div>
      </form>
    </section>
  );
}
export function Profile({ v }: { v: View }) {
  return (
    <section className="card">
      <SectionHead title="Память клиента" icon={History}>
        <Private />
      </SectionHead>
      <div className="body">
        {v.client!.memories.map((m) => (
          <div className="memory" key={m.id}>
            <span className="memory-icon">
              <BookOpen size={18} />
            </span>
            <div>
              <h3>{m.label}</h3>
              <Source memory={m} />
            </div>
          </div>
        ))}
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
        <b>Помощник Deal</b>
        <Tag tone={a.mode === "fixture" ? "warm" : "teal"}>
          {a.mode === "fixture" ? "Учебный пример" : "Живая модель"}
        </Tag>
      </div>
      {a.status === "running" ? (
        <p className="inline">
          <LoaderCircle className="spin" size={16} />
          Разбирает реплику…
        </p>
      ) : a.status === "error" ? (
        <>
          <strong>
            {a.error === "invalid_response"
              ? "Ответ модели не прошёл проверку"
              : "Модель недоступна"}
          </strong>
          <p>
            Реплика сохранена. Бриф остаётся в версии {a.base} на момент
            запроса.
          </p>
          {editable && !older && (
            <div className="button-row">
              <button
                disabled={busy}
                onClick={() => act("analyze", { messageId: a.messageId })}
              >
                <RefreshCw size={14} />
                Повторить запрос
              </button>
              <button
                onClick={() =>
                  act("message", { body: exampleMessage, mode: "fixture" })
                }
                disabled={busy}
              >
                <FlaskConical size={14} />
                Отправить учебный пример
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          {a.changes.length > 0 ? (
            <>
              <div className="change-title">
                {a.status === "applied"
                  ? "Правка внесена"
                  : a.status === "declined"
                    ? "Правка отклонена"
                    : "Предложение к брифу"}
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
            <p>Новых полей для брифа нет.</p>
          )}
          {a.changes.some((c) => c.field === "theme" && c.value === "Тёмная") &&
            v.shared.some((p) => p.id === "light") && (
              <p className="basis">
                Для этого заказа выбрана другая тема. В переданных пожеланиях —
                «Обычно выбираю светлый фон».
              </p>
            )}
          {question}
          {a.status === "suggested" &&
            a.changes.length > 0 &&
            editable &&
            !older &&
            (stale ? (
              <div className="button-row">
                <small>Бриф обновлён до v{v.version}</small>
                <button
                  onClick={() => act("analyze", { messageId: a.messageId })}
                  disabled={busy}
                >
                  Разобрать заново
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
                  Внести в бриф
                </button>
                <button
                  onClick={() => act("decline", { id: a.id })}
                  disabled={busy}
                >
                  Отклонить
                </button>
              </div>
            ))}
          {a.status === "applied" && (
            <small className="applied-note">
              <Check size={15} />
              Внесено в версию {a.base + 1}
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
    if (!q) return null;
    return (
      <div className="question-actions" data-source={q.source}>
        <p>{q.text}</p>
        <div className="button-row">
          <button
            disabled={busy}
            onClick={async () => {
              if (
                await act("question", { body: q.text, sources: [q.source] })
              ) {
                if (
                  sources.length === 1 &&
                  sources[0] === q.source &&
                  body === q.text
                )
                  setDraft({ body: "", sources: [] });
              }
            }}
          >
            Отправить вопрос
          </button>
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
            Дополнить
          </button>
        </div>
      </div>
    );
  }
  return (
    <section className="card discussion">
      <SectionHead title="Обсуждение" icon={MessageSquare}>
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
          <Empty title="Студия ждёт бриф">
            Когда Анна передаст запрос, здесь начнётся общее обсуждение.
          </Empty>
        ) : (
          v.messages.map((m) => (
            <article className="message" key={m.id}>
              <div className="msg-header">
                <span
                  className={
                    "avatar sm " + (m.role === "client" ? "peach" : "mint")
                  }
                >
                  {m.role === "client" ? "А" : "Ф"}
                </span>
                <b>{m.role === "client" ? "Анна" : "Студия «Форма»"}</b>
                <time>
                  {new Date(m.time).toLocaleTimeString("ru-RU", {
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
          ))
        )}
      </div>
      {v.stage !== "draft" && v.stage !== "accepted" && (
        <div className="composer">
          {initial && (
            <div className="suggest-question">
              <Sparkles size={16} />
              <div>
                <strong>Уточните объём работ</strong>
                {questionActions(initial)}
              </div>
            </div>
          )}
          {unavailable && (
            <div role="status">
              Подсказка уже использована или обновлена. Ваш черновик сохранён в
              поле.{" "}
              <button
                type="button"
                onClick={() => setDraft({ body: "", sources: [] })}
              >
                Очистить черновик
              </button>
            </div>
          )}
          {body.length > 2000 && (
            <p role="status">Сократите сообщение до 2000 символов.</p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <textarea
              ref={editor}
              disabled={busy}
              aria-label="Сообщение"
              placeholder="Написать сообщение…"
              rows={2}
              maxLength={2000}
              value={body}
              onChange={(e) => {
                const value = e.target.value;
                setDraft((draft) => ({
                  body: value,
                  sources: draft.sources,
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
              className="primary square"
              aria-label="Отправить сообщение"
              disabled={!canSend}
            >
              <ArrowUp size={19} />
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
