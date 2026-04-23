import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { useThemeById, useAddTheme, useUpdateTheme } from "@/hooks/useThemes";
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
import { toast } from "@/hooks/use-toast";
import { Upload, X, ArrowRight, ImageIcon, Layers } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface FormState {
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  status: "Active" | "Inactive";
  image_url: string;
  feature_class_count: number;
  feature_dataset_count: number;
}

const emptyForm: FormState = {
  name: "", name_ar: "", description: "", description_ar: "",
  status: "Active", image_url: "",
  feature_class_count: 0, feature_dataset_count: 0,
};

const AdminCatalogueEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: existing, isLoading } = useThemeById(isNew ? undefined : id);
  const addMutation = useAddTheme();
  const updateMutation = useUpdateTheme();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [isDirty, setIsDirty] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (existing && !initialized) {
      setForm({
        name: existing.name,
        name_ar: existing.name_ar ?? "",
        description: existing.description ?? "",
        description_ar: existing.description_ar ?? "",
        status: existing.status as "Active" | "Inactive",
        image_url: existing.image_url ?? "",
        feature_class_count: existing.feature_class_count ?? 0,
        feature_dataset_count: existing.feature_dataset_count ?? 0,
      });
      setInitialized(true);
    }
  }, [existing, initialized]);

  useEffect(() => {
    if (!isNew && !isLoading && !existing) {
      navigate("/admin/catalogue", { replace: true });
    }
  }, [isNew, isLoading, existing, navigate]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Image must be under 5MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;
      const filePath = `themes/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("catalogue-images")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("catalogue-images")
        .getPublicUrl(filePath);

      updateField("image_url", publicUrl);
      toast({ title: "Image uploaded", description: "Image has been uploaded successfully." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    updateField("image_url", "");
  };

  const handleSave = () => {
    if (!isFormValid) {
      toast({ title: "Validation Error", description: "Please fill in both English and Arabic name and description.", variant: "destructive" });
      return;
    }

    const payload = {
      name: form.name,
      name_ar: form.name_ar,
      description: form.description,
      description_ar: form.description_ar,
      status: form.status,
      image_url: form.image_url,
      feature_class_count: form.feature_class_count,
      feature_dataset_count: form.feature_dataset_count,
    };

    if (isNew) {
      addMutation.mutate(payload, { onSuccess: () => navigate("/admin/catalogue") });
    } else {
      updateMutation.mutate({ id: id!, ...payload }, { onSuccess: () => navigate("/admin/catalogue") });
    }
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm("You have unsaved changes. Are you sure you want to leave?")) return;
    navigate("/admin/catalogue");
  };

  const isSaving = addMutation.isPending || updateMutation.isPending;
  const isFormValid =
    form.name.trim().length > 0 &&
    form.name_ar.trim().length > 0 &&
    form.description.trim().length > 0 &&
    form.description_ar.trim().length > 0;

  if (!isNew && isLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Edit Catalogue" />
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

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title={isNew ? "Add Catalogue" : "Edit Catalogue"} />
          <main className="flex-1 p-6">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/catalogue">Configure Catalogue</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{isNew ? "Add Catalogue" : "Edit Catalogue"}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <h1 className="mb-6 text-2xl font-bold text-foreground">
              {isNew ? "Add Catalogue" : "Edit Catalogue"}
            </h1>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              <div className="space-y-6">
                <Card className="admin-card border-0">
                  <CardContent className="space-y-5 pt-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Catalogue Name *</Label>
                        <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. Utilities" />
                      </div>
                      <div className="space-y-2 text-right" dir="rtl">
                        <Label>اسم الكتالوج *</Label>
                        <Input
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right"
                          value={form.name_ar}
                          onChange={(e) => updateField("name_ar", e.target.value)}
                          placeholder="مثال: المرافق"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Description *</Label>
                        <Textarea rows={4} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Short description shown on the landing page card" />
                      </div>
                      <div className="space-y-2 text-right" dir="rtl">
                        <Label>الوصف *</Label>
                        <Textarea
                          rows={4}
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right"
                          value={form.description_ar}
                          onChange={(e) => updateField("description_ar", e.target.value)}
                          placeholder="وصف قصير يظهر على بطاقة الصفحة الرئيسية"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select value={form.status} onValueChange={(v) => updateField("status", v as "Active" | "Inactive")}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Image Upload Section */}
                    <div className="space-y-3">
                      <Label>Card Image</Label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />

                      {form.image_url ? (
                        <div className="relative group rounded-xl overflow-hidden border border-border">
                          <img
                            src={form.image_url}
                            alt="Card preview"
                            className="w-full h-48 object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              className="rounded-lg"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading}
                            >
                              <Upload className="h-4 w-4 mr-1" /> Replace
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="rounded-lg"
                              onClick={handleRemoveImage}
                            >
                              <X className="h-4 w-4 mr-1" /> Remove
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 p-8 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
                        >
                          {uploading ? (
                            <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                          ) : (
                            <Upload className="h-10 w-10 text-muted-foreground/50" />
                          )}
                          <span className="text-sm font-medium">
                            {uploading ? "Uploading…" : "Click to upload an image"}
                          </span>
                          <span className="text-xs">PNG, JPG, WebP — max 5MB</span>
                        </button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Live Preview - EN + AR */}
              <div className="lg:sticky lg:top-6 space-y-4">
                <p className="mb-1 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</p>
                {(["en", "ar"] as const).map((lng) => {
                  const isAr = lng === "ar";
                  const name = isAr ? (form.name_ar || form.name) : form.name;
                  const desc = isAr ? (form.description_ar || form.description) : form.description;
                  return (
                    <Card key={lng} className="overflow-hidden border-border shadow-md relative">
                      <div className="absolute top-2 right-2 z-20">
                        <Badge variant="outline" className="bg-background/90 text-[10px] font-bold tracking-widest backdrop-blur">
                          {isAr ? "AR" : "EN"}
                        </Badge>
                      </div>
                      {form.image_url ? (
                        <div className="relative h-32 overflow-hidden">
                          <img src={form.image_url} alt={name} className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        </div>
                      ) : (
                        <div className="flex h-32 items-center justify-center bg-muted">
                          <ImageIcon className="h-10 w-10 text-muted-foreground/40" />
                        </div>
                      )}
                      <CardContent className="p-5" dir={isAr ? "rtl" : "ltr"}>
                        <h3 className={`text-base font-semibold text-foreground ${isAr ? "font-arabic text-right" : ""}`}>
                          {name || (isAr ? "اسم الكتالوج" : "Catalogue Name")}
                        </h3>
                        <p className={`mt-1 text-sm text-muted-foreground line-clamp-2 ${isAr ? "font-arabic text-right" : ""}`}>
                          {desc || (isAr ? "سيظهر الوصف هنا…" : "Description will appear here…")}
                        </p>
                        <div className={`mt-3 flex items-center gap-1 text-sm font-medium text-primary ${isAr ? "flex-row-reverse" : ""}`}>
                          {isAr ? "عرض التفاصيل" : "View Details"} <ArrowRight className={`h-3.5 w-3.5 ${isAr ? "rotate-180" : ""}`} />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="sticky bottom-0 z-10 -mx-6 mt-8 border-t border-border bg-background px-6 py-4">
              <div className="flex items-center justify-end gap-3">
                {!isFormValid && (
                  <span className="text-xs text-muted-foreground italic">
                    Please fill in both English and Arabic fields to save.
                  </span>
                )}
                <Button variant="outline" onClick={handleCancel} className="rounded-xl">Cancel</Button>
                <Button
                  className="rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  onClick={handleSave}
                  disabled={isSaving || !isFormValid}
                  title={!isFormValid ? "Please fill in both English and Arabic fields to save." : ""}
                >
                  {isSaving ? "Saving…" : isNew ? "Add Catalogue" : "Update Catalogue"}
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminCatalogueEditPage;
