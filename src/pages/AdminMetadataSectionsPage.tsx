import { useNavigate, useParams } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useFeatureClassById, useAllThemes } from "@/hooks/useThemes";
import {
  MapPin, Pencil, ArrowLeft,
  Info, FileText, User, Globe, Hash, Layers, Database, Shield, BarChart3, Settings,
} from "lucide-react";

const sectionsList = [
  { key: "metadata-info", title: "Metadata Information", icon: Info, fieldCount: 5 },
  { key: "resource-id", title: "Resource Identification", icon: FileText, fieldCount: 9 },
  { key: "contact-info", title: "Contact Information", icon: User, fieldCount: 5 },
  { key: "geographic-extent", title: "Geographic Extent", icon: Globe, fieldCount: 6 },
  { key: "reference-system", title: "Reference System", icon: Hash, fieldCount: 3 },
  { key: "spatial-rep", title: "Spatial Representation", icon: Layers, fieldCount: 3 },
  { key: "distribution", title: "Distribution Information", icon: Database, fieldCount: 4 },
  { key: "constraints", title: "Constraints & Security", icon: Shield, fieldCount: 4 },
  { key: "data-quality", title: "Data Quality", icon: BarChart3, fieldCount: 3 },
  { key: "maintenance", title: "Maintenance Information", icon: Settings, fieldCount: 2 },
];

const AdminMetadataSectionsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: fc, isLoading } = useFeatureClassById(id);
  const { data: themes = [] } = useAllThemes();

  const themeName = themes.find((t) => t.id === fc?.theme_id)?.name ?? "";

  if (isLoading) {
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-sidebar">
          <AdminSidebar />
          <div className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3" style={{ background: "linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)" }}>
            <AdminHeader title="Edit Metadata" />
            <main className="flex-1 p-6">
              <Skeleton className="h-8 w-64 mb-4" />
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl mb-3" />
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
            <AdminHeader title="Edit Metadata" />
            <main className="flex-1 p-6 text-center py-20">
              <p className="text-muted-foreground mb-4">Feature class not found</p>
              <Button variant="outline" onClick={() => navigate("/admin/metadata")} className="rounded-xl">Back</Button>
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
          <AdminHeader title="Edit Metadata" />
          <main className="flex-1 p-6 lg:p-8">
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="/admin/metadata">Metadata</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{fc.feature_class_name}</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Feature Class Header */}
            <div className="mb-6 flex items-center gap-3">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => navigate("/admin/metadata")}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{fc.feature_class_name}</h1>
                <p className="text-sm text-muted-foreground">
                  {themeName && <>Theme: <strong>{themeName}</strong> · </>}
                  Dataset: <strong>{fc.feature_dataset}</strong>
                </p>
              </div>
            </div>

            {/* Sections List */}
            <div className="space-y-3">
              {sectionsList.map((section) => {
                const Icon = section.icon;
                return (
                  <Card
                    key={section.key}
                    className="admin-card border-0 flex items-center gap-4 px-5 py-4 cursor-pointer group transition-colors hover:bg-accent/30"
                    onClick={() => navigate(`/admin/metadata/edit/${id}?section=${section.key}`)}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                      <p className="text-xs text-muted-foreground">{section.fieldCount} fields</p>
                    </div>
                    <Badge variant="outline" className="rounded-lg text-xs mr-2">
                      {section.fieldCount} fields
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-muted-foreground group-hover:text-primary transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/metadata/edit/${id}?section=${section.key}`);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Card>
                );
              })}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminMetadataSectionsPage;
