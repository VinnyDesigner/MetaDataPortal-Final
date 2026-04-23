import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type FeatureClassRow } from "@/hooks/useThemes";
import { toast } from "sonner";
import {
  Save, X, FileText, Info, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings,
} from "lucide-react";

type FCField = {
  key: keyof FeatureClassRow;
  label: string;
  type?: "text" | "textarea" | "date";
};

type SectionDef = {
  key: string;
  title: string;
  icon: React.ElementType;
  fields: FCField[];
};

const allSections: SectionDef[] = [
  {
    key: "metadata-information", title: "Metadata Information", icon: Info,
    fields: [
      { key: "metadata_language", label: "Metadata Language" },
      { key: "character_set", label: "Character Set" },
      { key: "hierarchy_level", label: "Hierarchy Level" },
      { key: "metadata_standard", label: "Metadata Standard" },
      { key: "metadata_standard_version", label: "Metadata Standard Version" },
    ],
  },
  {
    key: "resource-identification", title: "Resource Identification", icon: FileText,
    fields: [
      { key: "feature_class_name", label: "Resource Title" },
      { key: "feature_dataset", label: "Feature Dataset" },
      { key: "resource_status", label: "Status" },
      { key: "creation_date", label: "Creation Date", type: "date" },
      { key: "publication_date", label: "Publication Date", type: "date" },
      { key: "maintenance_frequency", label: "Maintenance Frequency" },
      { key: "abstract", label: "Abstract", type: "textarea" },
      { key: "purpose", label: "Purpose", type: "textarea" },
      { key: "topic_categories", label: "Topic Categories" },
    ],
  },
  {
    key: "contact-information", title: "Contact Information", icon: User,
    fields: [
      { key: "contact_organization", label: "Organization" },
      { key: "contact_role", label: "Role" },
      { key: "contact_email", label: "Email" },
      { key: "contact_phone", label: "Phone" },
      { key: "contact_address", label: "Address", type: "textarea" },
    ],
  },
  {
    key: "geographic-extent", title: "Geographic Extent", icon: Globe,
    fields: [
      { key: "extent_description", label: "Extent Description" },
      { key: "west_bound", label: "West Bound Longitude" },
      { key: "east_bound", label: "East Bound Longitude" },
      { key: "south_bound", label: "South Bound Latitude" },
      { key: "north_bound", label: "North Bound Latitude" },
      { key: "temporal_start", label: "Temporal Start", type: "date" },
    ],
  },
  {
    key: "reference-system", title: "Reference System", icon: Hash,
    fields: [
      { key: "crs_authority", label: "CRS Authority" },
      { key: "crs_code", label: "CRS Code" },
      { key: "crs_description", label: "CRS Description" },
    ],
  },
  {
    key: "spatial-representation", title: "Spatial Representation", icon: Layers,
    fields: [
      { key: "representation_type", label: "Representation Type" },
      { key: "topology_level", label: "Topology Level" },
    ],
  },
  {
    key: "distribution-information", title: "Distribution Information", icon: Database,
    fields: [
      { key: "distribution_format", label: "Distribution Format" },
      { key: "format_version", label: "Format Version" },
      { key: "transfer_protocol", label: "Transfer Protocol" },
      { key: "distributor", label: "Distributor" },
    ],
  },
  {
    key: "constraints-security", title: "Constraints & Security", icon: Shield,
    fields: [
      { key: "access_constraints", label: "Access Constraints" },
      { key: "use_constraints", label: "Use Constraints" },
      { key: "classification", label: "Classification" },
      { key: "other_constraints", label: "Other Constraints", type: "textarea" },
    ],
  },
  {
    key: "data-quality", title: "Data Quality", icon: BarChart3,
    fields: [
      { key: "completeness", label: "Completeness" },
      { key: "positional_accuracy", label: "Positional Accuracy" },
      { key: "lineage_statement", label: "Lineage Statement", type: "textarea" },
    ],
  },
  {
    key: "maintenance-information", title: "Maintenance Information", icon: Settings,
    fields: [
      { key: "update_frequency", label: "Update Frequency" },
      { key: "processing_environment", label: "Processing Environment" },
    ],
  },
];

const useAllFeatureClasses = () =>
  useQuery({
    queryKey: ["feature_classes", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feature_classes")
        .select("*")
        .order("feature_class_name");
      if (error) throw error;
      return data as FeatureClassRow[];
    },
  });

const AdminMetadataSectionEditPage = () => {
  const { sectionKey } = useParams<{ sectionKey: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: allFc = [], isLoading } = useAllFeatureClasses();

  const section = allSections.find((s) => s.key === sectionKey);

  const [selectedFcId, setSelectedFcId] = useState<string>("all");
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const selectedFc = allFc.find((fc) => fc.id === selectedFcId);

  useEffect(() => {
    if (selectedFc && section) {
      const init: Record<string, string> = {};
      for (const field of section.fields) {
        init[field.key] = (selectedFc[field.key] as string) ?? "";
      }
      setFormData(init);
    } else {
      setFormData({});
    }
  }, [selectedFc, section]);

  const handleChange = (key: string, value: string) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!selectedFcId || selectedFcId === "all" || !section) return;
    setSaving(true);

    const payload: Record<string, string | null> = {};
    for (const field of section.fields) {
      payload[field.key] = formData[field.key] || null;
    }

    const { error } = await supabase
      .from("feature_classes")
      .update(payload as any)
      .eq("id", selectedFcId);

    setSaving(false);
    if (error) {
      toast.error(error.message || "Failed to update metadata");
    } else {
      toast.success("Metadata updated successfully");
      queryClient.invalidateQueries({ queryKey: ["feature_classes"] });
    }
  };

  if (!section) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Edit Metadata" />
            <main className="flex-1 p-6 text-center py-20">
              <p className="text-muted-foreground mb-4">Section not found</p>
              <Button variant="outline" onClick={() => navigate("/admin/metadata")} className="rounded-xl">Back</Button>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const Icon = section.icon;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Edit Metadata" />
          <main className="flex-1 p-6 lg:p-8 pb-24">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/metadata">Metadata</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{section.title}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Section Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{section.title}</h1>
                <p className="text-sm text-muted-foreground">
                  Edit {section.fields.length} fields in this section
                </p>
              </div>
            </div>

            {/* Feature Class Selector */}
            <div className="mb-6">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                Select Feature Class
              </Label>
              <Select value={selectedFcId} onValueChange={setSelectedFcId}>
                <SelectTrigger className="w-[320px] rounded-xl text-sm">
                  <SelectValue placeholder="Select Feature Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Select a Feature Class…</SelectItem>
                  {allFc.map((fc) => (
                    <SelectItem key={fc.id} value={fc.id}>{fc.feature_class_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedFcId === "all" ? (
              <div className="text-center py-20">
                <Icon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">Select a feature class to edit its metadata</p>
              </div>
            ) : (
              <>
                <Card className="admin-card border-0">
                  <CardContent className="p-5">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {section.fields.map((field) => {
                        const val = formData[field.key] ?? "";
                        const isTextarea = field.type === "textarea";

                        return (
                          <div key={field.key} className={`space-y-1.5 ${isTextarea ? "col-span-full" : ""}`}>
                            <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {field.label}
                            </Label>
                            {isTextarea ? (
                              <Textarea
                                value={val}
                                onChange={(e) => handleChange(field.key, e.target.value)}
                                placeholder={`Enter ${field.label.toLowerCase()}…`}
                                rows={3}
                                className="text-sm rounded-xl"
                              />
                            ) : field.type === "date" ? (
                              <Input
                                type="date"
                                value={val}
                                onChange={(e) => handleChange(field.key, e.target.value)}
                                className="text-sm rounded-xl"
                              />
                            ) : (
                              <Input
                                value={val}
                                onChange={(e) => handleChange(field.key, e.target.value)}
                                placeholder={`Enter ${field.label.toLowerCase()}…`}
                                className="text-sm rounded-xl"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-border bg-background px-6 py-4">
                  <div className="flex items-center justify-end gap-3">
                    <Button variant="outline" onClick={() => navigate("/admin/metadata")} className="rounded-xl gap-2">
                      <X className="h-4 w-4" /> Cancel
                    </Button>
                    <Button
                      className="rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground gap-2"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      <Save className="h-4 w-4" />
                      {saving ? "Saving…" : "Update Metadata"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminMetadataSectionEditPage;
