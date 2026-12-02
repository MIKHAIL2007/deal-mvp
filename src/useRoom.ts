import { useCallback, useEffect, useRef, useState } from "react";
import type { Role, View } from "../shared/types";
import { api, endpoint, read } from "./api";
export function useRoom(run: string, role: Role) {
  const [v, setView] = useState<View>(),
    [error, setError] = useState(""),
    [syncError, setSync] = useState(false),
    [busy, setBusy] = useState(false);
  const sequence = useRef(0),
    locked = useRef(false);
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current;
    const next = await read(run, role);
    if (ticket === sequence.current) {
      setView(next);
      setSync(false);
    }
  }, [run, role]);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        await refresh();
      } catch (e) {
        if (active) {
          setSync(true);
        }
      } finally {
        if (active) timer = setTimeout(poll, 750);
      }
    };
    void poll();
    return () => {
      active = false;
      sequence.current++;
      clearTimeout(timer);
    };
  }, [refresh]);
  const act = async (action: string, data: unknown) => {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      await api(endpoint(run, role) + "/" + action, data);
      await refresh();
      return true;
    } catch (e) {
      setError((e as Error).message);
      try {
        await refresh();
      } catch {
        setSync(true);
      }
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  return { v, error, syncError, busy, act, clear: () => setError("") };
}
export type Act = (action: string, data: unknown) => Promise<boolean>;
