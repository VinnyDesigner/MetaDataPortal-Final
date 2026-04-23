import { useMemo, useState } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Info, User, FileText, Shield, Database, MapPin,
  Globe, Building2, Mail, Phone, Briefcase, Layers, Settings,
  BarChart3, Calendar, Hash, Search,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import GlassSection from "@/components/metadata/GlassSection";
import FieldTile from "@/components/metadata/FieldTile";
import PeekRow from "@/components/metadata/PeekRow";
import { useFeatureClassById, useThemeById } from "@/hooks/useThemes";
import { useMetadataSections, useMetadataFields, useMetadataValues } from "@/hooks/useMetadata";

/* helper: return value or fallback */
const v = (val: string | null | undefined, fallback: string) => val?.trim() || fallback;

/* map icon name to component */
const iconMap: Record<string, React.ElementType> = {
  Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings, MapPin, Calendar,
};

const FeatureClassDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const themeId = searchParams.get("theme");
  const [sectionSearch, setSectionSearch] = useState("");
  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set());

  const { data: fc, isLoading: fcLoading } = useFeatureClassById(id);
  const { data: theme } = useThemeById(themeId ?? fc?.theme_id ?? undefined);
  const { data: sections = [] } = useMetadataSections();
  const { data: fields = [] } = useMetadataFields();
  const { data: metaValues = [] } = useMetadataValues(id);

  const hasDynamicMetadata = sections.length > 0 && fields.length > 0;

  const hardcodedSections2 = useMemo(() => [
    { key: "metadata-info", title: "Metadata Information", Icon: Info },
    { key: "resource-id", title: "Resource Identification", Icon: FileText },
    { key: "contact-info", title: "Contact Information", Icon: User },
    { key: "geo-extent", title: "Geographic Extent", Icon: Globe },
    { key: "ref-system", title: "Reference System", Icon: Hash },
    { key: "spatial-rep", title: "Spatial Representation", Icon: Layers },
    { key: "distribution", title: "Distribution Information", Icon: Database },
    { key: "constraints", title: "Constraints & Security", Icon: Shield },
    { key: "data-quality", title: "Data Quality", Icon: BarChart3 },
    { key: "maintenance", title: "Maintenance Information", Icon: Settings },
  ], []);

  const sidebarSections = useMemo(() =>
    hasDynamicMetadata
      ? sections.map((s) => ({ key: s.id, title: s.title, Icon: iconMap[s.icon || ""] || FileText }))
      : hardcodedSections2,
    [hasDynamicMetadata, sections, hardcodedSections2]
  );

  const filteredSidebarSections = useMemo(() => {
    if (!sectionSearch) return sidebarSections;
    const q = sectionSearch.toLowerCase();
    return sidebarSections.filter((s) => s.title.toLowerCase().includes(q));
  }, [sidebarSections, sectionSearch]);

  if (fcLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(222,30%,96%)] to-[hsl(222,20%,93%)]">
        <Header />
        <div className="container py-16 space-y-4">
          <Skeleton className="h-10 w-96" />
          <Skeleton className="h-6 w-full max-w-xl" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!fc) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(222,30%,96%)] to-[hsl(222,20%,93%)]">
        <Header />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Feature Class Not Found</h1>
          <Link to="/" className="mt-4 inline-block text-primary hover:underline">← Back to Catalogue</Link>
        </div>
      </div>
    );
  }

  const backUrl = themeId ? `/catalogue?theme=${themeId}` : "/";
  const GeometryIcon = fc.geometry_type === "Point" ? MapPin : fc.geometry_type === "Polygon" ? Layers : Database;

  const valueMap: Record<string, string> = {};
  for (const mv of metaValues) {
    valueMap[mv.field_id] = mv.value;
  }

  const getFieldsForSection = (sectionId: string) =>
    fields.filter((f) => f.section_id === sectionId).sort((a, b) => a.display_order - b.display_order);

  const toggleSection = (key: string) => {
    setHiddenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isSectionVisible = (key: string) => !hiddenSections.has(key);

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(180deg, hsl(220 20% 97%) 0%, hsl(220 20% 94%) 100%)" }}>
      <Header />

      {/* Sticky back bar */}
      <div className="sticky top-0 z-30 border-b border-border/40 bg-white/70 backdrop-blur-xl">
        <div className="container flex items-center gap-4 py-3">
          <Link to={backUrl} className="group inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-all hover:bg-primary/5 hover:text-primary">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Back to {theme?.name ?? "Catalogue"}</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <span className="text-muted-foreground/40">|</span>
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            {theme && (
              <>
                <Link to={backUrl} className="hover:text-primary transition-colors">{theme.name}</Link>
                <span>/</span>
              </>
            )}
            <span className="font-medium text-foreground truncate max-w-[200px]">{fc.feature_class_name}</span>
          </nav>
        </div>
      </div>

      <div className="container py-8">
        {/* Hero summary card */}
        <div
          className="rounded-[20px] border border-white/40 p-6 shadow-[0_8px_40px_-12px_hsla(222,100%,31.4%,0.12)] md:p-8"
          style={{ background: "hsla(0,0%,100%,0.75)", backdropFilter: "blur(20px)" }}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <GeometryIcon className="h-5 w-5" />
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">
                  {fc.feature_class_name}
                </h1>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {fc.description || "No description available for this feature class."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">
                  {fc.feature_dataset}
                </Badge>
                {fc.geometry_type && (
                  <Badge variant="outline" className="text-xs">
                    <MapPin className="mr-1 h-3 w-3" />{fc.geometry_type}
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">
                  <Globe className="mr-1 h-3 w-3" />{v(fc.crs_description, "WGS 84 / UTM Zone 39N")}
                </Badge>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 border-emerald-200 text-xs">
                  {v(fc.access_constraints, "Public")}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:w-48">
              <div className="rounded-2xl border border-white/40 bg-white/50 backdrop-blur-sm p-3 text-center">
                <p className="text-xs text-muted-foreground">Standard</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{v(fc.metadata_standard, "ISO 19115")?.split("/")[0]?.trim()}</p>
              </div>
              <div className="rounded-2xl border border-white/40 bg-white/50 backdrop-blur-sm p-3 text-center">
                <p className="text-xs text-muted-foreground">Format</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{v(fc.distribution_format, "ESRI GDB")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Layout with sidebar + content */}
        <div className="mt-6 flex gap-6">
          {/* Left sidebar filters */}
          <aside className="hidden lg:block w-[240px] shrink-0">
            <div className="sticky top-16 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search sections…"
                  value={sectionSearch}
                  onChange={(e) => setSectionSearch(e.target.value)}
                  className="pl-9 rounded-xl text-sm"
                />
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Metadata Sections
                </h4>
                <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                  {filteredSidebarSections.map((s) => (
                    <label key={s.key} className="flex items-center gap-2.5 cursor-pointer group">
                      <Checkbox
                        checked={isSectionVisible(s.key)}
                        onCheckedChange={() => toggleSection(s.key)}
                        className="h-4 w-4 rounded border-border"
                      />
                      <s.Icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span className="text-sm text-foreground group-hover:text-primary transition-colors flex-1 truncate">
                        {s.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              {hiddenSections.size > 0 && (
                <button
                  onClick={() => setHiddenSections(new Set())}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Show all sections
                </button>
              )}
            </div>
          </aside>

          {/* Right content */}
          <div className="flex-1 min-w-0 space-y-4">

          {/* Dynamic sections from Metadata Configuration */}
          {hasDynamicMetadata && sections.map((section) => {
            if (!isSectionVisible(section.id)) return null;
            const sFields = getFieldsForSection(section.id);
            if (sFields.length === 0) return null;

            const Icon = iconMap[section.icon] || FileText;

            // Get first 3 fields with values for peek
            const peekItems = sFields.slice(0, 3).map((f) => ({
              label: f.label,
              value: valueMap[f.id] || f.default_value || "",
            })).filter((p) => p.value);

            return (
              <GlassSection
                key={section.id}
                icon={Icon}
                title={section.title}
                defaultOpen={section.display_order === 0}
                peekContent={peekItems.length > 0 ? <PeekRow items={peekItems} /> : undefined}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {sFields.map((field) => {
                    const fieldValue = valueMap[field.id] || field.default_value || "";
                    if (!fieldValue && field.field_type !== "Textarea") return null;

                    if (field.field_type === "Textarea") {
                      return (
                        <div key={field.id} className="col-span-full rounded-2xl border border-white/30 bg-white/40 p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{field.label}</p>
                          <p className="mt-1.5 text-sm text-foreground leading-relaxed">
                            {fieldValue || "—"}
                          </p>
                        </div>
                      );
                    }

                    return (
                      <FieldTile
                        key={field.id}
                        label={field.label}
                        value={fieldValue}
                        copyable={field.copyable}
                      />
                    );
                  })}
                </div>
              </GlassSection>
            );
          })}

          {/* Fallback: Show hardcoded sections if no dynamic metadata */}
          {!hasDynamicMetadata && (
            <>
              {isSectionVisible("metadata-info") && (
              <GlassSection icon={Info} title="Metadata Information" defaultOpen
                peekContent={<PeekRow items={[
                  { label: "Language", value: v(fc.metadata_language, "English") },
                  { label: "Standard", value: v(fc.metadata_standard, "ISO 19115:2003") },
                  { label: "Scope", value: v(fc.hierarchy_level, "Dataset") },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="File Identifier" value={`BH-BSDI-${fc.feature_class_name.replace(/\s+/g, "-").toUpperCase()}`} copyable />
                  <FieldTile label="Metadata Language" value={v(fc.metadata_language, "English")} />
                  <FieldTile label="Character Set" value={v(fc.character_set, "UTF-8")} />
                  <FieldTile label="Hierarchy Level" value={v(fc.hierarchy_level, "dataset")} />
                  <FieldTile label="Metadata Standard" value={v(fc.metadata_standard, "ISO 19115:2003 / ISO 19139")} />
                  <FieldTile label="Metadata Standard Version" value={v(fc.metadata_standard_version, "1.0")} />
                  <FieldTile label="Date Stamp" value={fc.updated_at?.split("T")[0] ?? "2026-01-01"} copyable />
                  <FieldTile label="Scope" value={v(fc.hierarchy_level, "Dataset")} />
                </div>
              </GlassSection>
              )}

              {isSectionVisible("resource-id") && (
              <GlassSection icon={FileText} title="Resource Identification"
                peekContent={<PeekRow items={[
                  { label: "Title", value: fc.feature_class_name },
                  { label: "Status", value: v(fc.resource_status, "Completed") },
                  { label: "Topic", value: v(fc.topic_categories, theme?.name ?? "General") },
                ]} />}
              >
                <div className="space-y-6">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <FieldTile label="Resource Title" value={fc.feature_class_name} />
                    <FieldTile label="Feature Dataset" value={fc.feature_dataset} />
                    <FieldTile label="Status" value={v(fc.resource_status, "Completed")} />
                    <FieldTile label="Creation Date" value={v(fc.creation_date, "2024-01-01")} />
                    <FieldTile label="Publication Date" value={v(fc.publication_date, "2024-06-01")} />
                    <FieldTile label="Maintenance Frequency" value={v(fc.maintenance_frequency, "As Needed")} />
                  </div>
                  <div className="rounded-2xl border border-white/30 bg-white/40 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Abstract</p>
                    <p className="mt-1.5 text-sm text-foreground leading-relaxed">
                      {v(fc.abstract, fc.description || `${fc.feature_class_name} feature class within the ${fc.feature_dataset} dataset.`)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/30 bg-white/40 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Purpose</p>
                    <p className="mt-1.5 text-sm text-foreground leading-relaxed">
                      {v(fc.purpose, `To provide authoritative spatial data for ${theme?.name?.toLowerCase() ?? "infrastructure"} planning.`)}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Topic Categories</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(v(fc.topic_categories, theme?.name ?? "General")).split(",").map((cat, i) => (
                        <Badge key={i} variant="secondary" className="text-xs font-normal">{cat.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassSection>
              )}

              {isSectionVisible("contact-info") && (
              <GlassSection icon={User} title="Contact Information"
                peekContent={<PeekRow items={[
                  { label: "Organization", value: v(fc.contact_organization, "SLRB") },
                  { label: "Role", value: v(fc.contact_role, "Point of Contact") },
                ]} />}
              >
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-foreground">Responsible Party</h4>
                    <div className="space-y-2">
                      {[
                        { Icon: Building2, text: v(fc.contact_organization, "Survey & Land Registration Bureau (SLRB)") },
                        { Icon: Briefcase, text: v(fc.contact_role, "Point of Contact") },
                        { Icon: Mail, text: v(fc.contact_email, "info@slrb.gov.bh") },
                        { Icon: Phone, text: v(fc.contact_phone, "+973 1753 0000") },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl bg-white/50 border border-white/30 px-4 py-2.5 text-sm transition-colors hover:bg-white/70">
                          <item.Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="font-medium text-foreground">{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-foreground">Address</h4>
                    <div className="rounded-2xl border border-white/30 bg-white/50 backdrop-blur-sm p-5 text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                        <p className="text-foreground whitespace-pre-line">
                          {v(fc.contact_address, "Building 1234, Road 4567\nManama, Capital Governorate\n316, Kingdom of Bahrain")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassSection>
              )}

              {isSectionVisible("geo-extent") && (
              <GlassSection icon={Globe} title="Geographic Extent"
                peekContent={<PeekRow items={[
                  { label: "Description", value: v(fc.extent_description, "Kingdom of Bahrain") },
                  { label: "CRS", value: `EPSG:${v(fc.crs_code, "32639")}` },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Extent Description" value={v(fc.extent_description, "Kingdom of Bahrain – all four governorates")} />
                  <FieldTile label="West Bound Longitude" value={v(fc.west_bound, "50.3000")} copyable />
                  <FieldTile label="East Bound Longitude" value={v(fc.east_bound, "50.8000")} copyable />
                  <FieldTile label="South Bound Latitude" value={v(fc.south_bound, "25.8000")} copyable />
                  <FieldTile label="North Bound Latitude" value={v(fc.north_bound, "26.3000")} copyable />
                  <FieldTile label="Temporal Start" value={v(fc.temporal_start, "2024-01-01")} />
                </div>
              </GlassSection>
              )}

              {isSectionVisible("ref-system") && (
              <GlassSection icon={Hash} title="Reference System"
                peekContent={<PeekRow items={[
                  { label: "CRS", value: `EPSG:${v(fc.crs_code, "32639")}` },
                  { label: "Authority", value: v(fc.crs_authority, "EPSG") },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="CRS Authority" value={v(fc.crs_authority, "European Petroleum Survey Group (EPSG)")} />
                  <FieldTile label="CRS Code" value={v(fc.crs_code, "32639")} copyable />
                  <FieldTile label="CRS Description" value={v(fc.crs_description, "WGS 84 / UTM zone 39N")} />
                  <FieldTile label="CRS Type" value="Projected" />
                </div>
              </GlassSection>
              )}

              {isSectionVisible("spatial-rep") && (
              <GlassSection icon={Layers} title="Spatial Representation"
                peekContent={<PeekRow items={[
                  { label: "Type", value: v(fc.representation_type, "Vector") },
                  { label: "Geometry", value: fc.geometry_type ?? "Unknown" },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Representation Type" value={v(fc.representation_type, "Vector")} />
                  <FieldTile label="Geometry Object Type" value={fc.geometry_type ?? "Unknown"} />
                  <FieldTile label="Topology Level" value={v(fc.topology_level, "geometry only")} />
                </div>
              </GlassSection>
              )}

              {isSectionVisible("distribution") && (
              <GlassSection icon={Database} title="Distribution Information"
                peekContent={<PeekRow items={[
                  { label: "Format", value: v(fc.distribution_format, "ESRI File Geodatabase") },
                  { label: "Protocol", value: v(fc.transfer_protocol, "OGC:WFS") },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Distribution Format" value={v(fc.distribution_format, "ESRI File Geodatabase")} />
                  <FieldTile label="Format Version" value={v(fc.format_version, "10.0")} />
                  <FieldTile label="Transfer Protocol" value={v(fc.transfer_protocol, "OGC:WFS, HTTPS")} />
                  <FieldTile label="Online Function" value="download" />
                  <FieldTile label="Distributor" value={v(fc.distributor, "Survey & Land Registration Bureau (SLRB)")} />
                </div>
              </GlassSection>
              )}

              {isSectionVisible("constraints") && (
              <GlassSection icon={Shield} title="Constraints & Security"
                peekContent={<PeekRow items={[
                  { label: "Access", value: v(fc.access_constraints, "Public") },
                  { label: "Classification", value: v(fc.classification, "Unclassified") },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-2xl border border-white/30 bg-white/50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Access Constraints</p>
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-700 border-emerald-200">{v(fc.access_constraints, "Public")}</Badge>
                    </div>
                  </div>
                  <FieldTile label="Use Constraints" value={v(fc.use_constraints, "Copyright")} />
                  <div className="rounded-2xl border border-white/30 bg-white/50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Classification</p>
                    <div className="mt-2">
                      <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">{v(fc.classification, "Unclassified")}</Badge>
                    </div>
                  </div>
                </div>
                <div className="mt-4 rounded-2xl border border-white/30 bg-white/40 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Other Constraints</p>
                  <p className="mt-1.5 text-sm text-foreground leading-relaxed">
                    {v(fc.other_constraints, "Attribution to Survey & Land Registration Bureau (SLRB) required for any published use.")}
                  </p>
                </div>
              </GlassSection>
              )}

              {isSectionVisible("data-quality") && (
              <GlassSection icon={BarChart3} title="Data Quality"
                peekContent={<PeekRow items={[
                  { label: "Completeness", value: v(fc.completeness, "95%") },
                  { label: "Accuracy", value: v(fc.positional_accuracy, "±0.5m") },
                ]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Completeness" value={v(fc.completeness, "95%")} />
                  <FieldTile label="Positional Accuracy" value={v(fc.positional_accuracy, "±0.5 metres")} />
                </div>
                <div className="mt-4 rounded-2xl border border-white/30 bg-white/40 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Lineage Statement</p>
                  <p className="mt-1.5 text-sm text-foreground leading-relaxed">
                    {v(fc.lineage_statement, "Data collected through field surveys, satellite imagery interpretation, and digitization of existing maps.")}
                  </p>
                </div>
              </GlassSection>
              )}

              {isSectionVisible("maintenance") && (
              <GlassSection icon={Settings} title="Maintenance Information"
                peekContent={<PeekRow items={[{ label: "Frequency", value: v(fc.update_frequency, "As Needed") }]} />}
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <FieldTile label="Update Frequency" value={v(fc.update_frequency, "As Needed")} />
                  <FieldTile label="Processing Environment" value={v(fc.processing_environment, "ArcGIS Pro 3.2, ESRI Geodatabase 10.x")} />
                </div>
              </GlassSection>
              )}
            </>
          )}
          </div>{/* end right content */}
        </div>{/* end flex layout */}
      </div>

      <footer className="mt-12 border-t border-border bg-background py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 Bahrain Spatial Data Infrastructure. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default FeatureClassDetailPage;
