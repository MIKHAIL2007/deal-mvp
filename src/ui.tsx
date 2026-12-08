import { clients, studios } from "../shared/projects";
import React from "react";
import {
  Check,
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
import { fields, type Field, type View } from "../shared/types";
export const fieldIcons: Record<Field, LucideIcon> = {
  duration: Activity,
  captions: FileText,
  pace: Activity,
  work: PenTool,
  formats: MonitorSmartphone,
  theme: SunMoon,
  motion: Activity,
};
export const money = (cents: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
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
      <LockKeyhole size={13} /> Private
    </span>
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
          <h2>{v.accepted ? "Accepted brief" : "Confirmed brief"}</h2>
        </div>
        <Tag>{version ? "v" + version : "Draft"}</Tag>
      </header>
      <div className="brief-body">
        <p className="small-title">Client request</p>
        <p className={"brief-request " + (!v.request ? "muted" : "")}>
          {v.request || "Shared details will appear here."}
        </p>
        <div className="field-list">
          {(
            (v.participants?.category === "video"
              ? ["duration", "captions", "pace"]
              : ["work", "formats", "theme", "motion"]) as Field[]
          ).map((k) => {
            const Icon = fieldIcons[k];
            return (
              <div key={k} className="field" data-field={k}>
                <Icon size={17} />
                <div>
                  <span>{fields[k].label}</span>
                  <strong className={brief[k] ? "" : "missing"}>
                    {brief[k] || "Open"}
                  </strong>
                </div>
              </div>
            );
          })}
        </div>
        {v.participants && !v.shared.length && (
          <p className="help">No preference history shared for this service.</p>
        )}
        {!!v.shared.length && (
          <div className="permission-list">
            <p className="small-title">
              {v.role === "studio"
                ? "Shared by " + clients[v.participants?.clientId ?? "anna"]
                : "Shared with " +
                  studios[v.participants?.studioId ?? "forma"].name}
            </p>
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
