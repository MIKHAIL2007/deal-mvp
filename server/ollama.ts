import { modelName } from "./model-config";
export async function ask(
  instruction: string,
  prompt: string,
  format: object,
  signal: AbortSignal,
) {
  const url = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(
    /\/$/,
    "",
  );
  const response = await fetch(url + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: modelName,
      stream: false,
      format,
      options: { temperature: 0, seed: 42, num_ctx: 4096, num_predict: 1500 },
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!response.ok) throw new Error("provider_unavailable");
  const body = await response.json();
  if (body.model !== modelName) throw new Error("invalid_response");
  return JSON.parse(body.message.content) as unknown;
}
