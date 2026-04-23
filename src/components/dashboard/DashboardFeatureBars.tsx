import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, BarChart3, PieChart, Database, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#003d99",
  "#c62828",
  "#7b1fa2",
  "#2e7d32",
  "#e65100",
  "#00838f",
  "#ad1457",
  "#f9a825",
  "#558b2f",
  "#1565c0",
  "#546e7a",
];

const GRADIENT_TINTS = [
  "rgba(0,61,153,0.06)",
  "rgba(198,40,40,0.06)",
  "rgba(123,31,162,0.06)",
  "rgba(46,125,50,0.06)",
  "rgba(230,81,0,0.06)",
  "rgba(0,131,143,0.06)",
  "rgba(173,20,87,0.06)",
  "rgba(249,168,37,0.06)",
  "rgba(85,139,47,0.06)",
  "rgba(21,101,192,0.06)",
  "rgba(84,110,122,0.06)",
];

const HIDDEN_THEMES = ["Telecommunications"];

function useThemeFeatureCounts() {
  return useQuery({
    queryKey: ["dashboard-theme-feature-counts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("themes")
        .select("name, feature_class_count, feature_dataset_count")
        .order("feature_class_count", { ascending: false });
      if (error) throw error;
      return (data ?? [])
        .filter((t) => !HIDDEN_THEMES.includes(t.name))
        .map((t, i) => ({
          label: t.name,
          featureClasses: t.feature_class_count ?? 0,
          featureDatasets: t.feature_dataset_count ?? 0,
          color: COLORS[i % COLORS.length],
          tint: GRADIENT_TINTS[i % GRADIENT_TINTS.length],
        }));
    },
  });
}


// Custom donut label
const renderCenterLabel = (total: number) => (
  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central">
    <tspan x="50%" dy="-8" fontSize="28" fontWeight="800" fill="#1e293b">
      {total}
    </tspan>
    <tspan x="50%" dy="22" fontSize="11" fontWeight="500" fill="#64748b">
      Total FC
    </tspan>
  </text>
);

const DashboardFeatureBars = () => {
  const { data: themes } = useThemeFeatureCounts();
  const items = themes ?? [];
  const totalFC = items.reduce((s, i) => s + i.featureClasses, 0);
  

  const pieData = items.map((t) => ({ name: t.label, value: t.featureClasses, color: t.color }));
  const barData = items.map((t) => ({
    name: t.label.length > 12 ? t.label.slice(0, 12) + "…" : t.label,
    fullName: t.label,
    FC: t.featureClasses,
    FD: t.featureDatasets,
  }));

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center"
          style={{
            background: "rgba(255, 59, 59, 0.12)",
            borderRadius: "12px",
            boxShadow: "0 8px 20px rgba(255, 59, 59, 0.25)",
          }}
        >
          <BarChart3 style={{ width: 20, height: 20, color: "#ff3b3b" }} />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight" style={{ color: "#1e293b" }}>
            Feature Analytics
          </h2>
          <p className="text-xs" style={{ color: "#94a3b8" }}>
            Catalogue distribution & feature breakdown
          </p>
        </div>
      </div>

      {/* Top Row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div
          className="overflow-hidden transition-all duration-300 hover:-translate-y-1"
          style={{
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(16px)",
            borderRadius: "20px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.06), 0 4px 10px rgba(0,0,0,0.04)",
            border: "1px solid rgba(255,255,255,0.6)",
          }}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <PieChart style={{ width: 18, height: 18, color: "#003d99" }} />
              <CardTitle className="text-sm font-bold tracking-tight" style={{ color: "#1e293b" }}>
                Catalogue Distribution
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-6">
              <div className="relative h-52 w-52 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0];
                        return (
                          <div
                            style={{
                              background: "rgba(255,255,255,0.95)",
                              backdropFilter: "blur(12px)",
                              borderRadius: "12px",
                              padding: "10px 14px",
                              boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                              border: "1px solid rgba(0,0,0,0.06)",
                            }}
                          >
                            <p className="text-xs font-bold" style={{ color: "#1e293b" }}>{d.name}</p>
                            <p className="text-xs" style={{ color: "#64748b" }}>{d.value} Feature Classes</p>
                          </div>
                        );
                      }}
                    />
                    {renderCenterLabel(totalFC)}
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                {items.map((seg) => (
                  <div key={seg.label} className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: seg.color }} />
                    <div>
                      <p className="text-xs font-semibold truncate max-w-[140px]" style={{ color: "#1e293b" }}>
                        {seg.label}
                      </p>
                      <p className="text-[10px]" style={{ color: "#64748b" }}>
                        {seg.featureClasses} FC · {totalFC > 0 ? Math.round((seg.featureClasses / totalFC) * 100) : 0}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </div>

        {/* Stacked Bar Chart */}
        <div
          className="overflow-hidden transition-all duration-300 hover:-translate-y-1"
          style={{
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(16px)",
            borderRadius: "20px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.06), 0 4px 10px rgba(0,0,0,0.04)",
            border: "1px solid rgba(255,255,255,0.6)",
          }}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <BarChart3 style={{ width: 18, height: 18, color: "#c62828" }} />
              <CardTitle className="text-sm font-bold tracking-tight" style={{ color: "#1e293b" }}>
                Feature vs Dataset Breakdown
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    axisLine={{ stroke: "rgba(0,0,0,0.08)" }}
                    tickLine={false}
                    angle={-35}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const fullName = payload[0]?.payload?.fullName || label;
                      return (
                        <div
                          style={{
                            background: "rgba(255,255,255,0.95)",
                            backdropFilter: "blur(12px)",
                            borderRadius: "12px",
                            padding: "10px 14px",
                            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                            border: "1px solid rgba(0,0,0,0.06)",
                          }}
                        >
                          <p className="text-xs font-bold mb-1" style={{ color: "#1e293b" }}>{fullName}</p>
                          {payload.map((p: any) => (
                            <p key={p.dataKey} className="text-xs" style={{ color: p.color }}>
                              {p.dataKey === "FC" ? "Feature Classes" : "Feature Datasets"}: {p.value}
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="FC" stackId="a" fill="#003d99" radius={[0, 0, 0, 0]} name="Feature Classes" />
                  <Bar dataKey="FD" stackId="a" fill="#c62828" radius={[4, 4, 0, 0]} name="Feature Datasets" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#003d99" }} />
                <span className="text-[10px] font-medium" style={{ color: "#64748b" }}>Feature Classes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: "#c62828" }} />
                <span className="text-[10px] font-medium" style={{ color: "#64748b" }}>Feature Datasets</span>
              </div>
            </div>
          </CardContent>
        </div>
      </div>

    </div>
  );
};

export default DashboardFeatureBars;
