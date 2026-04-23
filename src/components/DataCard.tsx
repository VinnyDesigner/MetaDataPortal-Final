import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Globe, Lock, ShieldAlert, Database, Server, Layers, Table2 } from "lucide-react";

export interface DataCardItem {
  id: string;
  title: string;
  type: "Service" | "Feature Class" | "Feature Dataset" | "Table";
  description: string;
  tags: string[];
  updatedDate: string;
  access: "Public" | "Restricted" | "Private";
  image?: string;
}

const typeConfig: Record<string, { gradient: string; badge: string; text: string; icon: typeof Database; tint: string }> = {
  Service: {
    gradient: "from-[hsl(222,100%,31%)] to-[hsl(222,80%,50%)]",
    badge: "bg-[hsl(222,100%,96%)] text-[hsl(222,100%,31%)] border-[hsl(222,100%,90%)]",
    text: "Service",
    icon: Server,
    tint: "bg-[hsl(222,60%,97%)]",
  },
  "Feature Class": {
    gradient: "from-[hsl(350,88%,42%)] to-[hsl(350,70%,55%)]",
    badge: "bg-[hsl(350,80%,96%)] text-[hsl(350,88%,42%)] border-[hsl(350,60%,90%)]",
    text: "Feature Class",
    icon: Layers,
    tint: "bg-[hsl(350,50%,97%)]",
  },
  "Feature Dataset": {
    gradient: "from-[hsl(200,80%,50%)] to-[hsl(200,60%,65%)]",
    badge: "bg-[hsl(200,60%,96%)] text-[hsl(200,80%,40%)] border-[hsl(200,50%,90%)]",
    text: "Dataset",
    icon: Database,
    tint: "bg-[hsl(200,40%,97%)]",
  },
  Table: {
    gradient: "from-[hsl(220,15%,60%)] to-[hsl(220,10%,75%)]",
    badge: "bg-[hsl(220,20%,96%)] text-[hsl(220,10%,46%)] border-[hsl(220,15%,91%)]",
    text: "Table",
    icon: Table2,
    tint: "bg-[hsl(220,15%,97%)]",
  },
};

const accessConfig: Record<string, { dot: string; glow: string; icon: typeof Globe }> = {
  Public: { dot: "bg-emerald-500", glow: "shadow-[0_0_6px_hsla(152,69%,53%,0.5)]", icon: Globe },
  Restricted: { dot: "bg-amber-500", glow: "shadow-[0_0_6px_hsla(38,92%,50%,0.5)]", icon: Lock },
  Private: { dot: "bg-red-500", glow: "shadow-[0_0_6px_hsla(0,84%,60%,0.5)]", icon: ShieldAlert },
};

const DataCard = ({ item, metadataId }: { item: DataCardItem; metadataId?: string }) => {
  const Wrapper = metadataId ? Link : "div";
  const wrapperProps = metadataId ? { to: `/metadata/${metadataId}` } : {};
  const info = typeConfig[item.type] ?? typeConfig.Table;
  const access = accessConfig[item.access] ?? accessConfig.Public;
  const TypeIcon = info.icon;
  const displayTags = item.tags.slice(0, 3);

  return (
    <Wrapper
      {...(wrapperProps as any)}
      className={`group relative block overflow-hidden rounded-[20px] ${info.tint} transition-all duration-300 ease-out
        shadow-[8px_8px_16px_rgba(0,0,0,0.05),-6px_-6px_12px_rgba(255,255,255,0.8)]
        hover:-translate-y-2 hover:scale-[1.01]
        hover:shadow-[10px_10px_24px_rgba(0,0,0,0.08),-8px_-8px_16px_rgba(255,255,255,0.9)]`}
    >
      {/* Top gradient accent strip */}
      <div className={`h-1 w-full bg-gradient-to-r ${info.gradient} transition-all duration-300 group-hover:h-1.5 group-hover:brightness-125`} />

      <div className="p-6">
        {/* Top row: icon + title + type badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${info.gradient} text-white shadow-md transition-all duration-300 group-hover:shadow-lg group-hover:scale-110`}>
              <TypeIcon className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-semibold text-foreground leading-snug truncate">
              {item.title}
            </h3>
          </div>
          <Badge variant="outline" className={`shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${info.badge}`}>
            {info.text}
          </Badge>
        </div>

        {/* Description */}
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-2">
          {item.description}
        </p>

        {/* Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {displayTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-[hsl(222,60%,96%)] px-3 py-1 text-xs font-medium text-[hsl(222,40%,45%)] backdrop-blur-sm transition-all duration-200 hover:bg-[hsl(222,50%,93%)] hover:scale-[1.04]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Bottom row */}
        <div className="mt-5 flex items-center justify-between border-t border-border/30 pt-4">
          <span className="text-xs text-muted-foreground/70">
            Updated {item.updatedDate}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${access.dot} ${access.glow}`} />
            {item.access}
          </div>
        </div>

        {/* Hover CTA */}
        <div className="mt-3 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1">
          View Details <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </Wrapper>
  );
};

export default DataCard;
