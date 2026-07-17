import { useCallback, useEffect, useRef, useState } from "react";
import { deriveSnapshot, fetchRecords, type GridSnapshot } from "./eco2mix";

export type FetchStatus = "loading" | "ready" | "error";

export interface GridData {
  snapshot: GridSnapshot | null;
  status: FetchStatus;
  fetching: boolean;
  error: string | null;
  fetchedAt: Date | null;
  refresh: () => void;
}

export function useGridData(intervalMs: number): GridData {
  const [snapshot, setSnapshot] = useState<GridSnapshot | null>(null);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setFetching(true);
    try {
      const records = await fetchRecords(controller.signal);
      if (controller.signal.aborted) return;
      setSnapshot(deriveSnapshot(records));
      setFetchedAt(new Date());
      setStatus("ready");
      setError(null);
    } catch (e) {
      if (controller.signal.aborted) return;
      setStatus("error");
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      if (abortRef.current === controller) setFetching(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  useEffect(() => {
    if (intervalMs <= 0) return;
    const id = setInterval(() => void load(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, load]);

  return { snapshot, status, fetching, error, fetchedAt, refresh: load };
}
