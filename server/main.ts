import express from "express";
import { command } from "./orders";
import { recoverAnalyses } from "./model";
import { resolve } from "node:path";
import { z } from "zod";
import { atomic, createRoom, event, Problem, roleView, room } from "./data";
recoverAnalyses();
const app = express();
app.use(express.json({ limit: "24kb" }));
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.post("/api/runs", (_req, res) => {
  res.status(201).json({ run: createRoom() });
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
app.post(path + "/:action", (req, res, next) => {
  const { run, action } = z
    .object({ run: z.string(), action: z.string() })
    .parse(req.params);
  try {
    const role = z.enum(["client", "studio"]).parse(req.params.role);
    const result = atomic(() => command(room(run), role, action, req.body));
    res.json(result);
  } catch (e) {
    if (e instanceof Problem && e.status === 409) {
      const role = req.params.role === "client" ? "client" : "studio";
      event(
        room(run),
        role,
        "command.conflict",
        {
          command: action,
          current_version: room(run).version,
          requested_id: z.uuid().safeParse(req.body?.id).data,
          requested_offer: z.number().int().safeParse(req.body?.version).data,
        },
        "conflict",
      );
    }
    next(e);
  }
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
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
          ? "Проверьте введённые значения"
          : "Ошибка сервера",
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
