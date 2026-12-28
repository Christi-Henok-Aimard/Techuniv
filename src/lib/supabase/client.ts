"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

export function createClient() {
  if (browserClient) return browserClient;

  const config = getSupabasePublicConfig();
  if (!config) {
    throw new Error("La configuration publique Supabase est manquante.");
  }

  browserClient = createBrowserClient(config.url, config.key);
  return browserClient;
}

export function isSupabaseConfigured() {
  return getSupabasePublicConfig() !== null;
}
