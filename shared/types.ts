export type Role = "client" | "studio";
export type Stage = "draft" | "shared" | "sent" | "accepted";
export const stages: Record<Stage, string> = {
  draft: "Черновик",
  shared: "Бриф отправлен",
  sent: "Предложение отправлено",
  accepted: "Принято",
};
export const fields = {
  theme: { label: "Тема", options: ["Тёмная", "Светлая"] },
  work: {
    label: "Состав работ",
    options: ["Только дизайн", "Дизайн и вёрстка", "Только вёрстка"],
  },
  formats: {
    label: "Форматы",
    options: ["Телефон", "Компьютер", "Телефон и компьютер"],
  },
  motion: { label: "Анимация", options: ["Без анимации", "С анимацией"] },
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
export interface Analysis {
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
  offer: Offer | null;
  accepted: number | null;
  acceptedBrief?: Brief;
  client?: { memories: Memory[] };
  studio?: {
    questions: QuestionSuggestion[];
    examples: Example[];
    matches: Example[];
    rate: number;
    range: [number, number] | null;
    draft: Terms | null;
    draftRevision: number;
  };
}
export const initialRequest =
  "Нужен промолендинг к запуску курса. На этот раз хочу тёмную тему.";
export const clarification =
  "Нужна ли вёрстка? Для каких экранов подготовить макеты?";
export const exampleMessage =
  "Только дизайн. Макеты для телефона и компьютера.";
