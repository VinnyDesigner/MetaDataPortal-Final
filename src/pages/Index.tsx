import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CatalogueGrid from "@/components/CatalogueGrid";

const Index = () => {
  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(to bottom, hsl(var(--background)) 0%, hsl(230, 25%, 92%) 50%, hsl(250, 30%, 88%) 100%)",
      }}
    >
      <Header />
      <HeroSection />
      <CatalogueGrid />
      {/* Footer */}
      <footer className="border-t border-border bg-background py-8 test123">
        <div className="container text-center text-sm text-muted-foreground">
          © 2026 Bahrain Spatial Data Infrastructure. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Index;
