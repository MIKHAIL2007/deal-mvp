import { Passport, ProjectEntry } from "./passport";
import { clients, studios, categories } from "../shared/projects";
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
import { useRoom } from "./useRoom";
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
      name: role === "client" ? "My preferences" : "Studio portfolio",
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
async function fresh(role: Role, present = false) {
  const { run } = await api<{ run: string }>("/api/runs", {});
  location.assign(href(run, role, present));
}
function NewRun({ role, present = false }: { role: Role; present?: boolean }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <>
      <button
        disabled={busy}
        title="Start an independent demo with a fresh history"
        className="new-run"
        onClick={async () => {
          setBusy(true);
          try {
            await fresh(role, present);
          } catch (e) {
            setError((e as Error).message);
            setBusy(false);
          }
        }}
      >
        <Plus size={16} />
        New order
      </button>
      {error && <span role="alert">{error}</span>}
    </>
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
                      {v.client?.project ? (
                        <Passport {...props} />
                      ) : (
                        <ProjectEntry v={v} />
                      )}
                      <Share {...props} />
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
  const [focus, setFocus] = useState<Role | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    if (!run)
      api<{ run: string }>("/api/runs", {})
        .then((d) => location.replace(href(d.run, role, present)))
        .catch((e) => setError(e.message));
  }, []);
  if (!run) return <div className="loading">{error || "Creating order…"}</div>;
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
