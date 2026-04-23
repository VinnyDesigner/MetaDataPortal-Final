import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FieldTileProps {
  label: string;
  value?: string | null;
  copyable?: boolean;
  className?: string;
}

const FieldTile = ({ label, value, copyable, className }: FieldTileProps) => {
  const [copied, setCopied] = useState(false);

  if (!value) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "group/tile relative rounded-2xl p-4 transition-all duration-200",
        "bg-white/50 backdrop-blur-sm",
        "border border-white/30",
        "hover:bg-white/70 hover:shadow-[0_4px_16px_-4px_hsla(222,100%,31.4%,0.1)]",
        className,
      )}
    >
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-foreground break-all">
        <span className="flex-1">{value}</span>
        {copyable && (
          <button
            onClick={handleCopy}
            className="shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            title="Copy"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </dd>
    </div>
  );
};

export default FieldTile;
