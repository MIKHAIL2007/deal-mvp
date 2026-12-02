import React from "react";
import {
  Check,
  CircleDashed,
  FileText,
  Layers3,
  MessageSquare,
  PenTool,
  MonitorSmartphone,
  SunMoon,
  Activity,
  LockKeyhole,
  type LucideIcon,
} from "lucide-react";
import { fields, stages, type Field, type View } from "../shared/types";
export const fieldIcons: Record<Field, LucideIcon> = {
  work: PenTool,
  formats: MonitorSmartphone,
  theme: SunMoon,
  motion: Activity,
};
export const money = (cents: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date + "T12:00:00"));
export function Tag({
  children,
  tone = "",
}: React.PropsWithChildren<{ tone?: string }>) {
  return <span className={"tag " + tone}>{children}</span>;
}
export function Private() {
  return (
    <span className="private">
      <LockKeyhole size={13} /> Только вам
    </span>
  );
}
export function Cover({ v }: { v: View }) {
  const step = { draft: 0, shared: 1, sent: 2, accepted: 3 }[v.stage];
  return (
    <section className="cover">
      <div className="cover-content">
        <div className="cover-meta">
          <span>ЗАКАЗ № {String(v.number).padStart(3, "0")}</span>
          <Tag tone={"on-dark " + v.stage}>{stages[v.stage]}</Tag>
        </div>
        <h1>Промолендинг курса</h1>
        <div className="people">
          <span className="avatar sm peach">А</span>Анна{" "}
          <span className="join">/</span>
          <span className="avatar sm mint">Ф</span>Студия «Форма»
        </div>
      </div>
      <div className="cover-art" aria-hidden="true">
        <div className="print gridprint" />
        <div className="print orangeprint">
          <i />
          <b />
        </div>
      </div>
      <div className="progress">
        {["Бриф", "Обсуждение", "Предложение", "Принятие"].map((s, i) => (
          <div key={s} className={i <= step ? "reached" : ""}>
            {i < step || v.stage === "accepted" ? (
              <Check size={15} />
            ) : i === step ? (
              <span className="step-dot" />
            ) : (
              <CircleDashed size={14} />
            )}
            <span>{s}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
export function BriefCard({ v }: { v: View }) {
  const brief = v.acceptedBrief ?? v.brief,
    version = v.accepted && v.offer ? v.offer.briefVersion : v.version;
  return (
    <section className="card brief-card" data-testid="brief">
      <header className="card-head">
        <div className="heading">
          <FileText />
          <h2>{v.accepted ? "Бриф предложения" : "Общий бриф"}</h2>
        </div>
        <Tag>{version ? "v" + version : "Черновик"}</Tag>
      </header>
      <div className="brief-body">
        <p className="small-title">Запрос клиента</p>
        <p className={"brief-request " + (!v.request ? "muted" : "")}>
          {v.request || "Здесь появится переданный запрос."}
        </p>
        <div className="field-list">
          {(["work", "formats", "theme", "motion"] as Field[]).map((k) => {
            const Icon = fieldIcons[k];
            return (
              <div key={k} className="field" data-field={k}>
                <Icon size={17} />
                <div>
                  <span>{fields[k].label}</span>
                  <strong className={brief[k] ? "" : "missing"}>
                    {brief[k] || "Не указано"}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
        {!!v.shared.length && (
          <div className="permission-list">
            <p className="small-title">Переданные пожелания</p>
            {v.shared.map((p) => (
              <div key={p.id}>
                <Check size={14} />
                {p.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
export function Empty({
  icon: Icon = MessageSquare,
  title,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon />
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function SectionHead({
  icon: Icon = Layers3,
  title,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="card-head">
      <div className="heading">
        <Icon />
        <h2>{title}</h2>
      </div>
      {children}
    </header>
  );
}
