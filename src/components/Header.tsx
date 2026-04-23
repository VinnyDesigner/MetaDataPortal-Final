import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import LoginDialog from "@/components/LoginDialog";
import LanguageToggle from "@/components/LanguageToggle";
import bsdiLogo from "@/assets/bsdi-logo.png";

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { t } = useLanguage();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={bsdiLogo} alt="BSDI Logo" className="h-10" />
          </Link>

          <div className="flex items-center gap-3">
            <LanguageToggle />
            {isAdmin && (
              <Button asChild className="rounded-full bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground shadow-md hover:from-secondary/90 hover:to-secondary/70 px-6">
                <Link to="/admin">{t("nav.admin")}</Link>
              </Button>
            )}

            {!isAuthenticated ? (
              <Button
                onClick={() => setLoginOpen(true)}
                className="rounded-full bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md px-6 hover:-translate-y-0.5 transition-all duration-300"
              >
                <LogIn className="mr-2 h-4 w-4" />
                {t("nav.login")}
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full ring-2 ring-primary/20 hover:ring-primary/50 transition-all duration-300 focus:outline-none">
                    <Avatar className="h-9 w-9 cursor-pointer">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground text-sm font-semibold">
                        {user?.initials}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-destructive" onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" /> {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </header>
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  );
};

export default Header;
