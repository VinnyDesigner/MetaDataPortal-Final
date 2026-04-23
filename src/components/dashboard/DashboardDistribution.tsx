import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const COLORS = [
  "hsl(222, 100%, 31%)",
  "hsl(350, 88%, 42%)",
  "hsl(270, 70%, 50%)",
  "hsl(160, 70%, 40%)",
  "hsl(30, 90%, 50%)",
  "hsl(190, 80%, 40%)",
  "hsl(320, 70%, 45%)",
  "hsl(50, 85%, 45%)",
  "hsl(100, 60%, 40%)",
  "hsl(222, 80%, 55%)",
  "hsl(220, 15%, 55%)",
];

const HIDDEN_THEMES = ["Telecommunications"];

function useThemeDistribution() {
  return useQuery({
    queryKey: ["dashboard-theme-distribution"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("themes")
        .select("name, feature_class_count")
        .order("feature_class_count", { ascending: false });
      if (error) throw error;
      return (data ?? [])
        .filter((t) => !HIDDEN_THEMES.includes(t.name))
        .map((t, i) => ({
          label: t.name,
          value: t.feature_class_count ?? 0,
          color: COLORS[i % COLORS.length],
        }));
    },
  });
}

const DashboardDistribution = () => {
  const { data: segments } = useThemeDistribution();
  const items = segments ?? [];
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
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center"
            style={{
              background: 'rgba(255, 59, 59, 0.12)',
              borderRadius: '12px',
              boxShadow: '0 8px 20px rgba(255, 59, 59, 0.25)',
            }}
          >
            <Table2 style={{ width: 20, height: 20, color: '#ff3b3b' }} />
          </div>
          <CardTitle className="text-base font-bold tracking-tight" style={{ color: '#1e293b' }}>Catalogue Distribution</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <div className="relative h-44 w-44 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90 drop-shadow-md">
              {(() => {
                let offset = 0;
                const radius = 48;
                const circumference = 2 * Math.PI * radius;
                return items.map((seg) => {
                  const pct = total > 0 ? seg.value / total : 0;
                  const dashLen = circumference * pct;
                  const gap = circumference - dashLen;
                  const currentOffset = offset;
                  offset += dashLen;
                  return (
                    <circle
                      key={seg.label}
                      cx="60" cy="60" r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="14"
                      strokeDasharray={`${dashLen} ${gap}`}
                      strokeDashoffset={-currentOffset}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  );
                });
              })()}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold" style={{ color: '#1e293b' }}>{total}</span>
              <span className="text-[10px] font-medium" style={{ color: '#64748b' }}>Total FC</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-1">
            {items.map((seg) => (
              <div key={seg.label} className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: seg.color }} />
                <div>
                  <p className="text-xs font-semibold truncate max-w-[150px]" style={{ color: '#1e293b' }}>{seg.label}</p>
                  <p className="text-[10px]" style={{ color: '#64748b' }}>{seg.value} FC · {total > 0 ? Math.round((seg.value / total) * 100) : 0}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </div>
  );
};

export default DashboardDistribution;
