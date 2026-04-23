import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import AuthGate from "@/components/AuthGate";
import Index from "./pages/Index.tsx";
import CataloguePage from "./pages/CataloguePage.tsx";
import FeatureClassDetailPage from "./pages/FeatureClassDetailPage.tsx";
import MetadataPage from "./pages/MetadataPage.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import AdminCataloguePage from "./pages/AdminCataloguePage.tsx";
import AdminCatalogueEditPage from "./pages/AdminCatalogueEditPage.tsx";
import AdminDataStorePage from "./pages/AdminDataStorePage.tsx";
import AdminDataStoreEditPage from "./pages/AdminDataStoreEditPage.tsx";
import AdminServiceEditPage from "./pages/AdminServiceEditPage.tsx";
import AdminMetadataConfigPage from "./pages/AdminMetadataConfigPage.tsx";
import AdminMetadataListPage from "./pages/AdminMetadataListPage.tsx";
import AdminMetadataEditDetailPage from "./pages/AdminMetadataEditDetailPage.tsx";
import AdminMetadataSectionEditPage from "./pages/AdminMetadataSectionEditPage.tsx";
import AdminHeroSectionPage from "./pages/AdminHeroSectionPage.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const AppContent = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      {!isAuthenticated && <AuthGate />}
      <div className={!isAuthenticated ? "pointer-events-none select-none blur-sm brightness-75 transition-all duration-500" : "transition-all duration-500"}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/catalogue" element={<CataloguePage />} />
            <Route path="/feature/:id" element={<FeatureClassDetailPage />} />
            <Route path="/metadata/:id" element={<MetadataPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/hero-section" element={<AdminHeroSectionPage />} />
            <Route path="/admin/catalogue" element={<AdminCataloguePage />} />
            <Route path="/admin/catalogue/edit/:id" element={<AdminCatalogueEditPage />} />
            <Route path="/admin/datastore" element={<AdminDataStorePage />} />
            <Route path="/admin/datastore/edit/:id" element={<AdminServiceEditPage />} />
            <Route path="/admin/data-store/edit/:id" element={<AdminDataStoreEditPage />} />
            <Route path="/admin/metadata-config" element={<AdminMetadataConfigPage />} />
            <Route path="/admin/metadata" element={<AdminMetadataListPage />} />
            <Route path="/admin/metadata/edit/:id" element={<AdminMetadataEditDetailPage />} />
            <Route path="/admin/metadata/section/:sectionKey" element={<AdminMetadataSectionEditPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
