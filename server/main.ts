import express from "express";
import { command } from "./orders";
import { recoverAnalyses } from "./model";
import { resolve } from "node:path";
import { z } from "zod";
import { atomic, createRoom, event, Problem, roleView, room } from "./data";
import { newProject, suggestCategory, intake, editEntry } from "./passport";
import { write, need } from "./data";
recoverAnalyses();
write("UPDATE intake SET status='error' WHERE status='running'");
const app = express();
app.use(express.json({ limit: "64kb" }));
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.post("/api/runs", (req, res) => {
  const { clientId } = z.strictObject({ clientId: z.enum(["anna", "mira", "leo"]).optional() }).parse(req.body ?? {});
  res.status(201).json({ run: createRoom(undefined, undefined, clientId) });
});
const path = "/api/runs/:run/:role";
app.get(path, (req, res) =>
  res.json(
    roleView(
      req.params.run,
      z.enum(["client", "studio"]).parse(req.params.role),
    ),
  ),
);
const passportActions = {
  projects: newProject,
  category: suggestCategory,
  intake,
  preference: editEntry,
};
app.post(path + "/:action", async (req, res, next) => {
  const action = String(req.params.action);
  if (!Object.hasOwn(passportActions, action)) return next();
  try {
    need(
      req.params.role === "client",
      403,
      "Only the client can manage a passport",
    );
    res.json(
      await passportActions[action as keyof typeof passportActions](
        room(String(req.params.run)),
        req.body,
      ),
    );
  } catch (e) {
    if (
      action === "category" &&
      !(e instanceof Problem || e instanceof z.ZodError)
    )
      return res.status(503).json({
        error:
          "Category suggestion unavailable. Retry or select the service yourself.",
      });
    next(e);
  }
});
app.post(path + "/:action", (req, res, next) => {
  const { run, action } = z
    .object({ run: z.string(), action: z.string() })
    .parse(req.params);
  try {
    const role = z.enum(["client", "studio"]).parse(req.params.role);
    const result = atomic(() => command(room(run), role, action, req.body));
    res.json(result);
  } catch (e) {
    if (
      e instanceof Problem &&
      (e.status === 409 ||
        (e.status === 403 && ["approve", "apply", "decline"].includes(action)))
    ) {
      const role = req.params.role === "client" ? "client" : "studio";
      event(
        room(run),
        role,
        e.status === 403 ? "command.forbidden" : "command.conflict",
        {
          command: action,
          current_version: room(run).version,
          requested_id: z.uuid().safeParse(req.body?.id).data,
          requested_offer: z.number().int().safeParse(req.body?.version).data,
        },
        e.status === 403 ? "forbidden" : "conflict",
      );
    }
    next(e);
  }
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Route not found" });
});
app.use(((err: unknown, _req, res, _next) => {
  const status =
    err instanceof Problem ? err.status : err instanceof z.ZodError ? 400 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error:
      err instanceof Problem
        ? err.message
        : status === 400
          ? "Check the values you entered"
          : "Server error",
  });
}) as express.ErrorRequestHandler);
if (process.argv.includes("--production")) {
  app.use(express.static(resolve("dist")));
  app.get("/{*path}", (_req, res) => res.sendFile(resolve("dist/index.html")));
} else {
  const { createServer } = await import("vite");
  app.use(
    (await createServer({ server: { middlewareMode: true }, appType: "spa" }))
      .middlewares,
  );
}
const port = Number(process.env.PORT || 4173);
app.listen(port, "127.0.0.1", () =>
  console.log("Deal http://127.0.0.1:" + port),
);
