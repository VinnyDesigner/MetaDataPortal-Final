import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/AdminSidebar";
import AdminHeader from "@/components/AdminHeader";
import DashboardKPICards from "@/components/dashboard/DashboardKPICards";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DashboardFeatureBars from "@/components/dashboard/DashboardFeatureBars";


const AdminDashboard = () => {
  return (
    <SidebarProvider>
        <div className="min-h-screen flex w-full bg-sidebar">
        <AdminSidebar />
        <div
          className="flex-1 flex flex-col rounded-3xl overflow-hidden my-3 mr-3"
          style={{
            background: 'linear-gradient(180deg, #f1f5f9 0%, #e9eef5 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), -8px 0 24px rgba(0,0,0,0.08)',
          }}
        >
          <AdminHeader title="Dashboard" variant="light" />
          {/* KPI Cards section */}
          <div className="px-6 lg:px-8 pb-6">
            <DashboardKPICards variant="light" />
          </div>
          {/* Content area */}
          <main className="flex-1 p-6 lg:p-8 pt-0 space-y-6 overflow-auto">
            <DashboardFeatureBars />
            <DashboardOverview />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
