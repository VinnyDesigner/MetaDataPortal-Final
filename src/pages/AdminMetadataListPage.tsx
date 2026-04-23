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
import { useAllThemes } from "@/hooks/useThemes";
import { useAllFeatureClasses } from "@/hooks/useFeatureClasses";
import { FileText, Pencil, Search, Layers, Tag } from "lucide-react";
import { BilingualText } from "@/components/BilingualText";

const SERVICE_TYPES = ["Service", "Feature Class", "Feature Dataset", "Table"];

const AdminMetadataListPage = () => {
  const navigate = useNavigate();
  const { data: themes = [], isLoading: themesLoading } = useAllThemes();
  const { data: allFc = [], isLoading: fcLoading } = useAllFeatureClasses();

  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set(SERVICE_TYPES));
  const [selectedCatalogues, setSelectedCatalogues] = useState<Set<string>>(new Set<string>());
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [cataloguesInitialized, setCataloguesInitialized] = useState(false);

  const isLoading = themesLoading || fcLoading;
  const activeThemes = useMemo(() => themes.filter(t => t.status === "Active").sort((a, b) => a.name.localeCompare(b.name)), [themes]);
  const themeMap = useMemo(() => Object.fromEntries(themes.map(t => [t.id, t.name])), [themes]);

  // Collect unique tags from all feature classes
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    allFc.forEach((fc) => {
      const tags = (fc as any).tags as string | null;
      if (tags) {
        tags.split(",").map(t => t.trim()).filter(Boolean).forEach(t => tagSet.add(t));
      }
    });
    return Array.from(tagSet).sort();
  }, [allFc]);

  if (activeThemes.length > 0 && !cataloguesInitialized) {
    setSelectedCatalogues(new Set(activeThemes.map(t => t.id)));
    setCataloguesInitialized(true);
  }

  const filtered = useMemo(() => {
    return allFc.filter((fc) => {
      if (selectedCatalogues.size > 0 && !selectedCatalogues.has(fc.theme_id)) return false;
      if (selectedTypes.size > 0 && !selectedTypes.has(fc.service_type ?? "Feature Class")) return false;
      if (selectedTag !== "all") {
        const tags = ((fc as any).tags as string | null) ?? "";
        const tagList = tags.split(",").map(t => t.trim()).filter(Boolean);
        if (!tagList.includes(selectedTag)) return false;
      }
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
  }, [allFc, search, selectedCatalogues, selectedTypes, selectedTag]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-sidebar">
        <AdminSidebar />
        <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
          <AdminHeader title="Metadata" />
          <main className="flex-1 p-6 lg:p-8 py-0">

            {/* Filters */}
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
                  onValueChange={(v) => setSelectedTypes(v === "all" ? new Set(SERVICE_TYPES) : new Set([v]))}
                >
                  <SelectTrigger className="w-[180px] rounded-xl text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {SERVICE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">Catalogue</Label>
                <Select
                  value={selectedCatalogues.size === activeThemes.length ? "all" : [...selectedCatalogues][0] || "all"}
                  onValueChange={(v) => setSelectedCatalogues(v === "all" ? new Set(activeThemes.map(t => t.id)) : new Set([v]))}
                >
                  <SelectTrigger className="w-[220px] rounded-xl text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Catalogues</SelectItem>
                    {activeThemes.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {allTags.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs font-medium text-muted-foreground">Tags</Label>
                  <Select value={selectedTag} onValueChange={setSelectedTag}>
                    <SelectTrigger className="w-[180px] rounded-xl text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tags</SelectItem>
                      {allTags.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <Card className="admin-card border-0 overflow-hidden">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-accent/50 hover:bg-accent/50">
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Service Name</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Type</TableHead>
                      <TableHead className="font-semibold text-xs uppercase tracking-wider">Parent Catalogue</TableHead>
                      <TableHead className="hidden font-semibold text-xs uppercase tracking-wider lg:table-cell">Tags</TableHead>
                      <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : filtered.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <Layers className="h-10 w-10 text-muted-foreground/40" />
                            <p className="text-muted-foreground">No services found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((fc) => {
                        const t = themes.find(x => x.id === fc.theme_id);
                        return (
                        <TableRow key={fc.id} className="group transition-colors hover:bg-primary/3">
                          <TableCell className="font-medium text-sm align-top">
                            <BilingualText
                              en={fc.feature_class_name}
                              ar={(fc as any).feature_class_name_ar}
                            />
                          </TableCell>
                          <TableCell className="text-sm align-top">
                            <Badge variant="outline" className="rounded-lg text-xs">{fc.service_type ?? "Feature Class"}</Badge>
                          </TableCell>
                          <TableCell className="text-sm align-top">
                            <BilingualText
                              en={t?.name ?? "Unknown"}
                              ar={t?.name_ar}
                              enClassName="font-medium text-foreground"
                              arClassName="font-arabic text-[11px] text-muted-foreground/80"
                            />
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-sm">
                            {(() => {
                              const tags = ((fc as any).tags as string | null) ?? "";
                              const tagList = tags.split(",").map(t => t.trim()).filter(Boolean);
                              return tagList.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {tagList.map(t => (
                                    <Badge key={t} variant="secondary" className="rounded-lg text-xs">{t}</Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              );
                            })()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost" size="icon"
                              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/8 transition-colors"
                              onClick={() => navigate(`/admin/metadata/edit/${fc.id}`)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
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
    </SidebarProvider>
  );
};

export default AdminMetadataListPage;
