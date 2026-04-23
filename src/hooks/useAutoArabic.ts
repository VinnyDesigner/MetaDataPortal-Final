import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Module-level caches so multiple components share results.
const cache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();
const STORAGE_KEY = "bsdi-en-ar-cache";

// Hydrate cache from localStorage once.
let hydrated = false;
const hydrate = () => {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const obj = JSON.parse(raw) as Record<string, string>;
      Object.entries(obj).forEach(([k, v]) => cache.set(k, v));
    }
  } catch {}
};

const persist = () => {
  if (typeof window === "undefined") return;
  try {
    const obj: Record<string, string> = {};
    cache.forEach((v, k) => { obj[k] = v; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {}
};

const translateBatch = async (texts: string[]): Promise<string[]> => {
  const { data, error } = await supabase.functions.invoke("translate-en-ar", {
    body: { texts, target: "ar" },
  });
  if (error) throw error;
  return (data?.translations ?? []) as string[];
};

const ensureTranslation = (text: string): Promise<string> => {
  hydrate();
  const key = text.trim();
  if (!key) return Promise.resolve("");
  if (cache.has(key)) return Promise.resolve(cache.get(key)!);
  if (inFlight.has(key)) return inFlight.get(key)!;

  const p = translateBatch([key])
    .then((arr) => {
      const out = arr[0] ?? "";
      if (out) {
        cache.set(key, out);
        persist();
      }
      inFlight.delete(key);
      return out;
    })
    .catch(() => {
      inFlight.delete(key);
      return "";
    });
  inFlight.set(key, p);
  return p;
};

/**
 * Returns Arabic for the given English text. If `arabic` is provided & non-empty,
 * it is returned as-is; otherwise an EN→AR translation is fetched (and cached).
 */
export function useAutoArabic(english?: string | null, arabic?: string | null): string {
  hydrate();
  const en = (english ?? "").trim();
  const ar = (arabic ?? "").trim();
  const [value, setValue] = useState<string>(() => {
    if (ar) return ar;
    if (!en) return "";
    return cache.get(en) ?? "";
  });

  useEffect(() => {
    if (ar) { setValue(ar); return; }
    if (!en) { setValue(""); return; }
    const cached = cache.get(en);
    if (cached) { setValue(cached); return; }
    let alive = true;
    ensureTranslation(en).then((res) => { if (alive) setValue(res); });
    return () => { alive = false; };
  }, [en, ar]);

  return value || ar || "";
}
