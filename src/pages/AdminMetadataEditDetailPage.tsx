import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { FeatureClassRow } from "@/hooks/useThemes";
import { toast } from "sonner";
import {
  ArrowLeft, Save, Info, FileText, User, Globe, Map, Database,
  Shield, BarChart3, Settings, Minus, Plus, Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FCField = {
  key: keyof FeatureClassRow;
  label: string;
  labelAr?: string;
  type?: "text" | "textarea" | "date" | "select";
  required?: boolean;
  copyable?: boolean;
  options?: string[];
};

type SectionDef = {
  title: string;
  titleAr?: string;
  icon: React.ElementType;
  fields: FCField[];
  peekFields?: { label: string; key: keyof FeatureClassRow }[];
};

const sections: SectionDef[] = [
  {
    title: "Metadata Information",
    titleAr: "معلومات البيانات الوصفية",
    icon: Info,
    peekFields: [
      { label: "Language", key: "metadata_language" },
      { label: "Standard", key: "metadata_standard" },
      { label: "Character Set", key: "character_set" },
    ],
    fields: [
      { key: "metadata_language", label: "Metadata Language", labelAr: "لغة البيانات الوصفية", required: true, type: "select", options: ["English", "Arabic", "French", "Spanish"] },
      { key: "character_set", label: "Character Set", labelAr: "مجموعة الأحرف", required: true, type: "select", options: ["UTF-8", "UTF-16", "ISO-8859-1", "ASCII"] },
      { key: "hierarchy_level", label: "Hierarchy Level", labelAr: "مستوى التسلسل", required: true, type: "select", options: ["dataset", "series", "service", "feature", "featureType"] },
      { key: "metadata_standard", label: "Metadata Standard", labelAr: "معيار البيانات الوصفية" },
      { key: "metadata_standard_version", label: "Metadata Standard Version", labelAr: "إصدار المعيار" },
      { key: "tags" as keyof FeatureClassRow, label: "Tags", labelAr: "الوسوم" },
    ],
  },
  {
    title: "Resource Identification",
    titleAr: "تعريف المورد",
    icon: FileText,
    peekFields: [
      { label: "Title", key: "feature_class_name" },
      { label: "Status", key: "resource_status" },
      { label: "Topic", key: "topic_categories" },
    ],
    fields: [
      { key: "feature_class_name", label: "Resource Title", labelAr: "عنوان المورد", required: true },
      { key: "feature_dataset", label: "Feature Dataset", labelAr: "مجموعة بيانات المعالم", required: true },
      { key: "resource_status", label: "Status", labelAr: "الحالة", type: "select", options: ["Completed", "Ongoing", "Planned", "Under Development", "Historical Archive"] },
      { key: "creation_date", label: "Creation Date", labelAr: "تاريخ الإنشاء", type: "date" },
      { key: "publication_date", label: "Publication Date", labelAr: "تاريخ النشر", type: "date" },
      { key: "maintenance_frequency", label: "Maintenance Frequency", labelAr: "تكرار الصيانة", type: "select", options: ["As Needed", "Daily", "Weekly", "Monthly", "Quarterly", "Annually", "Irregular", "Not Planned"] },
      { key: "abstract", label: "Abstract", labelAr: "ملخص", type: "textarea" },
      { key: "purpose", label: "Purpose", labelAr: "الغرض", type: "textarea" },
      { key: "topic_categories", label: "Topic Categories", labelAr: "فئات الموضوع", required: true },
    ],
  },
  {
    title: "Contact Information",
    titleAr: "معلومات الاتصال",
    icon: User,
    peekFields: [
      { label: "Organization", key: "contact_organization" },
      { label: "Role", key: "contact_role" },
    ],
    fields: [
      { key: "contact_organization", label: "Organization", labelAr: "المنظمة", required: true },
      { key: "contact_role", label: "Role", labelAr: "الدور", type: "select", options: ["Point of Contact", "Custodian", "Owner", "Distributor", "Author", "Publisher", "Processor"] },
      { key: "contact_email", label: "Email", labelAr: "البريد الإلكتروني", required: true },
      { key: "contact_phone", label: "Phone", labelAr: "الهاتف" },
      { key: "contact_address", label: "Address", labelAr: "العنوان", type: "textarea" },
    ],
  },
  {
    title: "Geographic Extent",
    titleAr: "النطاق الجغرافي",
    icon: Globe,
    peekFields: [
      { label: "Description", key: "extent_description" },
      { label: "CRS", key: "crs_code" },
    ],
    fields: [
      { key: "extent_description", label: "Extent Description", labelAr: "وصف النطاق" },
      { key: "west_bound", label: "West Bound Longitude", labelAr: "خط الطول الغربي", copyable: true },
      { key: "east_bound", label: "East Bound Longitude", labelAr: "خط الطول الشرقي", copyable: true },
      { key: "south_bound", label: "South Bound Latitude", labelAr: "خط العرض الجنوبي", copyable: true },
      { key: "north_bound", label: "North Bound Latitude", labelAr: "خط العرض الشمالي", copyable: true },
      { key: "temporal_start", label: "Temporal Start", labelAr: "بداية الفترة الزمنية", type: "date" },
    ],
  },
  {
    title: "Reference System",
    titleAr: "نظام الإسناد",
    icon: Map,
    peekFields: [
      { label: "Authority", key: "crs_authority" },
      { label: "Code", key: "crs_code" },
    ],
    fields: [
      { key: "crs_authority", label: "CRS Authority", labelAr: "هيئة نظام الإحداثيات", required: true, type: "select", options: ["EPSG", "OGC", "ISO"] },
      { key: "crs_code", label: "CRS Code", labelAr: "رمز نظام الإحداثيات", required: true, copyable: true },
      { key: "crs_description", label: "CRS Description", labelAr: "وصف نظام الإحداثيات" },
    ],
  },
  {
    title: "Spatial Representation",
    titleAr: "التمثيل المكاني",
    icon: Database,
    peekFields: [
      { label: "Type", key: "representation_type" },
      { label: "Topology", key: "topology_level" },
    ],
    fields: [
      { key: "representation_type", label: "Representation Type", labelAr: "نوع التمثيل", type: "select", options: ["Vector", "Raster", "Grid", "TIN", "Text Table"] },
      { key: "topology_level", label: "Topology Level", labelAr: "مستوى الطوبولوجيا", type: "select", options: ["geometry only", "topology 1D", "topology 2D", "topology 3D", "full topology"] },
    ],
  },
  {
    title: "Distribution Information",
    titleAr: "معلومات التوزيع",
    icon: Database,
    peekFields: [
      { label: "Format", key: "distribution_format" },
      { label: "Protocol", key: "transfer_protocol" },
    ],
    fields: [
      { key: "distribution_format", label: "Distribution Format", labelAr: "صيغة التوزيع", required: true, type: "select", options: ["ESRI File Geodatabase", "Shapefile", "GeoJSON", "GML", "KML", "CSV", "GeoPackage", "GeoTIFF"] },
      { key: "format_version", label: "Format Version", labelAr: "إصدار الصيغة" },
      { key: "transfer_protocol", label: "Transfer Protocol", labelAr: "بروتوكول النقل", type: "select", options: ["OGC:WFS, HTTPS", "OGC:WMS", "OGC:WCS", "HTTPS", "FTP", "REST API"] },
      { key: "distributor", label: "Distributor", labelAr: "الموزع" },
    ],
  },
  {
    title: "Constraints & Security",
    titleAr: "القيود والأمان",
    icon: Shield,
    peekFields: [
      { label: "Access", key: "access_constraints" },
      { label: "Classification", key: "classification" },
    ],
    fields: [
      { key: "access_constraints", label: "Access Constraints", labelAr: "قيود الوصول", required: true, type: "select", options: ["Public", "Restricted", "Confidential", "Government Only", "Internal Only"] },
      { key: "use_constraints", label: "Use Constraints", labelAr: "قيود الاستخدام", type: "select", options: ["Copyright", "License", "Patent", "Trademark", "Unrestricted", "Other Restrictions"] },
      { key: "classification", label: "Classification", labelAr: "التصنيف", type: "select", options: ["Unclassified", "Restricted", "Confidential", "Secret", "Top Secret"] },
      { key: "other_constraints", label: "Other Constraints", labelAr: "قيود أخرى", type: "textarea" },
    ],
  },
  {
    title: "Data Quality",
    titleAr: "جودة البيانات",
    icon: BarChart3,
    peekFields: [
      { label: "Completeness", key: "completeness" },
      { label: "Accuracy", key: "positional_accuracy" },
    ],
    fields: [
      { key: "completeness", label: "Completeness", labelAr: "الاكتمال" },
      { key: "positional_accuracy", label: "Positional Accuracy", labelAr: "الدقة المكانية" },
      { key: "lineage_statement", label: "Lineage Statement", labelAr: "بيان السلالة", type: "textarea" },
    ],
  },
  {
    title: "Maintenance Information",
    titleAr: "معلومات الصيانة",
    icon: Settings,
    peekFields: [
      { label: "Frequency", key: "update_frequency" },
    ],
    fields: [
      { key: "update_frequency", label: "Update Frequency", labelAr: "تكرار التحديث", type: "select", options: ["As Needed", "Daily", "Weekly", "Monthly", "Quarterly", "Annually", "Irregular", "Not Planned"] },
      { key: "processing_environment", label: "Processing Environment", labelAr: "بيئة المعالجة" },
    ],
  },
];

const AdminMetadataEditDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: fc, isLoading } = useQuery({
    queryKey: ["feature_classes", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("feature_classes")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as FeatureClassRow;
    },
    enabled: !!id,
  });

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [formDataAr, setFormDataAr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [openSections, setOpenSections] = useState<Set<number>>(new Set([0]));

  // Fields that don't need bilingual EN/AR inputs (numeric/date/CRS code/email/phone/coords)
  const NON_BILINGUAL_KEYS = new Set<string>([
    "creation_date", "publication_date", "temporal_start",
    "west_bound", "east_bound", "south_bound", "north_bound",
    "crs_code", "crs_authority",
    "contact_email", "contact_phone",
    "metadata_standard_version",
  ]);

  useEffect(() => {
    if (fc) {
      const init: Record<string, string> = {};
      const initAr: Record<string, string> = {};
      for (const section of sections) {
        for (const field of section.fields) {
          init[field.key] = (fc[field.key] as string) ?? "";
          const arKey = `${field.key}_ar` as keyof FeatureClassRow;
          initAr[field.key] = ((fc as any)[arKey] as string) ?? "";
        }
      }
      setFormData(init);
      setFormDataAr(initAr);
    }
  }, [fc]);

  const toggleSection = (idx: number) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  };

  // Validation: every required field must be filled in EN AND AR (unless non-bilingual)
  const missingFields = sections.flatMap((s) =>
    s.fields.filter((f) => {
      if (!f.required) return false;
      const enMissing = !formData[f.key]?.trim();
      const needsAr = !NON_BILINGUAL_KEYS.has(f.key as string);
      const arMissing = needsAr && !formDataAr[f.key]?.trim();
      return enMissing || arMissing;
    })
  );
  const isFormValid = missingFields.length === 0;

  const handleSave = async () => {
    if (!id) return;
    if (!isFormValid) {
      toast.error("Please fill required fields in both English and Arabic.");
      return;
    }
    setSaving(true);

    const knownColumns = new Set(sections.flatMap((s) => s.fields.map((f) => f.key)));
    const payload: Record<string, string | null> = {};
    for (const [key, val] of Object.entries(formData)) {
      if (knownColumns.has(key as keyof FeatureClassRow)) {
        payload[key] = val || null;
        if (!NON_BILINGUAL_KEYS.has(key)) {
          payload[`${key}_ar`] = formDataAr[key] || null;
        }
      }
    }

    const { error } = await supabase
      .from("feature_classes")
      .update(payload as any)
      .eq("id", id);

    setSaving(false);
    if (error) {
      toast.error(error.message || "Failed to update metadata");
    } else {
      toast.success("Metadata updated successfully");
      queryClient.invalidateQueries({ queryKey: ["feature_classes"] });
    }
  };

  if (isLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Metadata" />
            <main className="flex-1 p-6 lg:p-8 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  if (!fc) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Metadata" />
            <main className="flex-1 p-6 lg:p-8 text-center">
              <p className="text-muted-foreground">Feature class not found.</p>
              <Button variant="outline" className="mt-4 gap-2" onClick={() => navigate("/admin/metadata")}>
                <ArrowLeft className="h-4 w-4" /> Back to Metadata
              </Button>
            </main>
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
          <AdminHeader title="Metadata" />
          <main className="flex-1 p-6 lg:p-8">
            {/* Top bar */}
            <div className="mb-6 flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate("/admin/metadata")}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{fc.feature_class_name}</h1>
                  {fc.feature_class_name_ar && (
                    <p dir="rtl" className="font-arabic text-base text-foreground/80">{fc.feature_class_name_ar}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{fc.feature_dataset}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Button
                  className="rounded-xl gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  onClick={handleSave}
                  disabled={saving || !isFormValid}
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Submitting…" : "Submit"}
                </Button>
                {!isFormValid && (
                  <p className="text-xs text-destructive max-w-[260px] text-right">
                    Please fill required fields in both English and Arabic ({missingFields.length} remaining).
                  </p>
                )}
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {sections.map((section, idx) => {
                const isOpen = openSections.has(idx);
                const Icon = section.icon;

                return (
                  <div
                    key={section.title}
                    className="rounded-2xl border border-border/60 bg-card overflow-hidden"
                    style={{ boxShadow: "0 2px 12px -4px hsla(0,0%,0%,0.06)" }}
                  >
                    {/* Section Top Gradient Line */}
                    <div className="h-[3px] bg-gradient-to-r from-primary via-primary/60 to-destructive" />

                    {/* Header */}
                    <button
                      onClick={() => toggleSection(idx)}
                      className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-accent/30 transition-colors"
                    >
                      <div className="flex flex-1 items-center gap-3">
                        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", isOpen ? "bg-primary/20" : "bg-muted")}>
                          <Icon className={cn("h-4 w-4", isOpen ? "text-primary" : "text-muted-foreground")} />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                          <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
                          {section.titleAr && (
                            <span dir="rtl" lang="ar" className="font-arabic text-sm text-muted-foreground border-l border-border/50 pl-2 sm:border-l-0 sm:pl-0 sm:before:content-['|'] sm:before:mx-2 sm:before:text-muted-foreground/30">
                              {section.titleAr}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        {isOpen ? (
                          <Minus className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Plus className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {/* Peek row (always visible) */}
                    {!isOpen && section.peekFields && (
                      <div className="px-6 pb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        {section.peekFields.map((pf) => (
                          <span key={pf.key} className="text-muted-foreground">
                            {pf.label}: <span className="font-medium text-foreground">{formData[pf.key] || "—"}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Expanded content */}
                    {isOpen && (
                      <div className="px-6 pb-6">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {section.fields.map((field) => {
                            const showAr = !NON_BILINGUAL_KEYS.has(field.key as string) &&
                              (field.type === "textarea" || field.type === undefined || field.type === "text" || field.type === "select");
                            const isWide = field.type === "textarea" || showAr;
                            return (
                            <div
                              key={field.key}
                              className={cn(
                                "space-y-2 rounded-xl border border-border/40 bg-muted/30 p-4",
                                isWide && "sm:col-span-2 lg:col-span-3"
                              )}
                            >
                              <div className={cn("grid gap-3", showAr ? "sm:grid-cols-2" : "")}>
                                {/* EN side */}
                                <div className="space-y-1.5">
                                  <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    {field.label}
                                    {field.required && <span className="text-destructive ml-0.5">*</span>}
                                  </Label>
                                  <div className="flex items-center gap-2">
                                    {field.type === "textarea" ? (
                                      <Textarea
                                        value={formData[field.key] ?? ""}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                        placeholder={`Enter ${field.label}`}
                                        rows={3}
                                        className="rounded-lg border-border/50 bg-background text-sm"
                                      />
                                    ) : field.type === "select" && field.options ? (
                                      <Select
                                        value={formData[field.key] ?? ""}
                                        onValueChange={(v) => setFormData((prev) => ({ ...prev, [field.key]: v }))}
                                      >
                                        <SelectTrigger className="rounded-lg border-border/50 bg-background text-sm">
                                          <SelectValue placeholder={`Select ${field.label}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {field.options.map((opt) => (
                                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    ) : (
                                      <Input
                                        type={field.type === "date" ? "date" : "text"}
                                        value={formData[field.key] ?? ""}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                        placeholder={`Enter ${field.label}`}
                                        className="rounded-lg border-border/50 bg-background text-sm"
                                      />
                                    )}
                                    {field.copyable && formData[field.key] && (
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-primary"
                                        onClick={() => copyToClipboard(formData[field.key])}
                                      >
                                        <Copy className="h-3.5 w-3.5" />
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                {/* AR side */}
                                {showAr && (
                                  <div className="space-y-1.5 text-right" dir="rtl">
                                    <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                      {field.labelAr || field.label}
                                      {field.required && <span className="text-destructive ml-0.5">*</span>}
                                    </Label>
                                    {field.type === "textarea" ? (
                                      <Textarea
                                        dir="rtl"
                                        lang="ar"
                                        value={formDataAr[field.key] ?? ""}
                                        onChange={(e) => setFormDataAr((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                        placeholder="أدخل النص هنا"
                                        rows={3}
                                        className="rounded-lg border-border/50 bg-background text-sm font-arabic text-right"
                                      />
                                    ) : field.type === "select" && field.options ? (
                                      <Input
                                        dir="rtl"
                                        lang="ar"
                                        value={formDataAr[field.key] ?? ""}
                                        onChange={(e) => setFormDataAr((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                        placeholder="القيمة بالعربية"
                                        className="rounded-lg border-border/50 bg-background text-sm font-arabic text-right"
                                      />
                                    ) : (
                                      <Input
                                        dir="rtl"
                                        lang="ar"
                                        value={formDataAr[field.key] ?? ""}
                                        onChange={(e) => setFormDataAr((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                        placeholder="أدخل النص هنا"
                                        className="rounded-lg border-border/50 bg-background text-sm font-arabic text-right"
                                      />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          );})}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminMetadataEditDetailPage;
