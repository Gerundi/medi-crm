"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Браузерный клиент (загрузка в Storage, клиентские вызовы).
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
