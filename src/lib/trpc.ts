"use client";
import { createTRPCClient, httpLink } from "@trpc/client";
import { useCallback, useEffect, useState } from "react";
import superjson from "superjson";
import type { AppRouter } from "../server/routers";

// Queries are sent as POST so that inputs such as approval tokens stay out of URL logs.
export const api = createTRPCClient<AppRouter>({
  links: [httpLink({ url: "/api/trpc", transformer: superjson, methodOverride: "POST" })],
});

export const errorText = (e: unknown) => {
  const message = e instanceof Error ? e.message : "Something went wrong";
  if (message === "UNAUTHORIZED") return "Please sign in again";
  // Validation errors arrive as a JSON list; show something readable.
  return message.startsWith("[") ? "Please check the values you entered" : message;
};

/** Loads data when `key` changes. `reload` fetches it again. */
export function useLoad<T>(load: () => Promise<T>, key = "") {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    load().then((d) => { setData(d); setError(""); }).catch((e) => setError(errorText(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}
