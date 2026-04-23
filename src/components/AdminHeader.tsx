import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { Link } from "react-router-dom";

interface AdminHeaderProps {
  title: string;
  variant?: "light" | "dark";
}

const AdminHeader = ({ title, variant = "light" }: AdminHeaderProps) => {
  const isDark = variant === "dark";
  const { user } = useAuth();
  return (
    <header className={`sticky top-0 z-40 flex h-16 items-center justify-between px-6 ${isDark ? "" : "bg-transparent backdrop-blur-sm"}`}>
      <div className="flex items-center gap-3">
        <h1 className={`text-lg font-semibold ${isDark ? "text-primary-foreground" : "text-foreground"}`}>{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="rounded-full ring-2 ring-border hover:ring-primary/30 transition-all duration-200 focus:outline-none">
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground text-sm font-semibold">
                  {user?.initials || "AD"}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user?.name || "Admin User"}</p>
              <p className="text-xs text-muted-foreground">{user?.email || "admin@bsdi.gov.bh"}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/" className="cursor-pointer text-muted-foreground rounded-lg">
                <LogOut className="mr-2 h-4 w-4" /> Back to Portal
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default AdminHeader;
