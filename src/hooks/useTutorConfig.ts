"use client";

import { useEffect, useRef, useState } from "react";
import { normalizeApiError } from "@/lib/services/apiErrors";
import { tutorApi } from "@/lib/services/tutorApi";
import type { TutorConfig } from "@/types/tutor";

export function useTutorConfig() {
  const [config, setConfig] = useState<TutorConfig | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable" | "failed">("loading");
  const [error, setError] = useState<string>();
  const [revision, setRevision] = useState(0);
  const [requestPending, setRequestPending] = useState(false);
  const refreshRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function read() {
      try {
        const data = await tutorApi.config(request.signal);
        if (request.signal.aborted) return;
        setConfig(data);
        setStatus("ready");
        setError(undefined);
        if (data.model_status?.refreshing) timer = setTimeout(() => void read(), 2000);
      } catch (reason) {
        if (request.signal.aborted) return;
        const problem = normalizeApiError(reason);
        setStatus(problem.status === 404 || problem.status === 405 ? "unavailable" : "failed");
        setError(problem.status === 404 || problem.status === 405 ? undefined : problem.message);
      }
    }

    void read();
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, [revision]);

  useEffect(() => () => refreshRequest.current?.abort(), []);

  async function refreshModels() {
    if (refreshRequest.current || config?.model_status?.refreshing) return;
    const request = new AbortController();
    refreshRequest.current = request;
    setRequestPending(true);
    setError(undefined);
    try {
      const result = await tutorApi.refreshModels(request.signal);
      if (request.signal.aborted) return;
      if (result.model_status) setConfig((current) => current && ({ ...current, model_status: result.model_status }));
      setRevision((value) => value + 1);
    } catch (reason) {
      if (!request.signal.aborted) setError(normalizeApiError(reason).message);
    } finally {
      if (refreshRequest.current === request) refreshRequest.current = null;
      if (!request.signal.aborted) setRequestPending(false);
    }
  }

  return {
    config, status, error, refreshing: requestPending || Boolean(status === "ready" && config?.model_status?.refreshing), refreshModels,
    retry: () => setRevision((value) => value + 1),
  };
}
