import { useCallback, useEffect, useState } from "react";

import { getJson } from "./api";

type ResourceState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown };

interface LoadedResource<T> {
  key: string;
  state: ResourceState<T>;
}

export function useApiResource<T>(path: string): ResourceState<T> & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${attempt}:${path}`;
  const [result, setResult] = useState<LoadedResource<T>>({
    key: requestKey,
    state: { status: "loading" },
  });

  useEffect(() => {
    const controller = new AbortController();

    getJson<T>(path, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, state: { status: "success", data } });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, state: { status: "error", error } });
        }
      });

    return () => controller.abort();
  }, [path, requestKey]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  const state = result.key === requestKey ? result.state : { status: "loading" as const };
  return { ...state, retry };
}
