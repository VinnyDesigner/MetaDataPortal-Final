import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { useFeatureClassById, FeatureClassRow } from "@/hooks/useThemes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useUpdateFeatureClass } from "@/hooks/useFeatureClasses";
import {
  ChevronDown, Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings, Save, X,
} from "lucide-react";

type FormState = Omit<FeatureClassRow, "id" | "created_at" | "updated_at" | "theme_id">;

const DEFAULTS: FormState = {
  feature_dataset: "",
  feature_class_name: "",
  description: "",
  geometry_type: "",
  metadata_language: "English",
  character_set: "UTF-8",
  hierarchy_level: "dataset",
  metadata_standard: "ISO 19115:2003 / ISO 19139",
  metadata_standard_version: "1.0",
  resource_status: "Completed",
  creation_date: null,
  publication_date: null,
  maintenance_frequency: "As Needed",
  abstract: null,
  purpose: null,
  topic_categories: null,
  contact_organization: "Survey & Land Registration Bureau (SLRB)",
  contact_role: "Point of Contact",
  contact_email: "info@slrb.gov.bh",
  contact_phone: "+973 1753 0000",
  contact_address: null,
  extent_description: "Kingdom of Bahrain",
  west_bound: "50.3000",
  east_bound: "50.8000",
  south_bound: "25.8000",
  north_bound: "26.3000",
  temporal_start: null,
  crs_authority: "EPSG",
  crs_code: "32639",
  crs_description: "WGS 84 / UTM zone 39N",
  representation_type: "Vector",
  topology_level: "geometry only",
  distribution_format: "ESRI File Geodatabase",
  format_version: "10.0",
  transfer_protocol: "OGC:WFS, HTTPS",
  distributor: null,
  access_constraints: "Public",
  use_constraints: "Copyright",
  classification: "Unclassified",
  other_constraints: null,
  completeness: "95%",
  positional_accuracy: "±0.5 metres",
  lineage_statement: null,
  update_frequency: "As Needed",
  processing_environment: null,
  service_type: "Feature Class",
};


/* ── Collapsible Section ── */
const Section = ({ icon: Icon, title, children, defaultOpen = false }: {
  icon: React.ElementType; title: string; children: React.ReactNode; defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="admin-card border-0 overflow-hidden">
        <CollapsibleTrigger asChild>
          <button className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/30 transition-colors">
            <Icon className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm font-semibold text-foreground flex-1">{title}</span>
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4 px-5 pb-5 pt-0">
            {children}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

/* ── Field helper ── */
const Field = ({ label, value, onChange, placeholder, textarea, required }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; textarea?: boolean; required?: boolean;
}) => (
  <div className="space-y-1.5">
    <Label className="text-xs">{label}{required && " *"}</Label>
    {textarea ? (
      <Textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="text-sm" />
    ) : (
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="text-sm" />
    )}
  </div>
);

const AdminDataStoreEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: existing, isLoading } = useFeatureClassById(id);
  const updateMutation = useUpdateFeatureClass();

  const [form, setForm] = useState<FormState>({ ...DEFAULTS });
  const [isDirty, setIsDirty] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (existing && !initialized) {
      const s: any = { ...DEFAULTS };
      for (const key of Object.keys(DEFAULTS) as (keyof FormState)[]) {
        const val = (existing as any)[key];
        s[key] = val ?? DEFAULTS[key] ?? "";
      }
      setForm(s);
      setInitialized(true);
    }
  }, [existing, initialized]);

  useEffect(() => {
    if (!isLoading && !existing) navigate("/admin/datastore", { replace: true });
  }, [isLoading, existing, navigate]);

  const u = <K extends keyof FormState>(key: K, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = () => {
    if (!form.feature_class_name?.trim() || !form.feature_dataset?.trim()) return;
    const payload: any = { id: id! };
    for (const key of Object.keys(form) as (keyof FormState)[]) {
      payload[key] = (form[key] as string)?.trim() || null;
    }
    // Keep required non-null
    payload.feature_dataset = form.feature_dataset;
    payload.feature_class_name = form.feature_class_name;
    updateMutation.mutate(payload, { onSuccess: () => navigate("/admin/datastore") });
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm("You have unsaved changes. Are you sure you want to leave?")) return;
    navigate("/admin/datastore");
  };

  if (isLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Update Metadata" />
            <main className="flex-1 p-6"><Skeleton className="h-8 w-64 mb-4" /><Skeleton className="h-[400px] w-full" /></main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Update Metadata" />
          <main className="flex-1 p-6">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/datastore">Metadata Catalogue</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>Update Metadata</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <h1 className="mb-6 text-2xl font-bold text-foreground">Update Metadata</h1>

            <div className="max-w-3xl space-y-3">

              {/* 1. Basic Info */}
              <Section icon={Database} title="Basic Information" defaultOpen>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Feature Dataset" value={form.feature_dataset ?? ""} onChange={(v) => u("feature_dataset", v)} required />
                  <Field label="Feature Class Name" value={form.feature_class_name ?? ""} onChange={(v) => u("feature_class_name", v)} required />
                  <Field label="Geometry Type" value={form.geometry_type ?? ""} onChange={(v) => u("geometry_type", v)} placeholder="Polygon, Point, Polyline" />
                </div>
                <Field label="Description" value={form.description ?? ""} onChange={(v) => u("description", v)} textarea placeholder="Dataset description…" />
              </Section>

              {/* 2. Metadata Information */}
              <Section icon={Info} title="Metadata Information">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Metadata Language" value={form.metadata_language ?? ""} onChange={(v) => u("metadata_language", v)} />
                  <Field label="Character Set" value={form.character_set ?? ""} onChange={(v) => u("character_set", v)} />
                  <Field label="Hierarchy Level" value={form.hierarchy_level ?? ""} onChange={(v) => u("hierarchy_level", v)} />
                  <Field label="Metadata Standard" value={form.metadata_standard ?? ""} onChange={(v) => u("metadata_standard", v)} />
                  <Field label="Standard Version" value={form.metadata_standard_version ?? ""} onChange={(v) => u("metadata_standard_version", v)} />
                </div>
              </Section>

              {/* 3. Resource Identification */}
              <Section icon={FileText} title="Resource Identification">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Status" value={form.resource_status ?? ""} onChange={(v) => u("resource_status", v)} />
                  <Field label="Creation Date" value={form.creation_date ?? ""} onChange={(v) => u("creation_date", v)} placeholder="YYYY-MM-DD" />
                  <Field label="Publication Date" value={form.publication_date ?? ""} onChange={(v) => u("publication_date", v)} placeholder="YYYY-MM-DD" />
                  <Field label="Maintenance Frequency" value={form.maintenance_frequency ?? ""} onChange={(v) => u("maintenance_frequency", v)} />
                  <Field label="Topic Categories" value={form.topic_categories ?? ""} onChange={(v) => u("topic_categories", v)} placeholder="e.g. planningCadastre" />
                </div>
                <Field label="Abstract" value={form.abstract ?? ""} onChange={(v) => u("abstract", v)} textarea placeholder="Dataset abstract…" />
                <Field label="Purpose" value={form.purpose ?? ""} onChange={(v) => u("purpose", v)} textarea placeholder="Purpose of the dataset…" />
              </Section>

              {/* 4. Contact Information */}
              <Section icon={User} title="Contact Information">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Organization" value={form.contact_organization ?? ""} onChange={(v) => u("contact_organization", v)} />
                  <Field label="Role" value={form.contact_role ?? ""} onChange={(v) => u("contact_role", v)} />
                  <Field label="Email" value={form.contact_email ?? ""} onChange={(v) => u("contact_email", v)} />
                  <Field label="Phone" value={form.contact_phone ?? ""} onChange={(v) => u("contact_phone", v)} />
                </div>
                <Field label="Address" value={form.contact_address ?? ""} onChange={(v) => u("contact_address", v)} textarea placeholder="Full address…" />
              </Section>

              {/* 5. Geographic Extent */}
              <Section icon={Globe} title="Geographic Extent">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Extent Description" value={form.extent_description ?? ""} onChange={(v) => u("extent_description", v)} />
                  <Field label="West Bound Longitude" value={form.west_bound ?? ""} onChange={(v) => u("west_bound", v)} />
                  <Field label="East Bound Longitude" value={form.east_bound ?? ""} onChange={(v) => u("east_bound", v)} />
                  <Field label="South Bound Latitude" value={form.south_bound ?? ""} onChange={(v) => u("south_bound", v)} />
                  <Field label="North Bound Latitude" value={form.north_bound ?? ""} onChange={(v) => u("north_bound", v)} />
                  <Field label="Temporal Start" value={form.temporal_start ?? ""} onChange={(v) => u("temporal_start", v)} placeholder="YYYY-MM-DD" />
                </div>
              </Section>

              {/* 6. Reference System */}
              <Section icon={Hash} title="Reference System">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="CRS Authority" value={form.crs_authority ?? ""} onChange={(v) => u("crs_authority", v)} />
                  <Field label="CRS Code" value={form.crs_code ?? ""} onChange={(v) => u("crs_code", v)} />
                  <Field label="CRS Description" value={form.crs_description ?? ""} onChange={(v) => u("crs_description", v)} />
                </div>
              </Section>

              {/* 7. Spatial Representation */}
              <Section icon={Layers} title="Spatial Representation">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Representation Type" value={form.representation_type ?? ""} onChange={(v) => u("representation_type", v)} />
                  <Field label="Topology Level" value={form.topology_level ?? ""} onChange={(v) => u("topology_level", v)} />
                </div>
              </Section>

              {/* 8. Distribution */}
              <Section icon={Database} title="Distribution Information">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Distribution Format" value={form.distribution_format ?? ""} onChange={(v) => u("distribution_format", v)} />
                  <Field label="Format Version" value={form.format_version ?? ""} onChange={(v) => u("format_version", v)} />
                  <Field label="Transfer Protocol" value={form.transfer_protocol ?? ""} onChange={(v) => u("transfer_protocol", v)} />
                  <Field label="Distributor" value={form.distributor ?? ""} onChange={(v) => u("distributor", v)} />
                </div>
              </Section>

              {/* 9. Constraints & Security */}
              <Section icon={Shield} title="Constraints & Security">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Access Constraints" value={form.access_constraints ?? ""} onChange={(v) => u("access_constraints", v)} />
                  <Field label="Use Constraints" value={form.use_constraints ?? ""} onChange={(v) => u("use_constraints", v)} />
                  <Field label="Classification" value={form.classification ?? ""} onChange={(v) => u("classification", v)} />
                </div>
                <Field label="Other Constraints" value={form.other_constraints ?? ""} onChange={(v) => u("other_constraints", v)} textarea />
              </Section>

              {/* 10. Data Quality */}
              <Section icon={BarChart3} title="Data Quality">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Completeness" value={form.completeness ?? ""} onChange={(v) => u("completeness", v)} />
                  <Field label="Positional Accuracy" value={form.positional_accuracy ?? ""} onChange={(v) => u("positional_accuracy", v)} />
                </div>
                <Field label="Lineage Statement" value={form.lineage_statement ?? ""} onChange={(v) => u("lineage_statement", v)} textarea placeholder="Data lineage and processing history…" />
              </Section>

              {/* 11. Maintenance Information */}
              <Section icon={Settings} title="Maintenance Information">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Update Frequency" value={form.update_frequency ?? ""} onChange={(v) => u("update_frequency", v)} />
                  <Field label="Processing Environment" value={form.processing_environment ?? ""} onChange={(v) => u("processing_environment", v)} />
                </div>
              </Section>

            </div>

            <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-border bg-background px-6 py-4">
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={handleCancel} className="rounded-xl">Cancel</Button>
                <Button
                  className="rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? "Saving…" : "Update Metadata"}
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDataStoreEditPage;
