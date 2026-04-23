import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAllThemes, useDeleteTheme } from "@/hooks/useThemes";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { BilingualText } from "@/components/BilingualText";

import catRoads from "@/assets/cat-roads.jpg";
import catUtilities from "@/assets/cat-utilities.jpg";
import catLanduse from "@/assets/cat-landuse.jpg";
import catEnvironment from "@/assets/cat-environment.jpg";
import catBuildings from "@/assets/cat-buildings.jpg";
import catMarine from "@/assets/cat-marine.jpg";
import catTopography from "@/assets/cat-topography.jpg";
import catDemographics from "@/assets/cat-demographics.jpg";
import catPetroleum from "@/assets/cat-petroleum.jpg";
import catIndustrial from "@/assets/cat-industrial.jpg";
import catProjects from "@/assets/cat-projects.jpg";

const fallbackImages = [catUtilities, catBuildings, catEnvironment, catLanduse, catMarine, catRoads, catTopography, catDemographics];

const themeImages: Record<string, string> = {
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
};

const AdminCataloguePage = () => {
  const navigate = useNavigate();
  const { data: themes = [], isLoading } = useAllThemes();
  const deleteMutation = useDeleteTheme();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(
    () => themes.filter((t) => {
      const q = search.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        (t.name_ar ?? "").toLowerCase().includes(q) ||
        (t.description ?? "").toLowerCase().includes(q) ||
        (t.description_ar ?? "").toLowerCase().includes(q)
      );
    }),
    [themes, search]
  );

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId);
    setDeleteId(null);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Configure Catalogue" />
          <main className="flex-1 p-6 lg:p-8 py-0">
            <div className="mb-6 flex justify-end">
              <Button onClick={() => navigate("/admin/catalogue/edit/new")} className="gap-2 rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Plus className="h-4 w-4" /> Add Catalogue
              </Button>
            </div>

            <div className="relative mb-5 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search catalogues…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-xl border-0 bg-card" style={{ boxShadow: "var(--shadow-soft)" }} />
            </div>

            <Card className="admin-card border-0 overflow-hidden shadow-[0_2px_24px_-4px_rgba(0,63,114,0.08)]">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-accent/50 hover:bg-accent/50">
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Image</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Name</TableHead>
                      <TableHead className="hidden font-semibold text-xs uppercase tracking-wider md:table-cell">Description</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                      <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : filtered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">No catalogues found.</TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((theme, idx) => {
                        const thumbSrc = theme.image_url || themeImages[theme.name] || fallbackImages[idx % fallbackImages.length];
                        return (
                        <TableRow key={theme.id} className="group transition-colors hover:bg-primary/3">
                          <TableCell className="w-16">
                            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-muted/60 border border-border/40">
                              <img
                                src={thumbSrc}
                                alt={theme.name}
                                className="h-12 w-12 object-cover object-center transition-transform duration-200 group-hover:scale-105"
                                onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="font-medium align-top">
                            <BilingualText
                              en={theme.name}
                              ar={theme.name_ar}
                              enClassName="text-sm font-semibold text-foreground"
                            />
                          </TableCell>
                          <TableCell className="hidden max-w-[340px] md:table-cell align-top">
                            <BilingualText
                              en={theme.description ?? ""}
                              ar={theme.description_ar}
                              enClassName="text-sm text-foreground/90"
                              arClassName="font-arabic text-xs text-muted-foreground/80 border-t border-border/30 pt-1"
                              clamp={2}
                            />
                          </TableCell>
                          <TableCell className="align-top">
                            <div className="flex flex-col gap-1">
                              <Badge className={`rounded-lg w-fit ${theme.status === "Active"
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20"
                                : "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20"
                              }`} variant="outline">{theme.status}</Badge>
                              <span dir="rtl" lang="ar" className={`font-arabic text-[11px] ${theme.status === "Active" ? "text-emerald-600/80" : "text-destructive/80"}`}>
                                {theme.status === "Active" ? "نشط" : "غير نشط"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/8 transition-colors" onClick={() => navigate(`/admin/catalogue/edit/${theme.id}`)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/8 transition-colors" onClick={() => setDeleteId(theme.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <p className="mt-3 text-xs text-muted-foreground">{filtered.length} of {themes.length} catalogues</p>
          </main>
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this catalogue?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The card will be permanently removed from the landing page.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
};

export default AdminCataloguePage;
