import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlassSectionProps {
  icon: React.ElementType;
  title: string;
  defaultOpen?: boolean;
  peekContent?: React.ReactNode;
  children: React.ReactNode;
}

const GlassSection = ({ icon: Icon, title, defaultOpen = false, peekContent, children }: GlassSectionProps) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[20px] transition-all duration-300",
        "bg-white/70 backdrop-blur-xl",
        "border border-white/40",
        open
          ? "shadow-[0_8px_32px_-8px_hsla(222,100%,31.4%,0.15),inset_0_1px_0_hsla(0,0%,100%,0.5)]"
          : "shadow-[0_4px_20px_-4px_hsla(222,100%,31.4%,0.08),inset_0_1px_0_hsla(0,0%,100%,0.4)]",
      )}
    >
      {/* Top gradient accent */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[3px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-40",
        )}
        style={{ background: "linear-gradient(90deg, hsl(222 100% 31.4%), hsl(350 88% 42%))" }}
      />

      {/* Active glow */}
      {open && (
        <div className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-primary/10" />
      )}

      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/40"
      >
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-300",
              open
                ? "bg-primary/15 text-primary shadow-[0_0_20px_hsla(222,100%,31.4%,0.2)]"
                : "bg-muted text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-[15px] font-bold tracking-tight text-foreground">{title}</span>
        </div>

        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-300",
            open
              ? "bg-primary/10 text-primary"
              : "bg-muted/60 text-muted-foreground hover:bg-muted",
          )}
        >
          {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </div>
      </button>

      {/* Peek preview (collapsed) */}
      {!open && peekContent && (
        <div className="border-t border-border/30 px-6 pb-4 pt-3 animate-fade-in">
          {peekContent}
        </div>
      )}

      {/* Expanded content */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border/30 px-6 py-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlassSection;
