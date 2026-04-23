import { useAutoArabic } from "@/hooks/useAutoArabic";
import { Skeleton } from "@/components/ui/skeleton";

interface BilingualTextProps {
  en: string | null | undefined;
  ar: string | null | undefined;
  /** Tailwind classes for the Arabic line. Defaults to small + muted. */
  arClassName?: string;
  /** Tailwind classes for the English line. */
  enClassName?: string;
  /** Render English (default true). Set false to render only Arabic line. */
  showEnglish?: boolean;
  /** Optional clamp for description-like multi-line text. */
  clamp?: 1 | 2 | 3;
}

/**
 * Renders English on top with auto-translated Arabic below (RTL, font-arabic).
 * If `ar` is provided it is used as-is; otherwise EN is translated via Lovable AI
 * and cached. Shows a tiny skeleton while the translation is loading.
 */
export const BilingualText = ({
  en,
  ar,
  enClassName = "font-semibold text-foreground",
  arClassName = "font-arabic text-xs text-muted-foreground/80",
  showEnglish = true,
  clamp,
}: BilingualTextProps) => {
  const arabic = useAutoArabic(en, ar);
  const clampClass = clamp ? `line-clamp-${clamp}` : "";
  const enText = (en ?? "").trim();
  const providedAr = (ar ?? "").trim();
  const loading = !providedAr && !!enText && !arabic;

  return (
    <div className="flex flex-col gap-0.5">
      {showEnglish && (
        <span className={`${enClassName} ${clampClass}`}>{enText || "—"}</span>
      )}
      {loading ? (
        <Skeleton className="h-3 w-24" />
      ) : arabic ? (
        <span dir="rtl" lang="ar" className={`${arClassName} ${clampClass}`}>
          {arabic}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground/40 italic">—</span>
      )}
    </div>
  );
};
