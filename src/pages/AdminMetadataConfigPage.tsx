import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
import { useAllThemes, type FeatureClassRow } from "@/hooks/useThemes";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ChevronDown, ChevronRight, Plus, Pencil, Check, X, Trash2, Settings2, Search, Save,
  Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings,
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";

/* ── Section definitions ── */
type FCField = {
  key: keyof FeatureClassRow;
  label: string;
  labelAr?: string;
  type?: "text" | "textarea" | "date";
};

type SectionDef = {
  title: string;
  titleAr?: string;
  icon: React.ElementType;
  fields: FCField[];
  editable?: boolean;
  customTitle?: string;
  customTitleAr?: string;
};

const defaultSections: SectionDef[] = [
  {
    title: "Metadata Information", titleAr: "معلومات البيانات الوصفية", icon: Info, editable: true,
    fields: [
      { key: "metadata_language", label: "Metadata Language", labelAr: "لغة البيانات الوصفية" },
      { key: "character_set", label: "Character Set", labelAr: "مجموعة الأحرف" },
      { key: "hierarchy_level", label: "Hierarchy Level", labelAr: "مستوى التسلسل" },
      { key: "metadata_standard", label: "Metadata Standard", labelAr: "معيار البيانات الوصفية" },
      { key: "metadata_standard_version", label: "Metadata Standard Version", labelAr: "إصدار المعيار" },
      { key: "tags" as keyof FeatureClassRow, label: "Tags", labelAr: "الوسوم" },
    ],
  },
  {
    title: "Resource Identification", titleAr: "تعريف المورد", icon: FileText, editable: true,
    fields: [
      { key: "feature_class_name", label: "Resource Title", labelAr: "عنوان المورد" },
      { key: "feature_dataset", label: "Feature Dataset", labelAr: "مجموعة بيانات المعالم" },
      { key: "resource_status", label: "Status", labelAr: "الحالة" },
      { key: "creation_date", label: "Creation Date", labelAr: "تاريخ الإنشاء", type: "date" },
      { key: "publication_date", label: "Publication Date", labelAr: "تاريخ النشر", type: "date" },
      { key: "maintenance_frequency", label: "Maintenance Frequency", labelAr: "تكرار الصيانة" },
      { key: "abstract", label: "Abstract", labelAr: "ملخص", type: "textarea" },
      { key: "purpose", label: "Purpose", labelAr: "الغرض", type: "textarea" },
      { key: "topic_categories", label: "Topic Categories", labelAr: "فئات الموضوع" },
    ],
  },
  {
    title: "Contact Information", titleAr: "معلومات الاتصال", icon: User, editable: true,
    fields: [
      { key: "contact_organization", label: "Organization", labelAr: "المنظمة" },
      { key: "contact_role", label: "Role", labelAr: "الدور" },
      { key: "contact_email", label: "Email", labelAr: "البريد الإلكتروني" },
      { key: "contact_phone", label: "Phone", labelAr: "الهاتف" },
      { key: "contact_address", label: "Address", labelAr: "العنوان", type: "textarea" },
    ],
  },
  {
    title: "Geographic Extent", titleAr: "النطاق الجغرافي", icon: Globe, editable: true,
    fields: [
      { key: "extent_description", label: "Extent Description", labelAr: "وصف النطاق" },
      { key: "west_bound", label: "West Bound Longitude", labelAr: "خط الطول الغربي" },
      { key: "east_bound", label: "East Bound Longitude", labelAr: "خط الطول الشرقي" },
      { key: "south_bound", label: "South Bound Latitude", labelAr: "خط العرض الجنوبي" },
      { key: "north_bound", label: "North Bound Latitude", labelAr: "خط العرض الشمالي" },
      { key: "temporal_start", label: "Temporal Start", labelAr: "بداية الفترة الزمنية", type: "date" },
    ],
  },
  {
    title: "Reference System", titleAr: "نظام الإسناد", icon: Hash, editable: true,
    fields: [
      { key: "crs_authority", label: "CRS Authority", labelAr: "هيئة نظام الإحداثيات" },
      { key: "crs_code", label: "CRS Code", labelAr: "رمز نظام الإحداثيات" },
      { key: "crs_description", label: "CRS Description", labelAr: "وصف نظام الإحداثيات" },
    ],
  },
  {
    title: "Spatial Representation", titleAr: "التمثيل المكاني", icon: Layers, editable: true,
    fields: [
      { key: "representation_type", label: "Representation Type", labelAr: "نوع التمثيل" },
      { key: "topology_level", label: "Topology Level", labelAr: "مستوى الطوبولوجيا" },
    ],
  },
  {
    title: "Distribution Information", titleAr: "معلومات التوزيع", icon: Database, editable: true,
    fields: [
      { key: "distribution_format", label: "Distribution Format", labelAr: "صيغة التوزيع" },
      { key: "format_version", label: "Format Version", labelAr: "إصدار الصيغة" },
      { key: "transfer_protocol", label: "Transfer Protocol", labelAr: "بروتوكول النقل" },
      { key: "distributor", label: "Distributor", labelAr: "الموزع" },
    ],
  },
  {
    title: "Constraints & Security", titleAr: "القيود والأمان", icon: Shield, editable: true,
    fields: [
      { key: "access_constraints", label: "Access Constraints", labelAr: "قيود الوصول" },
      { key: "use_constraints", label: "Use Constraints", labelAr: "قيود الاستخدام" },
      { key: "classification", label: "Classification", labelAr: "التصنيف" },
      { key: "other_constraints", label: "Other Constraints", labelAr: "قيود أخرى", type: "textarea" },
    ],
  },
  {
    title: "Data Quality", titleAr: "جودة البيانات", icon: BarChart3, editable: true,
    fields: [
      { key: "completeness", label: "Completeness", labelAr: "الاكتمال" },
      { key: "positional_accuracy", label: "Positional Accuracy", labelAr: "الدقة المكانية" },
      { key: "lineage_statement", label: "Lineage Statement", labelAr: "بيان السلالة", type: "textarea" },
    ],
  },
  {
    title: "Maintenance Information", titleAr: "معلومات الصيانة", icon: Settings, editable: true,
    fields: [
      { key: "update_frequency", label: "Update Frequency", labelAr: "تكرار التحديث" },
      { key: "processing_environment", label: "Processing Environment", labelAr: "بيئة المعالجة" },
    ],
  },
];

const AdminMetadataConfigPage = () => {
  const navigate = useNavigate();

  const [sections, setSections] = useState<SectionDef[]>(defaultSections);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const exp: Record<string, boolean> = {};
    defaultSections.forEach((_, i) => { exp[String(i)] = true; });
    return exp;
  });
  const [editingSection, setEditingSection] = useState<number | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");
  const [editingSectionTitleAr, setEditingSectionTitleAr] = useState("");
  const [addingSectionName, setAddingSectionName] = useState("");
  const [addingSectionNameAr, setAddingSectionNameAr] = useState("");
  const [editingLabelKey, setEditingLabelKey] = useState<string | null>(null);
  const [editingLabels, setEditingLabels] = useState<Record<string, string>>({});
  const [editingLabelsAr, setEditingLabelsAr] = useState<Record<string, string>>({});
  const [showAddSection, setShowAddSection] = useState(false);
  const [showAddField, setShowAddField] = useState<number | null>(null);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldNameAr, setNewFieldNameAr] = useState("");
  const [newFieldType, setNewFieldType] = useState<"text" | "textarea" | "number">("text");

  const toggleSection = (idx: string) =>
    setExpandedSections((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const startEditSection = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSection(idx);
    setEditingSectionTitle(sections[idx].customTitle || sections[idx].title);
    setEditingSectionTitleAr(sections[idx].customTitleAr || sections[idx].titleAr || "");
  };

  const saveEditSection = (idx: number) => {
    setSections((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], customTitle: editingSectionTitle, customTitleAr: editingSectionTitleAr };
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
      titleAr: addingSectionNameAr.trim(),
      customTitle: addingSectionName.trim(),
      customTitleAr: addingSectionNameAr.trim(),
      icon: FileText,
      editable: true,
      fields: [],
    };
    setSections((prev) => [...prev, newSection]);
    setAddingSectionName("");
    setAddingSectionNameAr("");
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
          { key: fieldKey, label: newFieldName.trim(), labelAr: newFieldNameAr.trim() || undefined, type: newFieldType === "number" ? "text" : newFieldType },
        ],
      };
      return updated;
    });
    setNewFieldName("");
    setNewFieldNameAr("");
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

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Metadata Configuration" />
          <main className="flex-1 p-6 lg:p-8 pb-24 py-0">
            {/* Header */}
            <div className="mb-6 flex justify-end">
              <Button
                className="rounded-xl gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                onClick={() => toast.success("Configuration saved successfully")}
              >
                <Save className="h-4 w-4" /> Save
              </Button>
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {sections.map((section, idx) => {
                const sKey = String(idx);
                const expanded = expandedSections[sKey] !== false;
                const Icon = section.icon;
                const displayTitle = section.customTitle || section.title;
                const displayTitleAr = section.customTitleAr || section.titleAr || "";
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
                            <div className="flex items-center gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
                              <Input
                                value={editingSectionTitle}
                                onChange={(e) => setEditingSectionTitle(e.target.value)}
                                placeholder="Section title"
                                className="h-8 text-sm rounded-lg w-56"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveEditSection(idx);
                                  if (e.key === "Escape") cancelEditSection();
                                }}
                              />
                              <Input
                                value={editingSectionTitleAr}
                                onChange={(e) => setEditingSectionTitleAr(e.target.value)}
                                placeholder="عنوان القسم"
                                dir="rtl"
                                lang="ar"
                                className="h-8 text-sm rounded-lg w-56 font-arabic text-right"
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveEditSection(idx);
                                  if (e.key === "Escape") cancelEditSection();
                                }}
                              />
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => saveEditSection(idx)}>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={cancelEditSection}>
                                <X className="h-3.5 w-3.5 text-muted-foreground" />
                              </Button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-2 flex-wrap">
                              <h2 className="text-base font-semibold text-foreground">{displayTitle}</h2>
                              {displayTitleAr && (
                                <>
                                  <span className="text-muted-foreground/40">|</span>
                                  <span dir="rtl" lang="ar" className="font-arabic text-sm text-muted-foreground">
                                    {displayTitleAr}
                                  </span>
                                </>
                              )}
                            </span>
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
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                              {section.fields.map((field) => {
                                const fieldLabel = editingLabels[`${idx}-${field.key}`] ?? field.label;
                                const fieldLabelAr = editingLabelsAr[`${idx}-${field.key}`] ?? field.labelAr ?? "";
                                const isTextarea = field.type === "textarea";
                                const editKey = `${idx}-${field.key}`;
                                const isEditingThis = editingLabelKey === editKey;

                                const commitLabel = () => {
                                  setSections(prev => {
                                    const updated = [...prev];
                                    updated[idx] = {
                                      ...updated[idx],
                                      fields: updated[idx].fields.map(f =>
                                        f.key === field.key ? { ...f, label: fieldLabel, labelAr: fieldLabelAr } : f
                                      ),
                                    };
                                    return updated;
                                  });
                                  setEditingLabelKey(null);
                                  toast.success("Field label updated");
                                };

                                return (
                                  <div key={field.key} className={`relative group border border-border/40 bg-muted/10 rounded-xl p-4 transition-all hover:border-primary/20 ${isTextarea ? "col-span-full" : ""}`}>
                                    <div className="flex items-center justify-between mb-3">
                                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-2 py-0.5 rounded">Field Config</span>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-6 w-6 text-muted-foreground hover:text-destructive transition-colors"
                                        onClick={() => deleteField(idx, field.key)}
                                        title="Remove field"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                      {/* English Side */}
                                      <div className="space-y-1.5">
                                        <div className="flex items-center gap-2 min-h-[1.75rem]">
                                          {isEditingThis ? (
                                            <Input
                                              value={fieldLabel}
                                              onChange={(e) => setEditingLabels(prev => ({ ...prev, [editKey]: e.target.value }))}
                                              placeholder="Label"
                                              className="h-7 text-[11px] font-semibold uppercase tracking-wider rounded-md px-1.5"
                                              autoFocus
                                              onKeyDown={(e) => {
                                                if (e.key === "Enter") commitLabel();
                                                if (e.key === "Escape") setEditingLabelKey(null);
                                              }}
                                            />
                                          ) : (
                                            <button
                                              onClick={() => {
                                                setEditingLabelKey(editKey);
                                                setEditingLabels(prev => ({ ...prev, [editKey]: field.label }));
                                                setEditingLabelsAr(prev => ({ ...prev, [editKey]: field.labelAr ?? "" }));
                                              }}
                                              className="group/label flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors text-left"
                                              title="Click to edit label"
                                            >
                                              <span>{field.label}</span>
                                              <Pencil className="h-2.5 w-2.5 opacity-0 group-hover/label:opacity-100 transition-opacity" />
                                            </button>
                                          )}
                                        </div>
                                        <div className="rounded-xl border border-border/50 bg-background px-3 py-2 text-sm text-foreground/70 min-h-[38px] flex items-center shadow-sm">
                                          <span className="text-muted-foreground/50 italic text-xs">EN value</span>
                                        </div>
                                      </div>

                                      {/* Arabic Side */}
                                      <div className="space-y-1.5 text-right" dir="rtl">
                                        <div className="flex items-center justify-end gap-2 min-h-[1.75rem]">
                                          {isEditingThis ? (
                                            <div className="flex items-center gap-1">
                                              <Input
                                                value={fieldLabelAr}
                                                onChange={(e) => setEditingLabelsAr(prev => ({ ...prev, [editKey]: e.target.value }))}
                                                placeholder="التسمية"
                                                dir="rtl"
                                                lang="ar"
                                                className="h-7 text-[11px] font-arabic rounded-md px-1.5 text-right"
                                                onKeyDown={(e) => {
                                                  if (e.key === "Enter") commitLabel();
                                                  if (e.key === "Escape") setEditingLabelKey(null);
                                                }}
                                              />
                                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={commitLabel} title="Save label">
                                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                              </Button>
                                            </div>
                                          ) : (
                                            <button
                                              onClick={() => {
                                                setEditingLabelKey(editKey);
                                                setEditingLabels(prev => ({ ...prev, [editKey]: field.label }));
                                                setEditingLabelsAr(prev => ({ ...prev, [editKey]: field.labelAr ?? "" }));
                                              }}
                                              className="group/label flex items-center gap-1.5 text-[11px] font-arabic text-muted-foreground hover:text-primary transition-colors text-right"
                                              title="Click to edit label"
                                            >
                                              <span>{field.labelAr || "—"}</span>
                                              <Pencil className="h-2.5 w-2.5 opacity-0 group-hover/label:opacity-100 transition-opacity" />
                                            </button>
                                          )}
                                        </div>
                                        <div className="rounded-xl border border-border/50 bg-background px-3 py-2 text-sm text-foreground/70 min-h-[38px] flex items-center font-arabic shadow-sm text-right">
                                          <span className="text-muted-foreground/50 italic text-xs">قيمة عربية</span>
                                        </div>
                                      </div>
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
                            onClick={() => { setShowAddField(idx); setNewFieldName(""); setNewFieldNameAr(""); setNewFieldType("text"); }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Add New Field <span className="text-muted-foreground/60">|</span> <span dir="rtl" lang="ar" className="font-arabic">إضافة حقل جديد</span>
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
                  <div className="flex items-center gap-3 flex-wrap">
                    <Input
                      value={addingSectionName}
                      onChange={(e) => setAddingSectionName(e.target.value)}
                      placeholder="Section title"
                      className="rounded-xl text-sm flex-1 min-w-[180px]"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addNewSection();
                        if (e.key === "Escape") setShowAddSection(false);
                      }}
                    />
                    <Input
                      value={addingSectionNameAr}
                      onChange={(e) => setAddingSectionNameAr(e.target.value)}
                      placeholder="عنوان القسم"
                      dir="rtl"
                      lang="ar"
                      className="rounded-xl text-sm flex-1 min-w-[180px] font-arabic text-right"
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
                  <Plus className="h-4 w-4" /> Add New Section <span className="text-muted-foreground/60">|</span> <span dir="rtl" lang="ar" className="font-arabic">إضافة قسم جديد</span>
                </Button>
              )}
            </div>

            {/* Add Field Dialog */}
            <Dialog open={showAddField !== null} onOpenChange={(open) => { if (!open) setShowAddField(null); }}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Field</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="grid grid-cols-2 gap-3">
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
                    <div className="space-y-2 text-right" dir="rtl">
                      <Label className="text-sm font-medium">اسم الحقل</Label>
                      <Input
                        value={newFieldNameAr}
                        onChange={(e) => setNewFieldNameAr(e.target.value)}
                        placeholder="أدخل اسم الحقل"
                        dir="rtl"
                        lang="ar"
                        className="rounded-xl font-arabic text-right"
                        onKeyDown={(e) => { if (e.key === "Enter" && showAddField !== null) addNewField(showAddField); }}
                      />
                    </div>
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
                  {/* Preview */}
                  <div className="space-y-2 rounded-xl border border-dashed border-border bg-muted/20 p-4">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Preview</Label>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {newFieldName || "Field Name"}
                    </p>
                    {newFieldType === "textarea" ? (
                      <textarea
                        disabled
                        placeholder={`Enter ${newFieldName || "value"}...`}
                        rows={3}
                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/40 resize-none"
                      />
                    ) : newFieldType === "number" ? (
                      <input
                        type="number"
                        disabled
                        placeholder={`Enter ${newFieldName || "number"}...`}
                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/40"
                      />
                    ) : (
                      <input
                        type="text"
                        disabled
                        placeholder={`Enter ${newFieldName || "text"}...`}
                        className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground/40"
                      />
                    )}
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

export default AdminMetadataConfigPage;
