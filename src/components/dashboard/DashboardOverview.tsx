import { CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const COLORS = [
  "hsl(222, 100%, 31%)",
  "hsl(222, 80%, 55%)",
  "hsl(350, 88%, 42%)",
  "hsl(270, 70%, 50%)",
];

function useOverviewCounts() {
  return useQuery({
    queryKey: ["dashboard-overview-counts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("catalogues")
        .select("type", { count: "exact" });
      if (error) throw error;
      const all = data ?? [];
      const fc = all.filter(c => c.type === "Feature Class").length;
      const fd = all.filter(c => c.type === "Feature Dataset").length;
      const tb = all.filter(c => c.type === "Table").length;
      const sv = all.filter(c => c.type === "Service").length;
      return [
        { label: "Feature Classes", value: fc },
        { label: "Feature Datasets", value: fd },
        { label: "Tables", value: tb },
        { label: "Services", value: sv },
      ];
    },
  });
}

const DashboardOverview = () => {
  const { data: breakdown } = useOverviewCounts();
  const items = breakdown ?? [];
  const total = items.reduce((s, i) => s + i.value, 0);

  return (
    <div
      className="overflow-hidden"
      style={{
        background: '#ffffff',
        borderRadius: '24px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.06), 0 4px 10px rgba(0,0,0,0.04)',
        border: '1px solid rgba(0,0,0,0.04)',
      }}
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold tracking-tight" style={{ color: '#1e293b' }}>Total Catalogue Overview</CardTitle>
        <CardDescription style={{ color: '#64748b' }}>Across all domains</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5">
          <div className="flex items-end gap-2">
            <span className="leading-none" style={{ fontSize: '42px', fontWeight: 800, color: '#1e293b' }}>{total.toLocaleString()}</span>
            <span className="mb-1 text-sm" style={{ color: '#64748b' }}>total records</span>
          </div>
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium" style={{ color: '#64748b' }}>{item.label}</span>
                  <span className="font-bold" style={{ color: '#1e293b' }}>{item.value} <span className="text-xs font-normal" style={{ color: '#64748b' }}>({total > 0 ? Math.round((item.value / total) * 100) : 0}%)</span></span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: '#f1f5f9' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: total > 0 ? `${Math.max((item.value / total) * 100, 3)}%` : '0%',
                      backgroundColor: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </div>
  );
};

export default DashboardOverview;
