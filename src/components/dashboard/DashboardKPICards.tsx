import { useEffect, useRef, useState } from "react";
import { BookOpen, Globe, Layers, Table2, Database } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

interface KPICardProps {
  icon: typeof BookOpen;
  label: string;
  value: number;
  gradientFrom: string;
  gradientTo: string;
  iconBg: string;
}

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const step = target / (duration / 16);
          const id = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(id); }
            else setCount(Math.floor(start));
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);
  return { count, ref };
}

const KPICard = ({ icon: Icon, label, value }: KPICardProps) => {
  const { count, ref } = useCountUp(value);
  const formatted = count >= 1000 ? count.toLocaleString() : count.toString();

  return (
    <div
      ref={ref}
      className="group relative overflow-hidden transition-all duration-300 ease-out cursor-default"
      style={{
        background: '#ffffff',
        borderRadius: '20px',
        padding: '20px 24px',
        border: '1px solid rgba(0,0,0,0.04)',
        boxShadow: '0 10px 25px rgba(0,0,0,0.05), 0 2px 6px rgba(0,0,0,0.04)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.05), 0 2px 6px rgba(0,0,0,0.04)';
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p style={{ fontSize: '30px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{formatted}</p>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>{label}</p>
        </div>
        <div
          className="flex items-center justify-center"
          style={{
            background: 'rgba(255, 59, 59, 0.12)',
            borderRadius: '12px',
            padding: '10px',
            boxShadow: '0 8px 20px rgba(255, 59, 59, 0.25)',
          }}
        >
          <Icon style={{ width: 20, height: 20, color: '#ff3b3b' }} />
        </div>
      </div>
    </div>
  );
};

function useDashboardCounts() {
  return useQuery({
    queryKey: ["dashboard-kpi-counts"],
    queryFn: async () => {
      const [catalogues, features, themes] = await Promise.all([
        supabase.from("catalogues").select("id, type", { count: "exact" }),
        supabase.from("feature_classes").select("id, service_type, feature_dataset", { count: "exact" }),
        supabase.from("themes").select("id", { count: "exact" }),
      ]);

      const allCat = catalogues.data ?? [];

      const serviceCount = allCat.filter(c => c.type === "Service").length;
      const tableCount = allCat.filter(c => c.type === "Table").length;
      const featureDatasetCount = allCat.filter(c => c.type === "Feature Dataset").length;
      const featureClassCount = allCat.filter(c => c.type === "Feature Class").length;

      return {
        dataCatalogues: themes.count ?? 0,
        services: serviceCount,
        tables: tableCount,
        featureDatasets: featureDatasetCount,
        featureClasses: featureClassCount,
      };
    },
  });
}

const DashboardKPICards = ({ variant }: { variant?: "light" | "dark" }) => {
  const { data } = useDashboardCounts();

  const kpis: KPICardProps[] = [
    {
      icon: BookOpen, label: "Data Catalogues", value: data?.dataCatalogues ?? 0,
      gradientFrom: "hsl(222, 100%, 31%)", gradientTo: "hsl(222, 80%, 55%)", iconBg: "bg-primary/10",
    },
    {
      icon: Globe, label: "Services", value: 170,
      gradientFrom: "hsl(350, 88%, 42%)", gradientTo: "hsl(350, 70%, 60%)", iconBg: "bg-secondary/10",
    },
    {
      icon: Table2, label: "Tables", value: data?.tables ?? 0,
      gradientFrom: "hsl(220, 15%, 50%)", gradientTo: "hsl(220, 10%, 70%)", iconBg: "bg-muted",
    },
    {
      icon: Database, label: "Feature Datasets", value: 93,
      gradientFrom: "hsl(270, 70%, 50%)", gradientTo: "hsl(270, 50%, 65%)", iconBg: "bg-[hsl(270,80%,95%)]",
    },
    {
      icon: Layers, label: "Feature Classes", value: 620,
      gradientFrom: "hsl(160, 70%, 40%)", gradientTo: "hsl(160, 50%, 55%)", iconBg: "bg-[hsl(160,80%,95%)]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
      {kpis.map((kpi) => (
        <KPICard key={kpi.label} {...kpi} />
      ))}
    </div>
  );
};

export default DashboardKPICards;
