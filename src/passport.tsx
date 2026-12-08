import { useRef, useState, type ReactNode } from "react";
import { BookOpen, Plus, MoreHorizontal, Trash2 } from "lucide-react";
import {
  categories,
  clients,
  examples,
  studios,
  type Category,
  type ClientId,
  type Project,
  type PassportScope,
  type Setting,
  type StudioId,
} from "../shared/projects";
import type { Memory, View } from "../shared/types";
import { api, endpoint } from "./api";
import type { Act } from "./useRoom";
import { Private, SectionHead } from "./ui";
import { Source } from "./source";

const ideas: Record<ClientId, Record<Category, string>> = {
  anna: {
    web: "A landing page for a ceramics course.",
    video: "Edit a short ceramics workshop trailer.",
  },
  mira: {
    web: "A website for my first exhibition.",
    video: "Edit a film for the exhibition opening.",
  },
  leo: {
    web: "A page for our neighbourhood market.",
    video: "Cut a short film from the market interviews.",
  },
};
const offered = (id: StudioId, category: Category) =>
  (studios[id].services as readonly string[]).includes(category);
export function ProjectEntry({ v, initialScope }: { v: View; initialScope?: PassportScope }) {
  const key = "deal-project-" + v.run;
  const owner = v.client?.project?.clientId ?? v.client?.homeOwner ??
    (v.stage !== "draft" ? "anna" : undefined);
  const [open, setOpen] = useState(Boolean(initialScope));
  const [draft, setDraft] = useState<Project>(() => {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const restored = JSON.parse(saved) as Project;
      if (!owner || restored.clientId === owner) return restored;
    }
    const p = v.client?.project;
    const category = initialScope?.category ?? p?.category ?? "web";
    return {
      clientId: owner ?? "mira",
      category,
      studioId: p?.studioId ?? (category === "video" ? "splice" : "forma"),
      description: ideas[owner ?? "mira"][category],
      setting: initialScope?.setting ?? p?.setting ?? "personal",
    };
  });
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [review, setReview] = useState(false);
  function update(partial: Partial<Project>) {
    setDraft((old) => {
      const next = { ...old, ...partial };
      if (!offered(next.studioId, next.category))
        next.studioId = next.category === "web" ? "forma" : "splice";
      sessionStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }
  async function submit(suggest: boolean) {
    setBusy(true);
    setNotice("");
    try {
      if (suggest) {
        const { category } = await api<{ category: Category | "unknown" }>(
          endpoint(v.run, "client") + "/category",
          { request: draft.description },
        );
        if (category !== "unknown") update({ category });
        setReview(true);
        setNotice(
          category === "unknown"
            ? "Choose the service that fits your project."
            : "Suggested service: " +
                categories[category] +
                ". You can change it below.",
        );
      } else {
        const { run } = await api<{ run: string }>(
          endpoint(v.run, "client") + "/projects",
          draft,
        );
        const url = new URL(location.href);
        url.searchParams.set("run", run);
        url.searchParams.set("role", "client");
        for (const key of ["step", "category", "setting", "home", "order"]) url.searchParams.delete(key);
        sessionStorage.removeItem(key);
        location.assign(url);
      }
    } catch (e) {
      setReview(true);
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!open)
    return (
      <section className="card passport-entry">
        <div>
          <h2>
            {owner || v.stage !== "draft"
              ? "Start another project"
              : "Create a Preference Passport"}
          </h2>
          <p>
            Describe the work and choose a studio for this brief.
          </p>
        </div>
        <button onClick={() => setOpen(true)}>
          <Plus size={16} /> Set up project
        </button>
      </section>
    );
  return (
    <section className="card passport-card">
      <SectionHead title="Create a project brief" icon={BookOpen}>
        <Private />
      </SectionHead>
      <fieldset className="body passport-form" disabled={busy}>
        <div className="form-pair">
          {!owner && <label>
            Client profile
            <select
              aria-label="Client profile"
              value={draft.clientId}
              onChange={(e) => {
                setReview(false);
                const clientId = e.target.value as ClientId;
                update({
                  clientId,
                  description: ideas[clientId][draft.category],
                });
              }}
            >
              {Object.entries(clients).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>}
          <label>
            Project context
            <select
              aria-label="Project context"
              value={draft.setting}
              onChange={(e) => update({ setting: e.target.value as Setting })}
            >
              <option value="personal">Personal</option>
              <option value="corporate">Corporate</option>
            </select>
          </label>
        </div>
        <label>
          Describe your project
          <textarea
            maxLength={2000}
            value={draft.description}
            onChange={(e) => {
              setReview(false);
              update({ description: e.target.value });
            }}
          />
        </label>
        <button
          disabled={!draft.description.trim()}
          onClick={() => submit(true)}
        >
          Suggest service
        </button>
        {notice && <p role="status">{notice}</p>}
        {review && (
          <div className="form-pair">
            <label>
              Service
              <select
                aria-label="Service"
                value={draft.category}
                onChange={(e) =>
                  update({ category: e.target.value as Category })
                }
              >
                {Object.entries(categories).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Studio
              <select
                aria-label="Studio"
                value={draft.studioId}
                onChange={(e) =>
                  update({ studioId: e.target.value as StudioId })
                }
              >
                {(Object.keys(studios) as StudioId[])
                  .filter((id) => offered(id, draft.category))
                  .map((id) => (
                    <option key={id} value={id}>
                      {studios[id].name}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        )}
        <div className="button-row">
          {review && (
            <button
              className="primary"
              disabled={!draft.description.trim()}
              onClick={() => submit(false)}
            >
              Choose what to share with {studios[draft.studioId].name}
            </button>
          )}
          {!initialScope && <button onClick={() => setOpen(false)}>Cancel</button>}
        </div>
      </fieldset>
    </section>
  );
}
export function PreferenceRow({
  m,
  act,
  busy,
  selection,
}: {
  m: Memory;
  act: Act;
  busy: boolean;
  selection?: ReactNode;
}) {
  const [mode, setMode] = useState<"closed" | "menu" | "edit" | "delete">(
    "closed",
  );
  const [label, setLabel] = useState(m.label);
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setMode("closed");
    toggle.current?.focus();
  }
  return (
    <div
      className="pref-edit"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="preference-line">
        {selection ?? <strong>{m.label}</strong>}
        <button
          type="button"
          ref={toggle}
          aria-label="Preference actions"
          aria-expanded={mode !== "closed"}
          onClick={() => setMode(mode === "closed" ? "menu" : "closed")}
        >
          <MoreHorizontal size={17} />
        </button>
      </div>
      {mode === "menu" && (
        <div
          role="group"
          aria-label="Preference options"
          className="preference-options"
        >
          <button
            type="button"
            onClick={() => {
              setLabel(m.label);
              setMode("edit");
            }}
          >
            Edit preference
          </button>
          <button
            type="button"
            className="destructive"
            onClick={() => setMode("delete")}
          >
            <Trash2 size={15} />
            Delete preference
          </button>
          <Source memory={m} />
        </div>
      )}
      {mode === "edit" && (
        <div>
          <label>
            Preference summary
            <input
              autoFocus
              maxLength={220}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
              }}
            />
          </label>
          <div className="button-row">
            <button
              type="button"
              disabled={busy || !label.trim()}
              onClick={async () => {
                if (await act("preference", { id: m.id, label })) close();
              }}
            >
              Save preference
            </button>
            <button type="button" onClick={close}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {mode === "delete" && (
        <div>
          <p>Delete this preference from your passport?</p>
          <div className="button-row">
            <button type="button" autoFocus onClick={close}>
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              className="destructive"
              onClick={() => act("preference", { id: m.id, label: null })}
            >
              <Trash2 size={15} />
              Confirm deletion
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export function Passport({
  v,
  act,
  busy,
  scope,
  filters,
}: {
  v: View;
  act: Act;
  busy: boolean;
  scope?: PassportScope;
  filters?: ReactNode;
}) {
  const owner = v.client!,
    p = scope ?? owner.project!,
    section = owner.sections?.find(s => s.category === p.category && s.setting === p.setting),
    entries = section?.memories ?? owner.memories,
    saved = scope ? section?.input : owner.input,
    returning = !scope && owner.returningPassport && entries.length > 0;
  const [kind, setKind] = useState<"file" | "examples">(saved?.kind ?? "file");
  const [source, setSource] = useState(saved?.source ?? ""),
    [body, setBody] = useState(saved?.body ?? ""),
    [error, setError] = useState("");
  function changeKind(k: typeof kind) {
    if (k === kind) return;
    setKind(k);
    setSource("");
    setBody("");
    setError("");
  }
  const editor = (
    <fieldset disabled={busy} className="passport-form">
      <div className="button-row">
        <button
          aria-pressed={kind === "file"}
          onClick={() => changeKind("file")}
        >
          Upload material
        </button>
        <button
          aria-pressed={kind === "examples"}
          onClick={() => changeKind("examples")}
        >
          Explore examples
        </button>
      </div>
      {kind === "file" ? (
        <>
          <label>
            Brand guidelines or sample (.txt)
            <span className="file-control">
              Choose .txt file
              <input
                aria-label="Choose .txt file"
                type="file"
                accept=".txt,text/plain"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setError("");
                  setSource("");
                  setBody("");
                  if (!/\.txt$/i.test(f.name) || f.size > 32000) {
                    setError(
                      "Choose a .txt file of up to 8,000 characters.",
                    );
                    return;
                  }
                  const value = await f.text();
                  if (value.length > 8000) {
                    setError(
                      "Choose a .txt file of up to 8,000 characters.",
                    );
                    return;
                  }
                  setSource(f.name);
                  setBody(value);
                }}
              />
            </span>
          </label>
          {source && <small>{source}</small>}
        </>
      ) : (
        <div className="example-grid">
          {examples[p.category].map((e) => (
            <label key={e.title}>
              <input
                type="radio"
                name={"example-" + v.run}
                checked={source === e.title}
                onChange={() => setSource(e.title)}
              />
              <b>{e.title}</b>
              <span>{e.description}</span>
            </label>
          ))}
        </div>
      )}
      {(kind === "examples" || body) && (
        <label>
          {kind === "file"
            ? "Material to analyse"
            : "What do you like or dislike, and why?"}
          <textarea
            rows={3}
            maxLength={8000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
      )}
      {(busy || saved?.status === "running") && (
        <p role="status">Reading your preferences…</p>
      )}
      {error && <p role="alert">{error}</p>}
      {saved?.status === "error" && (
        <p role="status">Analysis failed. Your input is saved.</p>
      )}
      {saved?.status === "empty" && (
        <p role="status">No reusable preferences found in this input.</p>
      )}
      <div className="button-row">
        <button
          disabled={busy || !source || !body.trim()}
          onClick={() => act("intake", { kind, source, body, scope })}
        >
          {saved?.status === "error"
            ? "Retry passport analysis"
            : "Analyse preferences"}
        </button>
        {!scope && !returning && (
          <button
            disabled={busy}
            onClick={() => act("share", { request: owner.project!.description, ids: [] })}
          >
            Skip and start order
          </button>
        )}
      </div>
    </fieldset>
  );
  const materials = (
    <section className="card passport-card">
      <SectionHead title={scope ? clients[owner.homeOwner!] + "’s preference passport" : "My preference passport"} icon={BookOpen}>
        <Private />
      </SectionHead>
      <div className="body passport-form">
        {scope && <p>Save preferences once and reuse them across projects. You can also continue with an empty passport.</p>}
        {filters ?? <h3>
          {categories[p.category]} ·{" "}
          {p.setting === "personal" ? "Personal" : "Corporate"}
        </h3>}
        {owner.budget && <small>Usual budget · {owner.budget}</small>}
        <p>
          {entries.length
            ? "Review your saved preferences or add more."
            : "This passport has no preferences yet."}{" "}
          You choose which preferences to share when you start a project.
        </p>
        {scope && entries.map(m => <PreferenceRow key={m.id} m={m} busy={busy}
          act={(action, data) => act(action, { ...(data as object), scope })} />)}
        {scope && entries.length > 0 && saved?.status !== "error" ? (
          <details className="history"><summary>Add materials</summary>{editor}</details>
        ) : editor}
        {saved?.model &&
          (saved.status === "saved" || saved.status === "empty") && (
            <small>Last analysis · Live model · {saved.model}</small>
          )}
      </div>
    </section>
  );
  if (returning) {
    return (
      <details className="history">
        <summary>Add materials</summary>
        {materials}
      </details>
    );
  }
  return materials;
}
