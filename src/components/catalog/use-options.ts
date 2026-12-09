"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export function useOptions<T extends { id: string }>(path: string): T[] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<T[]>(path, { signal: controller.signal })
      .then((value) => {
        if (!controller.signal.aborted) setItems(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setItems([]);
      });
    return () => {
      controller.abort();
    };
  }, [path]);

  return items;
}
