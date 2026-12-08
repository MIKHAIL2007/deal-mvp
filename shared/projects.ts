export const categories = {
  web: "Web design",
  video: "Video editing",
} as const;
export type Category = keyof typeof categories;
export type Setting = "personal" | "corporate";
export const clients = { anna: "Anna", mira: "Mira", leo: "Leo" } as const;
export type ClientId = keyof typeof clients;
export const studios = {
  forma: { name: "Forma", services: ["web"] },
  meridian: { name: "Meridian", services: ["web", "video"] },
  splice: { name: "Splice", services: ["video"] },
} as const;
export type StudioId = keyof typeof studios;
export interface Participants {
  clientId: ClientId;
  studioId: StudioId;
  category: Category;
}
export interface Project extends Participants {
  setting: Setting;
  description: string;
}
export type PassportScope = Pick<Project, "category" | "setting">;
export const examples = {
  web: [
    {
      title: "Editorial layout",
      description: "Wide margins, a single column and generous spacing.",
    },
    {
      title: "Gallery grid",
      description: "Image tiles sit side by side with compact captions.",
    },
  ],
  video: [
    {
      title: "Long takes",
      description: "Let each shot linger before cutting to the next scene.",
    },
    {
      title: "Quick cuts",
      description: "Switch shots in short bursts to follow the beat.",
    },
  ],
};
export interface PassportInput {
  model: string | null;
  kind: "file" | "examples";
  source: string;
  body: string;
  status: "running" | "saved" | "empty" | "error";
}
