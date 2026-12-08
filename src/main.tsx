import { Passport, ProjectEntry } from "./passport";
import { clients, studios, categories, type ClientId, type PassportScope } from "../shared/projects";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BriefcaseBusiness,
  CircleAlert,
  Expand,
  FileText,
  FolderClosed,
  History,
  LayoutDashboard,
  MonitorPlay,
  PanelLeftClose,
  Plus,
  Rows2,
  UserRound,
  X,
} from "lucide-react";
import { api } from "./api";
import { useRoom, type Act } from "./useRoom";
import { BriefCard, Tag } from "./ui";
import { Discussion, Profile, Share } from "./discussion";
import { Estimate, OfferCard, Offers } from "./offers";
import { stages, type Role, type View } from "../shared/types";
import "./style.css";
type Tab = "room" | "memory" | "offer";
const names = { client: "Client", studio: "Studio" };
function href(run: string, role: Role, present = false) {
  const p = new URLSearchParams({ run, role });
  if (present) p.set("mode", "present");
  return "?" + p;
}
function Roles({
  run,
  role,
  present = false,
}: {
  run: string;
  role: Role;
  present?: boolean;
}) {
  return (
    <nav className="roles" aria-label="Switch role">
      {(["client", "studio"] as Role[]).map((r) => {
        const Icon = r === "client" ? UserRound : BriefcaseBusiness;
        return (
          <a
            key={r}
            className={r === role ? "sel" : ""}
            href={href(run, r, present)}
            aria-current={r === role ? "page" : undefined}
          >
            <Icon size={15} />
            {names[r]}
          </a>
        );
      })}
    </nav>
  );
}
function Brand() {
  return (
    <div className="brand">
      <img src="/mark.svg" alt="" />
      <span>Deal</span>
    </div>
  );
}
function Nav({
  role,
  active,
  onTab,
}: {
  role: Role;
  active: Tab;
  onTab: (t: Tab) => void;
}) {
  const items = [
    { key: "room", name: "Order room", icon: LayoutDashboard },
    { key: "offer", name: "Proposal", icon: FileText },
    {
      key: "memory",
      name: role === "client" ? "My preference passport" : "Studio portfolio",
      icon: role === "client" ? History : FolderClosed,
    },
  ] as const;
  return (
    <nav className="work-nav" aria-label="Order navigation">
      {items.map(({ key, name, icon: Icon }) => (
        <button
          key={key}
          className={key === active ? "active" : ""}
          onClick={() => onTab(key)}
          aria-current={key === active ? "page" : undefined}
        >
          <Icon size={18} />
          {name}
        </button>
      ))}
    </nav>
  );
}
function NewRun({ present = false }: { role: Role; present?: boolean }) {
  return (
    <button className="new-run" onClick={() => location.assign(present ? "?fresh=1&mode=present" : "?fresh=1")}>
      <Plus size={16} /> New demo
    </button>
  );
}
function ClientSelection({ present }: { present: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function enter(clientId: ClientId) {
    setBusy(true);
    try {
      const key = "deal-client-home-" + clientId;
      let home = new URLSearchParams(location.search).has("fresh") ? null : localStorage.getItem(key);
      if (home) {
        const response = await fetch("/api/runs/" + encodeURIComponent(home) + "/client");
        if (response.status === 404) home = null;
        else if (!response.ok) throw new Error("Could not open the saved workspace. Please try again.");
        else if (((await response.json()) as View).client?.homeOwner !== clientId) home = null;
      }
      if (!home) {
        const { run } = await api<{ run: string }>("/api/runs", { clientId });
        home = run;
        localStorage.setItem(key, home);
      }
      location.assign(href(home, "client", present) + "&home=1");
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <main className="client-entry">
      <Brand />
      <section className="card">
        <h1>Choose a client</h1>
        <div className="client-choices">
          {(Object.keys(clients) as ClientId[]).map((id) =>
            <button key={id} disabled={busy} onClick={() => enter(id)}>
              <UserRound size={18} /> {clients[id]}
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
function ClientHome({ v, act, busy, error, present }: {
  v: View; act: Act; busy: boolean; error: string; present: boolean;
}) {
  const owner = v.client!.homeOwner!;
  const params = new URLSearchParams(location.search);
  const scope: PassportScope = {
    setting: (params.get("setting") ?? (owner === "leo" ? "corporate" : "personal")) === "corporate"
      ? "corporate" : "personal",
    category: (params.get("category") ?? (owner === "anna" ? "web" : "video")) === "video"
      ? "video" : "web",
  };
  function homeUrl(step: "brief" | "passport", next = scope) {
    const query = new URLSearchParams(params);
    query.set("step", step);
    query.set("setting", next.setting);
    query.set("category", next.category);
    return "?" + query;
  }
  const heading = <div className="order-heading"><span>Client workspace</span><h1>{clients[owner]}</h1></div>;
  if (params.get("step") === "brief" || (!params.has("step") && v.client!.hasProjects)) {
    return (
      <main data-role="client">
        <header className="top"><Brand />{heading}</header>
        <div className="brief-workspace stack">
          <ProjectEntry v={v} initialScope={scope} />
          <div className="workspace-links">
            <a href={homeUrl("passport")}>Edit my preference passport</a>
            <NewRun role="client" present={present} />
          </div>
        </div>
      </main>
    );
  }
  const order = params.get("order");
  return (
    <main className="client-entry" data-role="client">
      <Brand />
      <header className="top">{heading}</header>
      {error && <p role="alert">{error}</p>}
      <Passport v={v} act={act} busy={busy} scope={scope} filters={
        <div className="form-pair">
          <label>
            Passport service
            <select value={scope.category} disabled={busy} onChange={e =>
              location.assign(homeUrl("passport", { ...scope, category: e.target.value as PassportScope["category"] }))}>
              {Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label>
            Passport context
            <select value={scope.setting} disabled={busy} onChange={e =>
              location.assign(homeUrl("passport", { ...scope, setting: e.target.value as PassportScope["setting"] }))}>
              <option value="personal">Personal</option>
              <option value="corporate">Corporate</option>
            </select>
          </label>
        </div>
      } />
      <button className="primary" disabled={busy}
        onClick={() => location.assign(order ? href(order, "client", present) : homeUrl("brief"))}>
        {order ? "Return to project" : "Continue to project brief"}
      </button>
      <NewRun role="client" present={present} />
    </main>
  );
}
function Sidebar({
  v,
  tab,
  onTab,
}: {
  v: View;
  tab: Tab;
  onTab: (t: Tab) => void;
}) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="nav-area">
        <Nav role={v.role} active={tab} onTab={onTab} />
      </div>
      <div className="sidebar-bottom">
        <a className="side-link" href={href(v.run, v.role, true)}>
          <MonitorPlay size={18} />
          Presentation view
        </a>
        <NewRun role={v.role} />
        <div className="account">
          <span
            className={"avatar " + (v.role === "client" ? "peach" : "mint")}
          >
            {v.role === "client"
              ? clients[v.participants?.clientId ?? "anna"][0]
              : studios[v.participants?.studioId ?? "forma"].name[0]}
          </span>
          <div>
            <strong>
              {v.role === "client"
                ? clients[v.participants?.clientId ?? "anna"]
                : studios[v.participants?.studioId ?? "forma"].name + " Studio"}
            </strong>
            <small>{v.role === "client" ? "Client" : "Studio manager"}</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
function Pane({
  run,
  role,
  present = false,
  focus,
  toggle,
}: {
  run: string;
  role: Role;
  present?: boolean;
  focus?: boolean;
  toggle?: () => void;
}) {
  const { v, error, syncError, busy, act, clear } = useRoom(run, role);
  const [tab, setTab] = useState<Tab>("room"),
    [pulse, setPulse] = useState(false);
  const prev = useRef<View | null>(null);
  useEffect(() => {
    if (!v) return;
    const old = prev.current;
    prev.current = v;
    if (
      old &&
      (v.version !== old.version ||
        v.offer?.version !== old.offer?.version ||
        v.accepted !== old.accepted)
    ) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 1800);
      return () => clearTimeout(t);
    }
  }, [v?.version, v?.offer?.version, v?.accepted]);
  if (!v)
    return (
      <div className="loading">
        {error ||
          (syncError
            ? "Could not open this order. Check the link or start a new order."
            : "Opening order…")}
        {(error || syncError) && <NewRun role={role} />}
      </div>
    );
  const props = { v, act, busy };
  if (v.client?.homeOwner) return <ClientHome {...props} error={error} present={present} />;
  const name =
    role === "client"
      ? clients[v.participants?.clientId ?? "anna"]
      : studios[v.participants?.studioId ?? "forma"].name;
  return (
    <div className={present ? "pane" : "app"} data-role={role}>
      {!present && <Sidebar v={v} tab={tab} onTab={setTab} />}
      <main>
        {present ? (
          <>
            <header className="pane-head">
              <span
                className={
                  "avatar sm " + (role === "client" ? "peach" : "mint")
                }
              >
                {name[0]}
              </span>
              <b>{names[role] + " · " + name}</b>
              <Tag>{stages[v.stage]}</Tag>
              <button
                onClick={toggle}
                aria-label={focus ? "Show both roles" : "Expand " + names[role]}
              >
                {focus ? <Rows2 size={16} /> : <Expand size={16} />}
                <span>{focus ? "Both roles" : "Expand"}</span>
              </button>
            </header>
            <Nav role={role} active={tab} onTab={setTab} />
          </>
        ) : (
          <header className="top">
            <div className="order-heading">
              <span>Order {String(v.number).padStart(3, "0")}</span>
              <h1>
                {v.participants
                  ? categories[v.participants.category] + " project"
                  : "Landing page project"}
              </h1>
            </div>
            <Roles run={run} role={role} />
          </header>
        )}
        <div className="main-content">
          <div className="mobile-nav">
            {!present && <Nav role={role} active={tab} onTab={setTab} />}
          </div>
          {syncError && (
            <div className="notice" role="status">
              Connection lost. Reconnecting…
            </div>
          )}
          {error && (
            <div className="notice" role="alert">
              <CircleAlert size={18} />
              {error}
              <button onClick={clear} aria-label="Dismiss notice">
                <X size={15} />
              </button>
            </div>
          )}
          {!present && (
            <div className="order-context">
              <b>{name + " · " + names[role]}</b>
              <Tag>{stages[v.stage]}</Tag>
            </div>
          )}
          <div
            className={
              "room-grid " +
              (v.stage === "draft" ? "unshared " : "") +
              (pulse ? "received" : "")
            }
          >
            <div className="stack">
              {tab === "memory" ? (
                role === "client" ? (
                  <>
                    <Profile {...props} />
                    {v.client?.passportHome &&
                      <a href={href(v.client.passportHome, "client", present) + "&home=1&step=passport&order=" + run +
                        "&category=" + v.client.project!.category + "&setting=" + v.client.project!.setting}>Edit my preference passport</a>}
                    {v.client?.passportHome && v.client.input && v.stage === "draft" &&
                      <details><summary>Previous project materials</summary><Passport {...props} /></details>}
                    <ProjectEntry v={v} />
                  </>
                ) : (
                  <Estimate v={v} all />
                )
              ) : tab === "offer" ? (
                <Offers {...props} />
              ) : (
                <>
                  {v.offer && <OfferCard {...props} />}
                  {v.stage === "draft" && role === "client" ? (
                    <>
                      {v.client?.passportHome ? <Share {...props} /> : v.client?.project && v.client.returningPassport && v.client.memories.length > 0 ? (
                        <>
                          <Share {...props} />
                          <Passport {...props} />
                        </>
                      ) : (
                        <>
                          {v.client?.project ? <Passport {...props} /> : <ProjectEntry v={v} />}
                          <Share {...props} />
                        </>
                      )}
                    </>
                  ) : v.accepted ? (
                    <details className="history">
                      <summary>Conversation history</summary>
                      <Discussion {...props} />
                    </details>
                  ) : (
                    <Discussion {...props} />
                  )}
                  {role === "client" && v.stage !== "draft" && (
                    <ProjectEntry v={v} />
                  )}
                  {role === "studio" &&
                    v.stage !== "draft" &&
                    v.stage !== "accepted" && (
                      <button
                        className="proposal-link"
                        onClick={() => setTab("offer")}
                      >
                        <FileText size={16} />{" "}
                        {v.offer ? "Review proposal" : "Prepare proposal"}
                      </button>
                    )}
                </>
              )}
            </div>
            {v.stage !== "draft" && (
              <aside className="stack">
                <BriefCard v={v} />
              </aside>
            )}
          </div>
          {!present && (
            <div className="mobile-tools">
              <a href={href(run, role, true)}>
                <MonitorPlay size={16} />
                Presentation view
              </a>
              <NewRun role={role} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
function App() {
  const p = new URLSearchParams(location.search),
    run = p.get("run"),
    role: Role = p.get("role") === "studio" ? "studio" : "client",
    present = p.get("mode") === "present";
  const [focus, setFocus] = useState<Role | null>(null);
  if (!run) return <ClientSelection present={present} />;
  if (p.get("home") === "1" && role === "client") return <Pane run={run} role="client" present={present} />;
  if (!present) return <Pane {...{ run, role }} />;
  return (
    <div className={"presentation " + (focus ? "focused" : "")}>
      <header className="present-top">
        <Brand />
        <h1>Order presentation</h1>
        <a href={href(run, focus || role)}>
          <PanelLeftClose size={16} />
          Single-role view
        </a>
        <NewRun role={role} present />
      </header>
      <div className="mobile-roles">
        <Roles run={run} role={role} present />
      </div>
      <div className="panes">
        {(["client", "studio"] as Role[]).map((r) => (
          <div
            key={r}
            className={
              (focus && focus !== r ? "off " : "") +
              (role !== r ? "mobile-off" : "")
            }
          >
            <Pane
              run={run}
              role={r}
              present
              focus={focus === r}
              toggle={() => setFocus(focus === r ? null : r)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
