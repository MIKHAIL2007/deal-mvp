import type { Role, View } from "../shared/types";
export async function api<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(
    url,
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "Could not complete the action");
  return data as T;
}
export const endpoint = (run: string, role: Role) =>
  "/api/runs/" + run + "/" + role;
export const read = (run: string, role: Role) => api<View>(endpoint(run, role));
