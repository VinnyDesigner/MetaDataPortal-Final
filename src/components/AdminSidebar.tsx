import { LayoutDashboard, BookOpen, Database, Settings, FileText, LogOut, ChevronRight, Image as ImageIcon } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import bsdiEmblem from "@/assets/bsdi-white.png";
import { useAuth } from "@/contexts/AuthContext";

const menuItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard, matchPath: "/admin" },
  { title: "Hero Section", url: "/admin/hero-section", icon: ImageIcon, matchPath: "/admin/hero-section" },
  { title: "Configure Catalogue", url: "/admin/catalogue", icon: BookOpen, matchPath: "/admin/catalogue" },
  { title: "Configure Service", url: "/admin/datastore", icon: Database, matchPath: "/admin/data-store" },
  { title: "Metadata Configuration", url: "/admin/metadata-config", icon: Settings, matchPath: "/admin/metadata-config" },
  { title: "Metadata ", url: "/admin/metadata", icon: FileText, matchPath: "/admin/metadata" },
];

const ICON_GRADIENTS = [
  { from: '#3b82f6', to: '#06b6d4' },   // Dashboard - blue to cyan
  { from: '#f59e0b', to: '#fbbf24' },   // Hero - amber
  { from: '#6366f1', to: '#818cf8' },   // Catalogue - indigo
  { from: '#0ea5e9', to: '#38bdf8' },   // Service - sky
  { from: '#8b5cf6', to: '#a78bfa' },   // Metadata Config - violet
  { from: '#14b8a6', to: '#5eead4' },   // Metadata - teal
];

interface GlassIconProps {
  icon: typeof LayoutDashboard;
  active: boolean;
  gradient: { from: string; to: string };
}

const GlassIcon = ({ icon: Icon, active, gradient }: GlassIconProps) => (
  <div
    className="relative flex items-center justify-center shrink-0 transition-all duration-300"
    style={{
      width: 36,
      height: 36,
      borderRadius: 10,
      background: active
        ? 'rgba(255,255,255,0.2)'
        : `linear-gradient(135deg, ${gradient.from}22, ${gradient.to}33)`,
      backdropFilter: 'blur(8px)',
      border: active
        ? '1px solid rgba(255,255,255,0.3)'
        : '1px solid rgba(255,255,255,0.08)',
      boxShadow: active
        ? '0 0 16px rgba(255,255,255,0.15), inset 0 1px 1px rgba(255,255,255,0.2)'
        : `0 4px 12px ${gradient.from}20, inset 0 1px 1px rgba(255,255,255,0.08)`,
    }}
  >
    {/* Floating background shape */}
    <div
      className="absolute"
      style={{
        width: 20,
        height: 20,
        borderRadius: 6,
        background: active
          ? 'rgba(255,255,255,0.08)'
          : `linear-gradient(135deg, ${gradient.from}18, ${gradient.to}12)`,
        top: -4,
        right: -4,
        transform: 'rotate(15deg)',
      }}
    />
    <Icon
      className="relative z-10 transition-all duration-300"
      style={{
        width: 18,
        height: 18,
        color: active ? '#ffffff' : gradient.from,
        filter: active ? 'drop-shadow(0 0 6px rgba(255,255,255,0.4))' : `drop-shadow(0 0 4px ${gradient.from}40)`,
        strokeWidth: 2.2,
      }}
    />
  </div>
);

const AdminSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const filteredMenuItems = user?.adminType === "org" || user?.adminType === "dept"
    ? menuItems.filter(item => item.url === "/admin" || item.matchPath === "/admin/metadata")
    : menuItems;

  const isActive = (item: typeof menuItems[0]) => {
    const path = location.pathname;
    if (item.url === "/admin") return path === "/admin";
    if (item.matchPath === "/admin/data-store") {
      return path.startsWith("/admin/datastore") || path.startsWith("/admin/data-store");
    }
    if (item.matchPath === "/admin/metadata") {
      return path.startsWith("/admin/metadata") && !path.startsWith("/admin/metadata-config");
    }
    if (item.matchPath === "/admin/hero-section") {
      return path.startsWith("/admin/hero-section");
    }
    return path.startsWith(item.matchPath);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r-0"
      style={{
        background: 'linear-gradient(180deg, #0f1c2e 0%, #0b2545 100%)',
        boxShadow: 'inset 0 0 40px rgba(0,0,0,0.2)',
        backdropFilter: 'blur(6px)',
      }}
    >
      {/* Logo / Branding */}
      <div className={`border-b border-white/10 flex flex-col items-center gap-0 ${collapsed ? 'py-4 px-2 justify-center' : 'justify-start px-[12px] py-[40px]'}`}>
        <img
          src={bsdiEmblem}
          alt="BSDI Logo"
          className={collapsed ? "h-[96px] w-[96px] object-contain" : "h-[134px] object-contain px-0"}
        />
      </div>

      {/* Navigation Menu */}
      <SidebarContent className="pt-4 px-3 flex-1">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-[10px]">
              {filteredMenuItems.map((item) => {
                const index = menuItems.indexOf(item);
                const active = isActive(item);
                const gradient = ICON_GRADIENTS[index];
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                    >
                      <NavLink
                        to={item.url}
                        className={`relative flex items-center gap-3 rounded-xl px-[10px] h-[52px] text-sm font-medium transition-all duration-[250ms] ease-out ${
                          active
                            ? "text-white font-semibold"
                            : "text-[#cbd5e1] hover:text-white"
                        }`}
                        activeClassName=""
                        style={
                          active
                            ? {
                                background: 'linear-gradient(90deg, #ff2d2d, #ff3b3b)',
                                boxShadow: '0 8px 20px rgba(255, 59, 59, 0.35)',
                                transform: 'scale(1.02)',
                              }
                            : undefined
                        }
                        onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
                          if (!active) {
                            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                            e.currentTarget.style.transform = 'translateX(4px) scale(1.01)';
                          }
                        }}
                        onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
                          if (!active) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.transform = 'translateX(0) scale(1)';
                          }
                        }}
                      >
                        <GlassIcon icon={item.icon} active={active} gradient={gradient} />
                        {!collapsed && (
                          <>
                            <span className="flex-1 text-[13px]" style={{ marginLeft: 4 }}>{item.title}</span>
                            {active && <ChevronRight className="h-4 w-4 text-white/80" />}
                          </>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Logout Button (Bottom) */}
      <div className={`mt-auto p-5 ${collapsed ? 'px-2' : ''}`}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 rounded-[10px] h-12 px-4 text-sm font-medium text-[#e2e8f0] border border-white/20 bg-transparent transition-all duration-[250ms] ease-out hover:bg-white/[0.08]"
        >
          <GlassIcon icon={LogOut} active={false} gradient={{ from: '#ef4444', to: '#f87171' }} />
          {!collapsed && <span>Logout</span>}
        </button>
        {!collapsed && (
          <p className="text-center text-[11px] text-white/40 mt-3 tracking-wide">Kingdom of Bahrain</p>
        )}
      </div>
    </Sidebar>
  );
};

export default AdminSidebar;
