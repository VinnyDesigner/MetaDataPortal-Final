import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Copy, Eye, EyeOff, ShieldCheck, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import heroBg from "@/assets/hero-bahrain.jpg";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LoginDialog = ({ open, onOpenChange }: LoginDialogProps) => {
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      toast({ title: "Welcome to BSDI Portal", description: "Login successful" });
      onOpenChange(false);
      setEmail("");
      setPassword("");
    } else {
      setError(result.error || "Login failed");
    }
  };

  const fillCredentials = (em: string, pw: string) => {
    setEmail(em);
    setPassword(pw);
    setError("");
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: text });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[900px] overflow-hidden rounded-2xl border-0 p-0 shadow-[0_32px_64px_-12px_hsla(222,100%,31%,0.25)] backdrop-blur-sm bg-background/95">
        <DialogTitle className="sr-only">Login to BSDI Portal</DialogTitle>
        <div className="grid md:grid-cols-2">
          {/* Left visual panel */}
          <div className="relative hidden md:block min-h-[520px]">
            <img src={heroBg} alt="BSDI" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
            <div className="relative z-10 flex h-full flex-col justify-end p-8">
              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-primary-foreground">
                  Bahrain Spatial Data Infrastructure
                </h2>
                <p className="text-sm text-primary-foreground/70">
                  Access geospatial intelligence across domains
                </p>
                <div className="mt-4 flex gap-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-1 w-8 rounded-full bg-primary-foreground/30" style={{ opacity: i === 0 ? 1 : 0.4 }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right form panel */}
          <div className="flex flex-col justify-center p-8 md:p-10">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-foreground">Welcome to BSDI Portal</h3>
              <p className="mt-1 text-sm text-muted-foreground">Login to access the platform</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  placeholder="your@email.com"
                  className="h-11 rounded-xl border-border/50 bg-muted/30 transition-all focus:bg-background focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    placeholder="••••••••"
                    className="h-11 rounded-xl border-border/50 bg-muted/30 pr-10 transition-all focus:bg-background focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm font-medium text-destructive animate-fade-up">{error}</p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Demo Credentials</p>
              <div className="grid gap-2">
                <button
                  type="button"
                  onClick={() => fillCredentials("admin@bsdi.bh", "Admin@123")}
                  className="group flex items-center gap-3 rounded-xl border border-border/50 bg-muted/20 px-3 py-2.5 text-left transition-all hover:bg-muted/40 hover:border-primary/30"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70">
                    <ShieldCheck className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground">Admin Login</p>
                    <p className="text-xs text-muted-foreground truncate">admin@bsdi.bh / Admin@123</p>
                  </div>
                  <Copy
                    className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); copyText("admin@bsdi.bh"); }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentials("user@bsdi.bh", "User@123")}
                  className="group flex items-center gap-3 rounded-xl border border-border/50 bg-muted/20 px-3 py-2.5 text-left transition-all hover:bg-muted/40 hover:border-secondary/30"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-secondary to-secondary/70">
                    <User className="h-4 w-4 text-secondary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground">User Login</p>
                    <p className="text-xs text-muted-foreground truncate">user@bsdi.bh / User@123</p>
                  </div>
                  <Copy
                    className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); copyText("user@bsdi.bh"); }}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;
