import { Link } from "react-router-dom";
import {
  Zap,
  Building2,
  Waves,
  Route,
  Layers,
  BarChart3,
  ArrowRight,
  Database as DatabaseIcon,
  Landmark,
  Factory,
  Radio,
  Heart,
  Mountain,
  FolderKanban,
  MapPin,
  Stethoscope,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveThemes } from "@/hooks/useThemes";
import { useState, useRef } from "react";

import catRoads from "@/assets/cat-roads.jpg";
import catUtilities from "@/assets/cat-utilities.jpg";
import catLanduse from "@/assets/cat-landuse.jpg";
import catEnvironment from "@/assets/cat-environment.jpg";
import catBuildings from "@/assets/cat-buildings.jpg";
import catMarine from "@/assets/cat-marine.jpg";
import catTopography from "@/assets/cat-topography.jpg";
import catDemographics from "@/assets/cat-demographics.jpg";
import catPetroleum from "@/assets/cat-petroleum.jpg";
import catIndustrial from "@/assets/cat-industrial.jpg";
import catProjects from "@/assets/cat-projects.jpg";

const fallbackImages = [
  catUtilities,
  catBuildings,
  catEnvironment,
  catLanduse,
  catMarine,
  catRoads,
  catTopography,
  catDemographics,
];

const themeImages: Record<string, string> = {
  Utilities: catUtilities,
  "Administrative & Governance": catBuildings,
  "Environment & Marine": catEnvironment,
  "Cultural, Tourism & Heritage": catLanduse,
  "Petroleum & Energy": catPetroleum,
  "Health & Demographics": catDemographics,
  "Topography & Land Survey": catTopography,
  "Industrial & Commerce": catIndustrial,
  "Transportation & Road Infrastructure": catRoads,
  "Project Reference": catProjects,
};

const themeIcons: Record<string, React.ElementType> = {
  Utilities: Zap,
  "Administrative & Governance": Landmark,
  "Environment & Marine": Waves,
  "Cultural, Tourism & Heritage": Building2,
  "Petroleum & Energy": Factory,
  Telecommunications: Radio,
  "Health & Demographics": Stethoscope,
  "Topography & Land Survey": MapPin,
  "Industrial & Commerce": BarChart3,
  "Transportation & Road Infrastructure": Route,
  "Project Reference": FolderKanban,
};

const HIDDEN_THEMES = ["Telecommunications"];

interface PremiumCardProps {
  theme: {
    id: string;
    name: string;
    description: string | null;
    feature_class_count: number | null;
    image_url: string | null;
  };
  image: string;
  icon: React.ElementType;
  index: number;
}

const PremiumCard = ({ theme, image, icon: Icon, index }: PremiumCardProps) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const tiltX = ((y - 50) / 50) * -4;
    const tiltY = ((x - 50) / 50) * 4;
    setTilt({ x: tiltX, y: tiltY });
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setMousePos({ x: 50, y: 50 });
  };

  return (
    <Link
      ref={cardRef}
      to={`/catalogue?theme=${theme.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative block overflow-hidden rounded-[20px] animate-fade-up"
      style={{
        animationDelay: `${index * 0.06}s`,
        perspective: "800px",
      }}
    >
      {/* Outer wrapper with 3D tilt */}
      <div
        className="relative overflow-hidden rounded-[20px] transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
          group-hover:-translate-y-2.5 group-hover:scale-[1.02]"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition:
            "transform 0.15s ease-out, box-shadow 0.5s cubic-bezier(0.4,0,0.2,1), translate 0.5s cubic-bezier(0.4,0,0.2,1), scale 0.5s cubic-bezier(0.4,0,0.2,1)",
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        {/* Animated edge glow */}
        <div
          className="absolute inset-0 rounded-[20px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-20"
          style={{
            background:
              "linear-gradient(135deg, hsla(207,100%,50%,0.15), hsla(270,80%,60%,0.1), hsla(180,80%,50%,0.15))",
            padding: "1px",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "xor",
            WebkitMaskComposite: "xor",
          }}
        />

        {/* Mouse-follow light effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10"
          style={{
            background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,0.12) 0%, transparent 60%)`,
          }}
        />

        {/* Image section (70%) */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={image}
            alt={theme.name}
            loading="lazy"
            width={768}
            height={512}
            className="h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]
              group-hover:scale-[1.08] group-hover:blur-[2px]"
          />
          {/* Dark gradient overlay */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent
            transition-all duration-500 group-hover:from-black/70 group-hover:via-black/40"
          />

          {/* Sliding glass overlay panel */}
          <div
            className="absolute inset-x-0 bottom-0 z-10 translate-y-full opacity-0
              group-hover:translate-y-0 group-hover:opacity-100
              transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] delay-100"
            style={{
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(20px)",
              borderTop: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <div className="px-4 py-3">
              <h3 className="text-lg font-bold text-white drop-shadow-md">{theme.name}</h3>
              <div className="mt-1 flex items-center gap-3 text-white/80 text-xs">
                <span className="flex items-center gap-1">
                  <Layers className="h-3 w-3" /> {theme.feature_class_count} Features
                </span>
                <span className="flex items-center gap-1">
                  <Icon className="h-3 w-3" /> Catalogue
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content section */}
        <div
          className="relative flex flex-1 flex-col justify-between p-4"
          style={{
            background: "hsl(var(--card))",
          }}
        >
          <div className="transition-all duration-400 group-hover:opacity-80">
            <div className="mb-1.5 flex items-center gap-2">
              <h3 className="text-sm font-semibold leading-tight text-foreground test">{theme.name}</h3>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{theme.description}</p>
          </div>

          <div className="mt-3 flex items-center justify-end border-t border-border pt-2">
            {/* Glass pill CTA button */}
            <span
              className="relative flex items-center gap-1.5 text-sm font-medium text-primary
              px-3 py-1 rounded-full overflow-hidden
              transition-all duration-500
              group-hover:text-primary-foreground group-hover:shadow-[0_0_20px_hsla(207,100%,50%,0.25)]"
              style={{
                background: "transparent",
              }}
            >
              {/* Button glass background on hover */}
              <span
                className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100
                transition-opacity duration-500"
                style={{
                  background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))",
                }}
              />
              {/* Shine sweep effect */}
              <span
                className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100
                transition-opacity duration-700"
                style={{
                  background:
                    "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 45%, rgba(255,255,255,0.35) 50%, transparent 55%)",
                  backgroundSize: "200% 100%",
                  animation: "shineSweep 2s ease-in-out infinite",
                }}
              />
              <span className="relative z-10 flex items-center gap-1">
                View Details{" "}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </span>
          </div>
        </div>

        {/* Hover shadow enhancement */}
        <style>{`
          .group:hover > div:first-child {
            box-shadow: 0 20px 60px rgba(0,0,0,0.2), 0 0 40px rgba(0,0,0,0.05) !important;
          }
          @keyframes shineSweep {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    </Link>
  );
};

const CatalogueGrid = () => {
  const { data: allThemes = [], isLoading } = useActiveThemes();
  const themes = allThemes.filter((t) => !HIDDEN_THEMES.includes(t.name));

  return (
    <section className="bg-muted/40 py-20">
      <div className="container">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">Data Catalogue</h2>
          <p className="mt-3 text-muted-foreground">Browse geospatial datasets across multiple themes</p>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="h-40 w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : themes.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <DatabaseIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p>No themes available at this time.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {themes.map((theme, i) => {
              const Icon = themeIcons[theme.name] ?? Layers;
              const image = theme.image_url || themeImages[theme.name] || fallbackImages[i % fallbackImages.length];
              return <PremiumCard key={theme.id} theme={theme} image={image} icon={Icon} index={i} />;
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default CatalogueGrid;
