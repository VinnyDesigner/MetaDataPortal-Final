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
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAllThemes } from "@/hooks/useThemes";
import type { FeatureClassRow } from "@/hooks/useThemes";
import { useAllFeatureClasses, useDeleteFeatureClass } from "@/hooks/useFeatureClasses";
import { Plus, Search, Pencil, Trash2, Database, Layers } from "lucide-react";
import { BilingualText } from "@/components/BilingualText";

const SERVICE_TYPES = ["Service", "Feature Class", "Feature Dataset", "Table"];

const AdminDataStorePage = () => {
  const navigate = useNavigate();
  const { data: themes = [], isLoading: themesLoading } = useAllThemes();
  const { data: allFc = [], isLoading: fcLoading } = useAllFeatureClasses();
  const deleteMutation = useDeleteFeatureClass();

  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Filter states — sets of selected values (all selected by default)
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set(SERVICE_TYPES));
  
  const [selectedCatalogues, setSelectedCatalogues] = useState<Set<string>>(new Set<string>());
  const [cataloguesInitialized, setCataloguesInitialized] = useState(false);

  const isLoading = themesLoading || fcLoading;
  const activeThemes = useMemo(() => themes.filter(t => t.status === "Active").sort((a, b) => a.name.localeCompare(b.name)), [themes]);
  const themeMap = useMemo(() => Object.fromEntries(themes.map(t => [t.id, t])), [themes]);

  // Initialize catalogue filter with all themes once loaded
  if (activeThemes.length > 0 && !cataloguesInitialized) {
    setSelectedCatalogues(new Set(activeThemes.map(t => t.id)));
    setCataloguesInitialized(true);
  }

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, value: string) => {
    setter(prev => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value); else next.add(value);
      return next;
    });
  };

  const filtered = useMemo(() => {
    return allFc.filter((fc) => {
      if (selectedCatalogues.size > 0 && !selectedCatalogues.has(fc.theme_id)) return false;
      
      if (selectedTypes.size > 0 && !selectedTypes.has(fc.service_type ?? "Feature Class")) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          fc.feature_class_name.toLowerCase().includes(q) ||
          fc.feature_dataset.toLowerCase().includes(q) ||
          (fc.description ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allFc, search, selectedCatalogues, selectedTypes]);

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId);
    setDeleteId(null);
  };

  const catalogueOptions = activeThemes.map(t => ({ label: t.name, value: t.id }));
  const typeOptions = SERVICE_TYPES.map(t => ({ label: t, value: t }));
  

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Configure Service" />
          <main className="flex-1 p-6 lg:p-8 py-0">
            {/* Header */}
            <div className="mb-6 flex justify-end">
              <Button onClick={() => navigate("/admin/datastore/edit/new")} className="gap-2 rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Plus className="h-4 w-4" /> Add Service
              </Button>
            </div>

            {/* Filters Row */}
            <div className="mb-5 flex flex-wrap items-end gap-4">
              <div className="relative max-w-[240px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search services…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 rounded-xl border-0 bg-card"
                  style={{ boxShadow: "var(--shadow-soft)" }}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">Type</Label>
                <Select
                  value={selectedTypes.size === SERVICE_TYPES.length ? "all" : [...selectedTypes][0] || "all"}
                  onValueChange={(v) => {
                    if (v === "all") {
                      setSelectedTypes(new Set(SERVICE_TYPES));
                    } else {
                      setSelectedTypes(new Set([v]));
                    }
                  }}
                >
                  <SelectTrigger className="w-[180px] rounded-xl text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {SERVICE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">Catalogue</Label>
                <Select
                  value={selectedCatalogues.size === activeThemes.length ? "all" : [...selectedCatalogues][0] || "all"}
                  onValueChange={(v) => {
                    if (v === "all") {
                      setSelectedCatalogues(new Set(activeThemes.map(t => t.id)));
                    } else {
                      setSelectedCatalogues(new Set([v]));
                    }
                  }}
                >
                  <SelectTrigger className="w-[220px] rounded-xl text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Catalogues</SelectItem>
                    {activeThemes.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Table */}
            <Card className="admin-card border-0 overflow-hidden">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-accent/50 hover:bg-accent/50">
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Parent Catalogue</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Service Name</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Type</TableHead>
                      <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 4 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : filtered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <Layers className="h-10 w-10 text-muted-foreground/40" />
                            <p className="text-muted-foreground">No feature classes available</p>
                            <Button variant="outline" size="sm" className="gap-2 rounded-xl" onClick={() => navigate("/admin/datastore/edit/new")}>
                              <Plus className="h-4 w-4" /> Add Service
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((fc) => {
                        const theme = themeMap[fc.theme_id];
                        return (
                        <TableRow key={fc.id} className="group transition-colors hover:bg-primary/3">
                          <TableCell className="text-sm align-top">
                            <BilingualText
                              en={theme?.name ?? "Unknown"}
                              ar={theme?.name_ar}
                              enClassName="font-medium text-foreground"
                            />
                          </TableCell>
                          <TableCell className="text-sm align-top">
                            <BilingualText
                              en={fc.feature_class_name}
                              ar={fc.feature_class_name_ar}
                            />
                          </TableCell>
                          <TableCell className="text-sm align-top">
                            <Badge variant="outline" className="rounded-lg text-xs">{fc.service_type ?? "Feature Class"}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/8 transition-colors" onClick={() => navigate(`/admin/datastore/edit/${fc.id}`)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/8 transition-colors" onClick={() => setDeleteId(fc.id)}>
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
            <p className="mt-3 text-xs text-muted-foreground">{filtered.length} of {allFc.length} services</p>
          </main>
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to delete this service?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The service will be permanently removed.</AlertDialogDescription>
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

export default AdminDataStorePage;
