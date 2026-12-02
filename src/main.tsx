import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BriefcaseBusiness,
  ChevronRight,
  CircleAlert,
  ClipboardList,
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
import { BriefCard, Cover, Tag } from "./ui";
import { Discussion, Profile, Share } from "./discussion";
import { Estimate, OfferCard, Offers } from "./offers";
import { stages, type Role, type View } from "../shared/types";
import "./style.css";
type Tab = "room" | "memory" | "offer";
const names = { client: "Клиент", studio: "Студия" };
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
    <nav className="roles" aria-label="Выбор роли">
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
    { key: "room", name: "Комната заказа", icon: LayoutDashboard },
    { key: "offer", name: "Предложение", icon: FileText },
    {
      key: "memory",
      name: role === "client" ? "Личный профиль" : "Опыт студии",
      icon: role === "client" ? History : FolderClosed,
    },
  ] as const;
  return (
    <nav className="work-nav" aria-label="Раздел заказа">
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
        Новый прогон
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
        <div className="side-label">Рабочее пространство</div>
        <Nav role={v.role} active={tab} onTab={onTab} />
      </div>
      <div className="sidebar-bottom">
        <a className="side-link" href={href(v.run, v.role, true)}>
          <MonitorPlay size={18} />
          Режим показа
        </a>
        <NewRun role={v.role} />
        <div className="account">
          <span
            className={"avatar " + (v.role === "client" ? "peach" : "mint")}
          >
            {v.role === "client" ? "А" : "Ф"}
          </span>
          <div>
            <strong>{v.role === "client" ? "Анна" : "Студия «Форма»"}</strong>
            <small>{v.role === "client" ? "Клиент" : "Менеджер"}</small>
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
            ? "Не удалось открыть заказ. Проверьте ссылку или начните новый прогон."
            : "Открываем рабочее пространство…")}
        {(error || syncError) && <NewRun role={role} />}
      </div>
    );
  const props = { v, act, busy };
  const title =
    tab === "memory"
      ? role === "client"
        ? "Личный профиль"
        : "Опыт студии"
      : tab === "offer"
        ? "Предложение"
        : "Комната заказа";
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
                {role === "client" ? "А" : "Ф"}
              </span>
              <b>{role === "client" ? "Клиент · Анна" : "Студия · Форма"}</b>
              <Tag>{stages[v.stage]}</Tag>
              <button
                onClick={toggle}
                aria-label={
                  focus ? "Показать обе роли" : "Развернуть " + names[role]
                }
              >
                {focus ? <Rows2 size={16} /> : <Expand size={16} />}
                <span>{focus ? "Обе роли" : "Развернуть"}</span>
              </button>
            </header>
            <Nav role={role} active={tab} onTab={setTab} />
          </>
        ) : (
          <header className="top">
            <div className="breadcrumb">
              <LayoutDashboard size={16} />
              <span>Рабочее пространство</span>
              <ChevronRight size={14} />
              <b>{title}</b>
            </div>
            <Roles run={run} role={role} />
          </header>
        )}
        <div className="main-content">
          {!present && <Cover v={v} />}
          <div className="mobile-nav">
            {!present && <Nav role={role} active={tab} onTab={setTab} />}
          </div>
          {syncError && (
            <div className="notice" role="status">
              Связь с сервером прервана. Переподключаемся…
            </div>
          )}
          {error && (
            <div className="notice" role="alert">
              <CircleAlert size={18} />
              {error}
              <button onClick={clear} aria-label="Закрыть уведомление">
                <X size={15} />
              </button>
            </div>
          )}
          <div className="section-title">
            <h2>{title}</h2>
            <span className="section-line" />
            <span className="sync">
              <i className={syncError ? "offline" : ""} />
              {syncError ? "Нет связи" : "Синхронизировано"}
            </span>
          </div>
          <div className={"room-grid " + (pulse ? "received" : "")}>
            <div className="stack">
              {tab === "memory" ? (
                role === "client" ? (
                  <Profile v={v} />
                ) : (
                  <Estimate v={v} all />
                )
              ) : tab === "offer" ? (
                <Offers {...props} />
              ) : (
                <>
                  {v.offer && <OfferCard {...props} />}
                  {v.stage === "draft" && role === "client" ? (
                    <Share {...props} />
                  ) : (
                    <Discussion {...props} />
                  )}
                  {role === "studio" &&
                    v.stage !== "draft" &&
                    v.stage !== "accepted" && (
                      <section className="next-card">
                        <div className="next-icon">
                          <ClipboardList size={20} />
                        </div>
                        <div>
                          <strong>Условия заказа</strong>
                          <small>Оценка, цена и дата сдачи</small>
                        </div>
                        <button onClick={() => setTab("offer")}>
                          К предложению
                        </button>
                      </section>
                    )}
                </>
              )}
            </div>
            <aside className="stack">
              <BriefCard v={v} />
            </aside>
          </div>
          {!present && (
            <div className="mobile-tools">
              <a href={href(run, role, true)}>
                <MonitorPlay size={16} />
                Режим показа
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
  if (!run) return <div className="loading">{error || "Создаём заказ…"}</div>;
  if (!present) return <Pane {...{ run, role }} />;
  return (
    <div className={"presentation " + (focus ? "focused" : "")}>
      <header className="present-top">
        <Brand />
        <h1>Показ заказа</h1>
        <a href={href(run, focus || role)}>
          <PanelLeftClose size={16} />
          Рабочий режим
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
