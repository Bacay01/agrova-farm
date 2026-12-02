"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/components/account/AuthProvider";

// Loads an admin API endpoint, with optional auto-refresh
export function useAdminData(url, { refreshMs } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await api(url));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [url]);

  useEffect(() => {
    let alive = true;
    const run = () => alive && reload();
    const first = setTimeout(run, 0);
    const timer = refreshMs ? setInterval(run, refreshMs) : null;
    return () => {
      alive = false;
      clearTimeout(first);
      if (timer) clearInterval(timer);
    };
  }, [reload, refreshMs]);

  return { data, error, reload, setData };
}
