import { useEffect, useRef, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { useHeroSettings, useUpdateHeroSettings } from "@/hooks/useHeroSettings";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Upload, Loader2 } from "lucide-react";

const AdminHeroSectionPage = () => {
  const { data, isLoading } = useHeroSettings();
  const update = useUpdateHeroSettings();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    background_image_url: "",
    overlay_opacity: 0.4,
    main_title: "",
    subtitle_line1: "",
    subtitle_line2: "",
    description: "",
    main_title_ar: "",
    subtitle_line1_ar: "",
    subtitle_line2_ar: "",
    description_ar: "",
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        background_image_url: data.background_image_url ?? "",
        overlay_opacity: Number(data.overlay_opacity ?? 0.4),
        main_title: data.main_title ?? "",
        subtitle_line1: data.subtitle_line1 ?? "",
        subtitle_line2: data.subtitle_line2 ?? "",
        description: data.description ?? "",
        main_title_ar: data.main_title_ar ?? "",
        subtitle_line1_ar: data.subtitle_line1_ar ?? "",
        subtitle_line2_ar: data.subtitle_line2_ar ?? "",
        description_ar: data.description_ar ?? "",
      });
    }
  }, [data]);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `hero-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("hero-images").upload(path, file, {
        upsert: true,
        cacheControl: "3600",
      });
      if (error) throw error;
      const { data: pub } = supabase.storage.from("hero-images").getPublicUrl(path);
      setForm((f) => ({ ...f, background_image_url: pub.publicUrl }));
      toast({ title: "Image uploaded" });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    try {
      await update.mutateAsync({ id: data.id, ...form });
      toast({ title: "Hero section updated" });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-sidebar">
        <AdminSidebar />
        <div
          className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3"
          style={{
            background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)",
          }}
        >
          <AdminHeader title="Hero Section" variant="light" />
          <main className="flex-1 p-6 lg:p-8 overflow-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin" /></div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-[1400px]">
                {/* Form */}
                <Card className="p-6 space-y-5 bg-white/80 backdrop-blur">
                  <div>
                    <Label>Background Image</Label>
                    <div className="mt-2 flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                      >
                        {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
                        Upload Image
                      </Button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                      />
                      {form.background_image_url && (
                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {form.background_image_url.split("/").pop()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>Background Dark Overlay Opacity ({form.overlay_opacity.toFixed(2)})</Label>
                    <Slider
                      className="mt-3"
                      min={0}
                      max={1}
                      step={0.05}
                      value={[form.overlay_opacity]}
                      onValueChange={([v]) => setForm({ ...form, overlay_opacity: v })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="main_title">Main Title</Label>
                      <Input
                        id="main_title"
                        value={form.main_title}
                        onChange={(e) => setForm({ ...form, main_title: e.target.value })}
                      />
                    </div>
                    <div className="text-right" dir="rtl">
                      <Label htmlFor="main_title_ar">العنوان الرئيسي</Label>
                      <Input
                        id="main_title_ar"
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right"
                        placeholder="العنوان الرئيسي"
                        value={form.main_title_ar}
                        onChange={(e) => setForm({ ...form, main_title_ar: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="sub1">Subtitle Line 1</Label>
                      <Input
                        id="sub1"
                        value={form.subtitle_line1}
                        onChange={(e) => setForm({ ...form, subtitle_line1: e.target.value })}
                      />
                    </div>
                    <div className="text-right" dir="rtl">
                      <Label htmlFor="sub1_ar">السطر الفرعي الأول</Label>
                      <Input
                        id="sub1_ar"
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right"
                        placeholder="السطر الأول"
                        value={form.subtitle_line1_ar}
                        onChange={(e) => setForm({ ...form, subtitle_line1_ar: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="sub2">Subtitle Line 2</Label>
                      <Input
                        id="sub2"
                        value={form.subtitle_line2}
                        onChange={(e) => setForm({ ...form, subtitle_line2: e.target.value })}
                      />
                    </div>
                    <div className="text-right" dir="rtl">
                      <Label htmlFor="sub2_ar">السطر الفرعي الثاني</Label>
                      <Input
                        id="sub2_ar"
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right"
                        placeholder="السطر الثاني"
                        value={form.subtitle_line2_ar}
                        onChange={(e) => setForm({ ...form, subtitle_line2_ar: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="desc">Description</Label>
                      <Textarea
                        id="desc"
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>
                    <div className="text-right" dir="rtl">
                      <Label htmlFor="desc_ar">الوصف</Label>
                      <Textarea
                        id="desc_ar"
                        dir="rtl"
                        lang="ar"
                        rows={3}
                        className="font-arabic text-right"
                        placeholder="وصف موجز للقسم الرئيسي"
                        value={form.description_ar}
                        onChange={(e) => setForm({ ...form, description_ar: e.target.value })}
                      />
                    </div>
                  </div>

                  <Button onClick={handleSave} disabled={update.isPending} className="w-full">
                    {update.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                    Save Changes
                  </Button>
                </Card>

                {/* Previews: EN + AR */}
                <div className="space-y-4">
                  {(["en", "ar"] as const).map((lng) => {
                    const isAr = lng === "ar";
                    const title = isAr ? form.main_title_ar || form.main_title : form.main_title;
                    const s1 = isAr ? form.subtitle_line1_ar || form.subtitle_line1 : form.subtitle_line1;
                    const s2 = isAr ? form.subtitle_line2_ar || form.subtitle_line2 : form.subtitle_line2;
                    const desc = isAr ? form.description_ar || form.description : form.description;
                    return (
                      <Card key={lng} className="overflow-hidden bg-black/90 min-h-[260px] relative">
                        <div className="absolute top-2 right-2 z-20 text-[10px] font-semibold tracking-widest text-white/80 bg-white/10 backdrop-blur px-2 py-1 rounded">
                          {isAr ? "العربية" : "ENGLISH"}
                        </div>
                        <div className="absolute inset-0">
                          {form.background_image_url ? (
                            <img src={form.background_image_url} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-900" />
                          )}
                          <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${form.overlay_opacity})` }} />
                        </div>
                        <div
                          dir={isAr ? "rtl" : "ltr"}
                          lang={isAr ? "ar" : "en"}
                          className={`relative z-10 p-6 h-full flex flex-col justify-center min-h-[260px] ${isAr ? "text-right font-arabic" : "text-left"}`}
                        >
                          <h1
                            className="text-4xl font-extrabold leading-none tracking-tight"
                            style={{
                              background: "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.15) 100%)",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {title || "—"}
                          </h1>
                          <p className="mt-1 text-2xl font-extrabold text-white">{s1}</p>
                          <p className="mt-1 text-2xl font-extrabold text-white">{s2}</p>
                          <p className="mt-3 text-sm text-white/70 max-w-md">{desc}</p>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminHeroSectionPage;
