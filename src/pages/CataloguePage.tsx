import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft, Search, Layers, Database, MapPin, ChevronDown,
  Building2, Landmark, TreePine, Mountain, Droplets, Waves,
  Route, Car, Fuel, Factory, Zap, Radio, Heart, Stethoscope,
  Shield, Flame, Scale, Home, MapPinned, Globe,
  Church, Building, BarChart3, Warehouse, Ship, Anchor,
  ParkingCircle, School, Hospital, FolderKanban, Tent,
  type LucideIcon,
} from "lucide-react";

const getIconForName = (name: string): LucideIcon => {
  const n = name.toLowerCase();
  if (n.includes("road") || n.includes("street") || n.includes("highway")) return Route;
  if (n.includes("building") || n.includes("footprint")) return Building2;
  if (n.includes("parcel") || n.includes("land parcel") || n.includes("cadastral")) return MapPinned;
  if (n.includes("address") || n.includes("property")) return Home;
  if (n.includes("boundary") || n.includes("boundaries") || n.includes("governorate") || n.includes("block")) return Globe;
  if (n.includes("court")) return Scale;
  if (n.includes("fire")) return Flame;
  if (n.includes("police") || n.includes("security")) return Shield;
  if (n.includes("hospital") || n.includes("health") || n.includes("clinic")) return Hospital;
  if (n.includes("school") || n.includes("education") || n.includes("university")) return School;
  if (n.includes("government")) return Landmark;
  if (n.includes("mosque") || n.includes("church") || n.includes("temple") || n.includes("religious")) return Church;
  if (n.includes("park") || n.includes("garden") || n.includes("green")) return TreePine;
  if (n.includes("water") || n.includes("well") || n.includes("drainage") || n.includes("sewer")) return Droplets;
  if (n.includes("electric") || n.includes("power") || n.includes("utility")) return Zap;
  if (n.includes("telecom") || n.includes("tower") || n.includes("antenna")) return Radio;
  if (n.includes("oil") || n.includes("gas") || n.includes("petroleum") || n.includes("fuel") || n.includes("refinery")) return Fuel;
  if (n.includes("factory") || n.includes("industrial") || n.includes("industry")) return Factory;
  if (n.includes("port") || n.includes("harbor") || n.includes("marine") || n.includes("coast")) return Anchor;
  if (n.includes("ship") || n.includes("vessel")) return Ship;
  if (n.includes("warehouse") || n.includes("storage")) return Warehouse;
  if (n.includes("parking")) return ParkingCircle;
  if (n.includes("transport") || n.includes("vehicle") || n.includes("traffic")) return Car;
  if (n.includes("mountain") || n.includes("elevation") || n.includes("contour") || n.includes("topograph")) return Mountain;
  if (n.includes("sea") || n.includes("ocean") || n.includes("wave")) return Waves;
  if (n.includes("tourism") || n.includes("heritage") || n.includes("cultural") || n.includes("camp")) return Tent;
  if (n.includes("demographic") || n.includes("population") || n.includes("census")) return Stethoscope;
  if (n.includes("commercial") || n.includes("commerce") || n.includes("market")) return BarChart3;
  if (n.includes("project")) return FolderKanban;
  return MapPin;
};
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useThemeById, useFeatureClassesByTheme } from "@/hooks/useThemes";

import catUtilities from "@/assets/cat-utilities.jpg";
import catBuildings from "@/assets/cat-buildings.jpg";
import catEnvironment from "@/assets/cat-environment.jpg";
import catLanduse from "@/assets/cat-landuse.jpg";
import catPetroleum from "@/assets/cat-petroleum.jpg";
import catDemographics from "@/assets/cat-demographics.jpg";
import catTopography from "@/assets/cat-topography.jpg";
import catIndustrial from "@/assets/cat-industrial.jpg";
import catRoads from "@/assets/cat-roads.jpg";
import catProjects from "@/assets/cat-projects.jpg";
import catMarine from "@/assets/cat-marine.jpg";

const themeImageMap: Record<string, string> = {
  "Utilities": catUtilities,
  "Administrative & Governance": catBuildings,
  "Environment & Marine": catEnvironment,
  "Cultural, Tourism & Heritage": catLanduse,
  "Petroleum & Energy": catPetroleum,
  "Health & Demographics": catDemographics,
  "Topography & Land Survey": catTopography,
  "Industrial & Commerce": catIndustrial,
  "Transportation & Road Infrastructure": catRoads,
  "Project Reference": catProjects,
  "Telecommunications": catUtilities,
};

const geometryColors: Record<string, string> = {
  Point: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  Polyline: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  Polygon: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  "Multi Patch": "bg-purple-500/10 text-purple-700 border-purple-500/20",
  Multipoint: "bg-teal-500/10 text-teal-700 border-teal-500/20",
};

const CataloguePage = () => {
  const [searchParams] = useSearchParams();
  const themeId = searchParams.get("theme");
  const [search, setSearch] = useState("");
  const [selectedDatasets, setSelectedDatasets] = useState<Set<string>>(new Set());
  const [selectedGeometries, setSelectedGeometries] = useState<Set<string>>(new Set());
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [selectedAccess, setSelectedAccess] = useState<Set<string>>(new Set());
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
  const [openFilters, setOpenFilters] = useState<Record<string, boolean>>({ dataset: true, geometry: true, tags: false, access: false, date: false });

  const { data: theme, isLoading: themeLoading } = useThemeById(themeId ?? undefined);
  const { data: featureClasses = [], isLoading: fcLoading } = useFeatureClassesByTheme(themeId ?? undefined);

  const datasets = useMemo(() => {
    const unique = [...new Set(featureClasses.map((fc) => fc.feature_dataset))];
    return unique.sort();
  }, [featureClasses]);

  const geometryTypes = useMemo(() => {
    const unique = [...new Set(featureClasses.map((fc) => fc.geometry_type).filter(Boolean))] as string[];
    return unique.sort();
  }, [featureClasses]);

  const tagOptions = useMemo(() => {
    const tags = new Set<string>();
    featureClasses.forEach((fc) => {
      if (fc.topic_categories) fc.topic_categories.split(",").forEach((t) => tags.add(t.trim()));
    });
    return [...tags].sort();
  }, [featureClasses]);

  const accessOptions = useMemo(() => {
    const opts = new Set<string>();
    featureClasses.forEach((fc) => { if (fc.access_constraints) opts.add(fc.access_constraints); });
    return [...opts].sort();
  }, [featureClasses]);

  const dateOptions = ["Last 7 days", "Last 30 days", "Last Year"];

  const toggleFilter = (set: Set<string>, value: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  };

  const toggleFilterSection = (key: string) => {
    setOpenFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filtered = useMemo(() => {
    const now = new Date();
    return featureClasses.filter((fc) => {
      if (selectedDatasets.size > 0 && !selectedDatasets.has(fc.feature_dataset)) return false;
      if (selectedGeometries.size > 0 && (!fc.geometry_type || !selectedGeometries.has(fc.geometry_type))) return false;
      if (selectedTags.size > 0) {
        const fcTags = (fc.topic_categories ?? "").split(",").map((t) => t.trim());
        if (!fcTags.some((t) => selectedTags.has(t))) return false;
      }
      if (selectedAccess.size > 0 && (!fc.access_constraints || !selectedAccess.has(fc.access_constraints))) return false;
      if (selectedDates.size > 0) {
        const updated = new Date(fc.updated_at);
        const daysDiff = (now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24);
        const matchesDate = [...selectedDates].some((d) => {
          if (d === "Last 7 days") return daysDiff <= 7;
          if (d === "Last 30 days") return daysDiff <= 30;
          if (d === "Last Year") return daysDiff <= 365;
          return true;
        });
        if (!matchesDate) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        return (
          fc.feature_class_name.toLowerCase().includes(q) ||
          (fc.description ?? "").toLowerCase().includes(q) ||
          fc.feature_dataset.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [featureClasses, search, selectedDatasets, selectedGeometries, selectedTags, selectedAccess, selectedDates]);

  const isLoading = themeLoading || fcLoading;

  // Count per dataset/geometry for filter labels
  const datasetCounts = useMemo(() => {
    const map: Record<string, number> = {};
    featureClasses.forEach((fc) => { map[fc.feature_dataset] = (map[fc.feature_dataset] || 0) + 1; });
    return map;
  }, [featureClasses]);

  const geometryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    featureClasses.forEach((fc) => { if (fc.geometry_type) map[fc.geometry_type] = (map[fc.geometry_type] || 0) + 1; });
    return map;
  }, [featureClasses]);

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)" }}>
      <Header />

      {/* Sticky back bar */}
      <div className="sticky top-0 z-30 border-b border-border/40 bg-white/70 backdrop-blur-xl">
        <div className="container flex items-center gap-4 py-3">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/5 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Back to Catalogue</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <span className="text-muted-foreground/40">|</span>
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <span className="font-medium text-foreground">{theme?.name ?? "Metadata Catalogue"}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden py-16">
        {theme?.name && (
          <img
            src={theme.image_url || themeImageMap[theme.name] || catBuildings}
            alt={theme.name}
            className="absolute inset-0 h-full w-full object-cover"
            width={1920}
            height={400}
          />
        )}
        {/* Dark overlay with gradient */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.35) 100%)" }} />
        <div className="container relative z-10">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-8 w-64 bg-white/20" />
              <Skeleton className="h-5 w-96 bg-white/20" />
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-bold md:text-4xl" style={{ color: "#FFFFFF", fontWeight: 700, textShadow: "0px 2px 8px rgba(0,0,0,0.3)" }}>
                {theme?.name}
              </h1>
              <p className="mt-2 max-w-2xl leading-relaxed" style={{ color: "#E5E7EB", lineHeight: 1.7 }}>
                {theme?.description}
              </p>
              <div className="mt-4 flex items-center gap-4 text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>
                <span className="flex items-center gap-1.5">
                  <Database className="h-4 w-4" />
                  {theme?.feature_dataset_count} Datasets
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers className="h-4 w-4" />
                  {theme?.feature_class_count} Feature Classes
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="container py-8">
        <div className="flex gap-6">
          {/* Left sidebar filters */}
          <aside className="hidden md:block w-[260px] shrink-0">
            <div className="sticky top-16 space-y-4">
              {/* Search */}
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 rounded-[14px] text-sm border-0 shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus-visible:ring-2 focus-visible:ring-primary/30 transition-all duration-200"
                    style={{ background: "#F8FAFC" }}
                  />
                </div>
              </div>

              {/* Dataset filter */}
              <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)]" style={{ border: "1px solid #F1F5F9" }}>
                <button onClick={() => toggleFilterSection("dataset")} className="flex w-full items-center justify-between transition-colors duration-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Feature Dataset</h4>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openFilters.dataset ? "rotate-180" : ""}`} />
                </button>
                {openFilters.dataset && (
                  <div className="mt-3 space-y-2.5 max-h-[280px] overflow-y-auto">
                    {datasets.map((d) => (
                      <label key={d} className="flex items-center gap-2.5 cursor-pointer group">
                        <Checkbox checked={selectedDatasets.has(d)} onCheckedChange={() => toggleFilter(selectedDatasets, d, setSelectedDatasets)} className="h-4 w-4 rounded-[4px]" />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors duration-200 flex-1 truncate">{d}</span>
                        <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">{datasetCounts[d]}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Geometry type filter */}
              <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)]" style={{ border: "1px solid #F1F5F9" }}>
                <button onClick={() => toggleFilterSection("geometry")} className="flex w-full items-center justify-between transition-colors duration-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Geometry Type</h4>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openFilters.geometry ? "rotate-180" : ""}`} />
                </button>
                {openFilters.geometry && (
                  <div className="mt-3 space-y-2.5">
                    {geometryTypes.map((g) => (
                      <label key={g} className="flex items-center gap-2.5 cursor-pointer group">
                        <Checkbox checked={selectedGeometries.has(g)} onCheckedChange={() => toggleFilter(selectedGeometries, g, setSelectedGeometries)} className="h-4 w-4 rounded-[4px]" />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors duration-200 flex-1">{g}</span>
                        <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">{geometryCounts[g]}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Tags filter */}
              <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)]" style={{ border: "1px solid #F1F5F9" }}>
                <button onClick={() => toggleFilterSection("tags")} className="flex w-full items-center justify-between transition-colors duration-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Tags</h4>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openFilters.tags ? "rotate-180" : ""}`} />
                </button>
                {openFilters.tags && (
                  <div className="mt-3 space-y-2.5 max-h-[200px] overflow-y-auto">
                    {tagOptions.map((t) => (
                      <label key={t} className="flex items-center gap-2.5 cursor-pointer group">
                        <Checkbox checked={selectedTags.has(t)} onCheckedChange={() => toggleFilter(selectedTags, t, setSelectedTags)} className="h-4 w-4 rounded-[4px]" />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors duration-200 flex-1 truncate">{t}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Access Status filter */}
              <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)]" style={{ border: "1px solid #F1F5F9" }}>
                <button onClick={() => toggleFilterSection("access")} className="flex w-full items-center justify-between transition-colors duration-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Access Status</h4>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openFilters.access ? "rotate-180" : ""}`} />
                </button>
                {openFilters.access && (
                  <div className="mt-3 space-y-2.5">
                    {accessOptions.map((a) => (
                      <label key={a} className="flex items-center gap-2.5 cursor-pointer group">
                        <Checkbox checked={selectedAccess.has(a)} onCheckedChange={() => toggleFilter(selectedAccess, a, setSelectedAccess)} className="h-4 w-4 rounded-[4px]" />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors duration-200 flex-1">{a}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Updated Date filter */}
              <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.06)]" style={{ border: "1px solid #F1F5F9" }}>
                <button onClick={() => toggleFilterSection("date")} className="flex w-full items-center justify-between transition-colors duration-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Updated Date</h4>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${openFilters.date ? "rotate-180" : ""}`} />
                </button>
                {openFilters.date && (
                  <div className="mt-3 space-y-2.5">
                    {dateOptions.map((d) => (
                      <label key={d} className="flex items-center gap-2.5 cursor-pointer group">
                        <Checkbox checked={selectedDates.has(d)} onCheckedChange={() => toggleFilter(selectedDates, d, setSelectedDates)} className="h-4 w-4 rounded-[4px]" />
                        <span className="text-sm text-foreground group-hover:text-primary transition-colors duration-200 flex-1">{d}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Clear filters */}
              {(selectedDatasets.size > 0 || selectedGeometries.size > 0 || selectedTags.size > 0 || selectedAccess.size > 0 || selectedDates.size > 0) && (
                <button
                  onClick={() => { setSelectedDatasets(new Set()); setSelectedGeometries(new Set()); setSelectedTags(new Set()); setSelectedAccess(new Set()); setSelectedDates(new Set()); }}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Right content */}
          <div className="flex-1 min-w-0">
            {/* Mobile search */}
            <div className="mb-4 md:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search feature classes…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 rounded-xl"
                />
              </div>
            </div>

            <p className="mb-4 text-sm text-muted-foreground">
              {filtered.length} of {featureClasses.length} feature classes
            </p>

            {/* Feature class cards grid */}
            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground">
                <Layers className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
                <p>No feature classes match your filters.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((fc) => (
                  <Link
                    key={fc.id}
                    to={`/feature/${fc.id}?theme=${themeId}`}
                    className="group block overflow-hidden bg-white p-5 transition-all duration-200 ease-out hover:-translate-y-1"
                    style={{ borderRadius: 16, border: "1px solid #F1F5F9", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 30px rgba(0,0,0,0.08)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.06)"; }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground leading-snug truncate">
                          {fc.feature_class_name}
                        </h3>
                      </div>
                      {fc.geometry_type && (
                        <Badge
                          variant="outline"
                          className={`shrink-0 text-[10px] font-medium rounded-full border transition-opacity duration-200 hover:opacity-80 ${geometryColors[fc.geometry_type] ?? ""}`}
                        >
                          {fc.geometry_type}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {fc.description || "No description available"}
                    </p>

                    <div className="mt-4 border-t border-border/30 pt-3">
                      <Badge variant="outline" className="text-[10px] font-normal text-muted-foreground">
                        {fc.feature_dataset}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="border-t border-border bg-background py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 Bahrain Spatial Data Infrastructure. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default CataloguePage;
