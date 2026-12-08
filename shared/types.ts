import type { Participants, Project, PassportScope, PassportInput } from "./projects";
export type Role = "client" | "studio";
export type Stage = "draft" | "shared" | "sent" | "accepted";
export const stages: Record<Stage, string> = {
  draft: "Draft",
  shared: "Brief shared",
  sent: "Proposal sent",
  accepted: "Accepted",
};
export const fields = {
  duration: { label: "Final duration", options: ["30 seconds", "60 seconds"] },
  captions: { label: "Captions", options: ["Include captions", "No captions"] },
  pace: { label: "Editing pace", options: ["Gentle pace", "Fast pace"] },
  theme: { label: "Theme", options: ["Dark", "Light"] },
  work: {
    label: "Scope of work",
    options: [
      "Design only",
      "Design and implementation",
      "Implementation only",
    ],
  },
  formats: {
    label: "Layouts",
    options: ["Mobile layout", "Desktop layout", "Mobile and desktop layouts"],
  },
  motion: {
    label: "Animation",
    options: ["No animation", "Include animation"],
  },
} as const;
export type Field = keyof typeof fields;
export type Brief = Partial<Record<Field, string>>;
export interface Preference {
  id: string;
  label: string;
}
export interface Memory extends Preference {
  project: string;
  studio: string;
  quote: string;
}
export interface Example {
  title: string;
  work: string;
  formats: string;
  hours: number;
  note: string;
}
export interface Message {
  id: string;
  role: Role;
  body: string;
  time: string;
}
export interface QuestionSuggestion {
  source: string;
  text: string;
  analysisId?: string;
}
export interface Change {
  field: Field;
  value: string;
  quote: string;
}
export type PriceRange = [number, number];
export interface CostChange {
  before: PriceRange | null;
  after: PriceRange | null;
  reason: string;
  missing: string;
}
export interface CostEntry extends CostChange {
  version: number;
  afterMessage: string;
}
export interface Analysis {
  previous?: Brief;
  requester?: Role;
  decidedBy?: Role;
  intent?: "instruction" | "information" | "tentative" | "reference";
  replyOutcome?: "yes" | "no" | "deferred" | "unrelated" | "expired" | "choice";
  prompt?: string;
  resolvedBy?: string;
  replyTo?: string;
  preview?: CostChange;
  id: string;
  messageId: string;
  base: number;
  mode: "live" | "fixture";
  status: "running" | "error" | "suggested" | "applied" | "declined";
  changes: Change[];
  question: string;
  error: string;
  model: string;
}
export interface Terms {
  scope: string;
  cents: number;
  due: string;
}
export interface Offer extends Terms {
  version: number;
  briefVersion: number;
}
export interface View {
  run: string;
  order: string;
  number: number;
  role: Role;
  stage: Stage;
  request: string;
  version: number;
  brief: Brief;
  shared: Preference[];
  messages: Message[];
  analyses: Analysis[];
  costs?: CostEntry[];
  offer: Offer | null;
  accepted: number | null;
  acceptedBrief?: Brief;
  participants?: Participants;
  client?: {
    homeOwner?: Project["clientId"];
    passportHome?: string;
    hasProjects?: boolean;
    sections?: (PassportScope & { memories: Memory[]; input?: PassportInput })[];
    memories: Memory[];
    project?: Project;
    budget?: string;
    returningPassport?: boolean;
    history?: string[];
    input?: PassportInput;
  };
  studio?: {
    questions: QuestionSuggestion[];
    examples: Example[];
    matches: Example[];
    rate: number;
    extraHours?: number;
    range: [number, number] | null;
    draft: Terms | null;
    draftRevision: number;
  };
}
export const initialRequest =
  "We need a landing page for our new course. For this project, use a dark theme.";
export const clarification =
  "Do you need us to build the page? Which screen sizes should we design for?";
export const exampleMessage =
  "Design only. We need layouts for both mobile and desktop.";
