import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { useFeatureClassById } from "@/hooks/useThemes";
import { useAllThemes } from "@/hooks/useThemes";
import { useAddFeatureClass, useUpdateFeatureClass } from "@/hooks/useFeatureClasses";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";
import { ArrowRight, MapPin } from "lucide-react";

const GEOMETRY_TYPES = ["Point", "Polygon", "Polyline", "MultiPoint", "MultiPolygon"];
const SERVICE_GEOMETRY_TYPES = ["WMS", "Feature Service", "Map Service", "Vector Tile Service"];
const SERVICE_TYPES = ["Service", "Feature Class", "Feature Dataset", "Table"];

interface FormState {
  feature_class_name: string;
  feature_class_name_ar: string;
  description: string;
  description_ar: string;
  theme_id: string;
  geometry_type: string;
  feature_dataset: string;
  feature_dataset_ar: string;
  service_type: string;
}

const emptyForm: FormState = {
  feature_class_name: "",
  feature_class_name_ar: "",
  description: "",
  description_ar: "",
  theme_id: "",
  geometry_type: "",
  feature_dataset: "",
  feature_dataset_ar: "",
  service_type: "Feature Class",
};

const AdminServiceEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";

  const { data: existing, isLoading } = useFeatureClassById(isNew ? undefined : id);
  const { data: themes = [] } = useAllThemes();
  const addMutation = useAddFeatureClass();
  const updateMutation = useUpdateFeatureClass();

  const activeThemes = themes.filter(t => t.status === "Active").sort((a, b) => a.name.localeCompare(b.name));
  const themeMap = Object.fromEntries(themes.map(t => [t.id, t]));

  const [form, setForm] = useState<FormState>({ ...emptyForm });
  const [isDirty, setIsDirty] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (existing && !initialized) {
      setForm({
        feature_class_name: existing.feature_class_name,
        feature_class_name_ar: existing.feature_class_name_ar ?? "",
        description: existing.description ?? "",
        description_ar: existing.description_ar ?? "",
        theme_id: existing.theme_id,
        geometry_type: existing.geometry_type ?? "",
        feature_dataset: existing.feature_dataset,
        feature_dataset_ar: existing.feature_dataset_ar ?? "",
        service_type: existing.service_type ?? "Feature Class",
      });
      setInitialized(true);
    }
  }, [existing, initialized]);

  useEffect(() => {
    if (!isNew && !isLoading && !existing) {
      navigate("/admin/datastore", { replace: true });
    }
  }, [isNew, isLoading, existing, navigate]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "service_type") next.geometry_type = "";
      return next;
    });
    setIsDirty(true);
  };

  const isFormValid =
    form.feature_class_name.trim() &&
    form.feature_class_name_ar.trim() &&
    form.description.trim() &&
    form.description_ar.trim() &&
    form.feature_dataset.trim() &&
    form.feature_dataset_ar.trim() &&
    form.theme_id;

  const handleSave = () => {
    if (!isFormValid) {
      toast({ title: "Validation Error", description: "Please fill in both English and Arabic fields to save.", variant: "destructive" });
      return;
    }

    const payload: any = {
      feature_class_name: form.feature_class_name.trim(),
      feature_class_name_ar: form.feature_class_name_ar.trim(),
      description: form.description.trim() || null,
      description_ar: form.description_ar.trim() || null,
      theme_id: form.theme_id,
      geometry_type: form.geometry_type || null,
      feature_dataset: form.feature_dataset.trim(),
      feature_dataset_ar: form.feature_dataset_ar.trim(),
      service_type: form.service_type,
    };

    if (isNew) {
      addMutation.mutate(payload, { onSuccess: () => navigate("/admin/datastore") });
    } else {
      updateMutation.mutate({ id: id!, ...payload }, { onSuccess: () => navigate("/admin/datastore") });
    }
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm("You have unsaved changes. Are you sure you want to leave?")) return;
    navigate("/admin/datastore");
  };

  const isSaving = addMutation.isPending || updateMutation.isPending;

  const geometryColor = form.geometry_type === "Point" ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
    : form.geometry_type === "Polygon" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
    : form.geometry_type === "Polyline" ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
    : "bg-muted text-muted-foreground";

  if (!isNew && isLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Edit Service" />
            <main className="flex-1 p-6">
              <div className="space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-[400px] w-full" />
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const selectedTheme = themeMap[form.theme_id];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title={isNew ? "Add Service" : "Edit Service"} />
          <main className="flex-1 p-6">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/datastore">Configure Service</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{isNew ? "Add Service" : "Edit Service"}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <h1 className="mb-6 text-2xl font-bold text-foreground">
              {isNew ? "Add Service" : "Edit Service"}
            </h1>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              {/* LEFT — Form */}
              <div className="space-y-6">
                <Card className="admin-card border-0">
                  <CardContent className="space-y-5 pt-6">
                    {/* Service Name EN/AR */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Service Name <span className="text-destructive">*</span></Label>
                        <Input value={form.feature_class_name} onChange={(e) => updateField("feature_class_name", e.target.value)} placeholder="e.g. Water Mains" />
                      </div>
                      <div className="space-y-2 text-right" dir="rtl">
                        <Label>اسم الخدمة <span className="text-destructive">*</span></Label>
                        <Input
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right"
                          value={form.feature_class_name_ar}
                          onChange={(e) => updateField("feature_class_name_ar", e.target.value)}
                          placeholder="مثال: شبكات المياه"
                        />
                      </div>
                    </div>

                    {/* Description EN/AR */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Description <span className="text-destructive">*</span></Label>
                        <Textarea rows={4} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Short description for the service" />
                      </div>
                      <div className="space-y-2 text-right" dir="rtl">
                        <Label>الوصف <span className="text-destructive">*</span></Label>
                        <Textarea
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right"
                          rows={4}
                          value={form.description_ar}
                          onChange={(e) => updateField("description_ar", e.target.value)}
                          placeholder="وصف موجز للخدمة"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select value={form.service_type} onValueChange={(v) => updateField("service_type", v)}>
                        <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                        <SelectContent>
                          {SERVICE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Select Catalogue <span className="text-destructive">*</span></Label>
                        <Select value={form.theme_id} onValueChange={(v) => updateField("theme_id", v)}>
                          <SelectTrigger><SelectValue placeholder="Choose a catalogue" /></SelectTrigger>
                          <SelectContent>
                            {activeThemes.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Geometry Type</Label>
                        <Select
                          value={["Feature Dataset", "Table"].includes(form.service_type) ? "" : form.geometry_type}
                          onValueChange={(v) => updateField("geometry_type", v)}
                          disabled={["Feature Dataset", "Table"].includes(form.service_type)}
                        >
                          <SelectTrigger><SelectValue placeholder={["Feature Dataset", "Table"].includes(form.service_type) ? "Not applicable" : "Select type"} /></SelectTrigger>
                          <SelectContent>
                            {(form.service_type === "Service" ? SERVICE_GEOMETRY_TYPES : GEOMETRY_TYPES).map(g => (
                              <SelectItem key={g} value={g}>{g}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Dataset Category EN/AR */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Dataset Category <span className="text-destructive">*</span></Label>
                        <Input value={form.feature_dataset} onChange={(e) => updateField("feature_dataset", e.target.value)} placeholder="e.g. Water Supply" />
                      </div>
                      <div className="space-y-2 text-right" dir="rtl">
                        <Label>فئة مجموعة البيانات <span className="text-destructive">*</span></Label>
                        <Input
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right"
                          value={form.feature_dataset_ar}
                          onChange={(e) => updateField("feature_dataset_ar", e.target.value)}
                          placeholder="مثال: إمدادات المياه"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* RIGHT — Live Preview (EN + AR) */}
              <div className="lg:sticky lg:top-6 space-y-4">
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</p>

                {/* EN card */}
                <Card className="overflow-hidden border-border shadow-md relative">
                  <Badge className="absolute top-3 right-3 z-10 rounded-md bg-primary/90 text-primary-foreground text-[10px]">EN</Badge>
                  <div className="relative h-24 overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10">
                    <div className="absolute inset-0 flex items-center justify-center"><MapPin className="h-10 w-10 text-primary/20" /></div>
                    <div className="absolute bottom-3 left-3 flex gap-1.5">
                      {form.geometry_type && <Badge variant="outline" className={`text-xs backdrop-blur-sm ${geometryColor}`}>{form.geometry_type}</Badge>}
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-sm font-semibold text-foreground">{form.feature_class_name || "Service Name"}</h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{form.description || "Description will appear here…"}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
                      <span>{form.feature_dataset || "Dataset"}</span>
                      <span>{selectedTheme?.name ?? "Catalogue"}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
                      View Details <ArrowRight className="h-3 w-3" />
                    </div>
                  </CardContent>
                </Card>

                {/* AR card */}
                <Card className="overflow-hidden border-border shadow-md relative" dir="rtl">
                  <Badge className="absolute top-3 left-3 z-10 rounded-md bg-secondary/90 text-secondary-foreground text-[10px] font-arabic">العربية</Badge>
                  <div className="relative h-24 overflow-hidden bg-gradient-to-br from-secondary/10 to-primary/10">
                    <div className="absolute inset-0 flex items-center justify-center"><MapPin className="h-10 w-10 text-primary/20" /></div>
                    <div className="absolute bottom-3 right-3 flex gap-1.5">
                      {form.geometry_type && <Badge variant="outline" className={`text-xs backdrop-blur-sm ${geometryColor}`}>{form.geometry_type}</Badge>}
                    </div>
                  </div>
                  <CardContent className="p-4 font-arabic text-right">
                    <h3 className="text-sm font-semibold text-foreground">{form.feature_class_name_ar || "اسم الخدمة"}</h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{form.description_ar || "سيظهر الوصف هنا…"}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
                      <span>{form.feature_dataset_ar || "فئة البيانات"}</span>
                      <span>{selectedTheme?.name_ar || selectedTheme?.name || "الكتالوج"}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-border bg-background px-6 py-4">
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={handleCancel} className="rounded-xl">Cancel</Button>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Button
                          className="rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                          onClick={handleSave}
                          disabled={isSaving || !isFormValid}
                        >
                          {isSaving ? "Saving…" : isNew ? "Save Service" : "Update Service"}
                        </Button>
                      </span>
                    </TooltipTrigger>
                    {!isFormValid && (
                      <TooltipContent>
                        <p>Please fill in both English and Arabic fields to save.</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminServiceEditPage;
