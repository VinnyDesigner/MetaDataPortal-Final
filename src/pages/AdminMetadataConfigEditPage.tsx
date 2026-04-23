import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useFeatureClassById, useAllThemes, type FeatureClassRow } from "@/hooks/useThemes";
import { toast } from "sonner";
import {
  ChevronDown, ChevronRight, MapPin, Plus, Pencil, Check, X, Trash2,
  Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings,
} from "lucide-react";

/* ── Section definitions (read-only field display) ── */
type FCField = {
  key: keyof FeatureClassRow;
  label: string;
  type?: "text" | "textarea" | "date";
};

type SectionDef = {
  title: string;
  icon: React.ElementType;
  fields: FCField[];
  editable?: boolean;        // false = hardcoded section
  customTitle?: string;       // admin-edited title override
};

const defaultSections: SectionDef[] = [
  {
    title: "Metadata Information", icon: Info, editable: true,
    fields: [
      { key: "metadata_language", label: "Metadata Language" },
      { key: "character_set", label: "Character Set" },
      { key: "hierarchy_level", label: "Hierarchy Level" },
      { key: "metadata_standard", label: "Metadata Standard" },
      { key: "metadata_standard_version", label: "Metadata Standard Version" },
    ],
  },
  {
    title: "Resource Identification", icon: FileText, editable: true,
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
    title: "Contact Information", icon: User, editable: true,
    fields: [
      { key: "contact_organization", label: "Organization" },
      { key: "contact_role", label: "Role" },
      { key: "contact_email", label: "Email" },
      { key: "contact_phone", label: "Phone" },
      { key: "contact_address", label: "Address", type: "textarea" },
    ],
  },
  {
    title: "Geographic Extent", icon: Globe, editable: true,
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
    title: "Reference System", icon: Hash, editable: true,
    fields: [
      { key: "crs_authority", label: "CRS Authority" },
      { key: "crs_code", label: "CRS Code" },
      { key: "crs_description", label: "CRS Description" },
    ],
  },
  {
    title: "Spatial Representation", icon: Layers, editable: true,
    fields: [
      { key: "representation_type", label: "Representation Type" },
      { key: "geometry_type", label: "Geometry Object Type" },
      { key: "topology_level", label: "Topology Level" },
    ],
  },
  {
    title: "Distribution Information", icon: Database, editable: true,
    fields: [
      { key: "distribution_format", label: "Distribution Format" },
      { key: "format_version", label: "Format Version" },
      { key: "transfer_protocol", label: "Transfer Protocol" },
      { key: "distributor", label: "Distributor" },
    ],
  },
  {
    title: "Constraints & Security", icon: Shield, editable: true,
    fields: [
      { key: "access_constraints", label: "Access Constraints" },
      { key: "use_constraints", label: "Use Constraints" },
      { key: "classification", label: "Classification" },
      { key: "other_constraints", label: "Other Constraints", type: "textarea" },
    ],
  },
  {
    title: "Data Quality", icon: BarChart3, editable: true,
    fields: [
      { key: "completeness", label: "Completeness" },
      { key: "positional_accuracy", label: "Positional Accuracy" },
      { key: "lineage_statement", label: "Lineage Statement", type: "textarea" },
    ],
  },
  {
    title: "Maintenance Information", icon: Settings, editable: true,
    fields: [
      { key: "update_frequency", label: "Update Frequency" },
      { key: "processing_environment", label: "Processing Environment" },
    ],
  },
];

/* ── Icon map for custom sections ── */
const iconMap: Record<string, React.ElementType> = {
  Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings,
};

import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const AdminMetadataConfigEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: fc, isLoading: fcLoading } = useFeatureClassById(id);
  const { data: themes = [] } = useAllThemes();

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [sections, setSections] = useState<SectionDef[]>(defaultSections);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [editingSection, setEditingSection] = useState<number | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");
  const [addingSectionName, setAddingSectionName] = useState("");
  const [editingLabelKey, setEditingLabelKey] = useState<string | null>(null);
  const [editingLabels, setEditingLabels] = useState<Record<string, string>>({});
  const [showAddSection, setShowAddSection] = useState(false);
  const [showAddField, setShowAddField] = useState<number | null>(null);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState<"text" | "textarea" | "number">("text");

  // Initialize form data from feature class
  useEffect(() => {
    if (fc) {
      const init: Record<string, string> = {};
      for (const section of defaultSections) {
        for (const field of section.fields) {
          init[field.key] = (fc[field.key] as string) ?? "";
        }
      }
      setFormData(init);
      const exp: Record<string, boolean> = {};
      defaultSections.forEach((_, i) => { exp[String(i)] = true; });
      setExpandedSections(exp);
    }
  }, [fc]);

  const toggleSection = (idx: string) =>
    setExpandedSections((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const startEditSection = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSection(idx);
    setEditingSectionTitle(sections[idx].customTitle || sections[idx].title);
  };

  const saveEditSection = (idx: number) => {
    setSections((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], customTitle: editingSectionTitle };
      return updated;
    });
    setEditingSection(null);
    toast.success("Section title updated");
  };

  const cancelEditSection = () => setEditingSection(null);

  const deleteSection = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSections((prev) => prev.filter((_, i) => i !== idx));
    toast.success("Section removed");
  };

  const addNewSection = () => {
    if (!addingSectionName.trim()) return;
    const newSection: SectionDef = {
      title: addingSectionName.trim(),
      customTitle: addingSectionName.trim(),
      icon: FileText,
      editable: true,
      fields: [],
    };
    setSections((prev) => [...prev, newSection]);
    setAddingSectionName("");
    setShowAddSection(false);
    setExpandedSections((prev) => ({ ...prev, [String(sections.length)]: true }));
    toast.success("Section added");
  };

  const addNewField = (sectionIdx: number) => {
    if (!newFieldName.trim()) return;
    const fieldKey = newFieldName.trim().toLowerCase().replace(/\s+/g, "_") as keyof FeatureClassRow;
    setSections((prev) => {
      const updated = [...prev];
      updated[sectionIdx] = {
        ...updated[sectionIdx],
        fields: [
          ...updated[sectionIdx].fields,
          { key: fieldKey, label: newFieldName.trim(), type: newFieldType === "number" ? "text" : newFieldType },
        ],
      };
      return updated;
    });
    setFormData((prev) => ({ ...prev, [fieldKey]: "" }));
    setNewFieldName("");
    setNewFieldType("text");
    setShowAddField(null);
    toast.success("Field added");
  };

  const deleteField = (sectionIdx: number, fieldKey: string) => {
    setSections((prev) => {
      const updated = [...prev];
      updated[sectionIdx] = {
        ...updated[sectionIdx],
        fields: updated[sectionIdx].fields.filter((f) => f.key !== fieldKey),
      };
      return updated;
    });
    toast.success("Field removed");
  };

  const themeName = themes.find((t) => t.id === fc?.theme_id)?.name ?? "";

  if (fcLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Metadata Configuration" />
            <main className="flex-1 p-6">
              <Skeleton className="h-8 w-64 mb-4" />
              <Skeleton className="h-[400px] w-full" />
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
            <AdminHeader title="Metadata Configuration" />
            <main className="flex-1 p-6 text-center py-20">
              <p className="text-muted-foreground mb-4">Feature class not found</p>
              <Button variant="outline" onClick={() => navigate("/admin/metadata-config")} className="rounded-xl">Back</Button>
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
          <AdminHeader title="Metadata Configuration" />
          <main className="flex-1 p-6 pb-24">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/metadata-config">Metadata Configuration</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{fc.feature_class_name}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Feature Class Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{fc.feature_class_name}</h1>
                <p className="text-sm text-muted-foreground">
                  {themeName && <>Theme: <strong>{themeName}</strong> · </>}
                  Dataset: <strong>{fc.feature_dataset}</strong>
                  {fc.geometry_type && <> · <Badge variant="outline" className="text-xs ml-1">{fc.geometry_type}</Badge></>}
                </p>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {sections.map((section, idx) => {
                const sKey = String(idx);
                const expanded = expandedSections[sKey] !== false;
                const Icon = section.icon;
                const displayTitle = section.customTitle || section.title;
                const isEditing = editingSection === idx;

                return (
                  <Collapsible key={sKey} open={expanded} onOpenChange={() => toggleSection(sKey)}>
                    <Card className="admin-card border-0 overflow-hidden">
                      <div className="flex w-full items-center gap-3 px-5 py-4">
                        <CollapsibleTrigger className="flex flex-1 items-center gap-3 text-left transition-colors hover:opacity-80">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                            <Icon className="h-4 w-4 text-primary" />
                          </div>
                          {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                          {isEditing ? (
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <Input
                                value={editingSectionTitle}
                                onChange={(e) => setEditingSectionTitle(e.target.value)}
                                className="h-8 text-sm rounded-lg w-64"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveEditSection(idx);
                                  if (e.key === "Escape") cancelEditSection();
                                }}
                              />
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => saveEditSection(idx)}>
                                <Check className="h-3.5 w-3.5 text-green-600" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={cancelEditSection}>
                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                              </Button>
                            </div>
                          ) : (
                            <h2 className="text-base font-semibold text-foreground">{displayTitle}</h2>
                          )}
                        </CollapsibleTrigger>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="rounded-lg text-xs">{section.fields.length} fields</Badge>
                          {!isEditing && (
                            <>
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={(e) => startEditSection(idx, e)} title="Edit section title">
                                <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={(e) => deleteSection(idx, e)} title="Remove section">
                                <Trash2 className="h-3.5 w-3.5 text-destructive" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                      <CollapsibleContent>
                        <CardContent className="pt-0 pb-5 px-5">
                          {section.fields.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {section.fields.map((field) => {
                                const val = formData[field.key] ?? "";
                                const isTextarea = field.type === "textarea";
                                const fieldLabel = editingLabels[`${idx}-${field.key}`] ?? field.label;

                                 return (
                                  <div key={field.key} className={`space-y-1.5 ${isTextarea ? "col-span-full" : ""}`}>
                                    <div className="flex items-center justify-between">
                                      {editingLabelKey === `${idx}-${field.key}` ? (
                                        <div className="flex items-center gap-1">
                                          <Input
                                            value={fieldLabel}
                                            onChange={(e) => setEditingLabels(prev => ({ ...prev, [`${idx}-${field.key}`]: e.target.value }))}
                                            className="h-6 text-[11px] font-semibold uppercase tracking-wider rounded-md px-1.5"
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === "Enter" || e.key === "Escape") {
                                                setEditingLabelKey(null);
                                                if (e.key === "Enter") {
                                                  setSections(prev => {
                                                    const updated = [...prev];
                                                    updated[idx] = {
                                                      ...updated[idx],
                                                      fields: updated[idx].fields.map(f =>
                                                        f.key === field.key ? { ...f, label: fieldLabel } : f
                                                      ),
                                                    };
                                                    return updated;
                                                  });
                                                  toast.success("Field label updated");
                                                }
                                              }
                                            }}
                                            onBlur={() => {
                                              setSections(prev => {
                                                const updated = [...prev];
                                                updated[idx] = {
                                                  ...updated[idx],
                                                  fields: updated[idx].fields.map(f =>
                                                    f.key === field.key ? { ...f, label: fieldLabel } : f
                                                  ),
                                                };
                                                return updated;
                                              });
                                              setEditingLabelKey(null);
                                            }}
                                          />
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => {
                                            setEditingLabelKey(`${idx}-${field.key}`);
                                            setEditingLabels(prev => ({ ...prev, [`${idx}-${field.key}`]: field.label }));
                                          }}
                                          className="group/label flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
                                          title="Click to edit label"
                                        >
                                          {field.label}
                                          <Pencil className="h-2.5 w-2.5 opacity-0 group-hover/label:opacity-100 transition-opacity" />
                                        </button>
                                      )}
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-5 w-5 text-muted-foreground hover:text-destructive"
                                        onClick={() => deleteField(idx, field.key)}
                                        title="Remove field"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    <div className="rounded-xl border border-border/50 bg-muted/30 px-3 py-2 text-sm text-foreground/70 min-h-[38px] flex items-center">
                                      {val || <span className="text-muted-foreground/50 italic">—</span>}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic py-4 text-center">No fields in this section</p>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-4 rounded-xl gap-2 border-dashed"
                            onClick={() => { setShowAddField(idx); setNewFieldName(""); setNewFieldType("text"); }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Add New Field
                          </Button>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                );
              })}
            </div>

            {/* Add New Section */}
            <div className="mt-6">
              {showAddSection ? (
                <Card className="admin-card border-0 p-5">
                  <div className="flex items-center gap-3">
                    <Input
                      value={addingSectionName}
                      onChange={(e) => setAddingSectionName(e.target.value)}
                      placeholder="Enter section title..."
                      className="rounded-xl text-sm"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addNewSection();
                        if (e.key === "Escape") setShowAddSection(false);
                      }}
                    />
                    <Button onClick={addNewSection} className="rounded-xl gap-2" size="sm">
                      <Check className="h-4 w-4" /> Add
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddSection(false)} className="rounded-xl" size="sm">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ) : (
                <Button variant="outline" onClick={() => setShowAddSection(true)} className="rounded-xl gap-2 w-full border-dashed">
                  <Plus className="h-4 w-4" /> Add New Section
                </Button>
              )}
            </div>

            {/* Back Button */}
            <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-border bg-background px-6 py-4">
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => navigate("/admin/metadata-config")} className="rounded-xl gap-2">
                  <X className="h-4 w-4" /> Back
                </Button>
              </div>
            </div>

            {/* Add Field Dialog */}
            <Dialog open={showAddField !== null} onOpenChange={(open) => { if (!open) setShowAddField(null); }}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Field</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Field Name</Label>
                    <Input
                      value={newFieldName}
                      onChange={(e) => setNewFieldName(e.target.value)}
                      placeholder="Enter field name..."
                      className="rounded-xl"
                      autoFocus
                      onKeyDown={(e) => { if (e.key === "Enter" && showAddField !== null) addNewField(showAddField); }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Field Type</Label>
                    <Select value={newFieldType} onValueChange={(v) => setNewFieldType(v as "text" | "textarea" | "number")}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="textarea">Textarea</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddField(null)} className="rounded-xl">Cancel</Button>
                  <Button onClick={() => showAddField !== null && addNewField(showAddField)} className="rounded-xl gap-2" disabled={!newFieldName.trim()}>
                    <Plus className="h-4 w-4" /> Add Field
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminMetadataConfigEditPage;
