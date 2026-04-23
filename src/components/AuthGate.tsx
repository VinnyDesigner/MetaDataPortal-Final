import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Eye, EyeOff, ShieldCheck, User, Building2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import loginBg from "@/assets/login-bg.png";

const AuthGate = () => {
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
    } else {
      setError(result.error || "Login failed");
    }
  };

  const fillCredentials = (em: string, pw: string) => {
    setEmail(em);
    setPassword(pw);
    setError("");
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col">
      {/* Full background image */}
      <img
        src={loginBg}
        alt="Bahrain"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Gradient overlay for text readability */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(90deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0.15) 40%, transparent 100%)",
        }}
      />

      {/* Content */}
      <div
        className="relative z-10 flex flex-1 flex-col items-start justify-center"
        style={{ marginLeft: "clamp(60px, 8vw, 120px)" }}
      >
        {/* Heading */}
        <h1
          className="mb-8 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight max-w-[600px] tracking-wide my-0"
          style={{ textShadow: "0 4px 20px rgba(0,0,0,0.25)" }}
        >
          BSDI Geospatial<br />Metadata Platform
        </h1>

        {/* Glassmorphism login card */}
        <div
          className="w-full max-w-[440px] rounded-[20px] p-7 pt-8 pb-[59px]"
          style={{
            background: "rgba(255, 255, 255, 0.18)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.3)",
          }}
        >
          <div className="mb-8">
            <h3 className="text-lg font-bold text-white my-0 py-0">Login to continue</h3>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="gate-email" className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Email
              </Label>
              <Input
                id="gate-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="your@email.com"
                className="h-11 rounded-xl text-gray-700 placeholder:text-gray-400 pr-4 transition-all duration-300 border-none focus-visible:ring-0 opacity-100 bg-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gate-password" className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="gate-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="••••••••"
                  className="h-11 rounded-xl text-gray-700 placeholder:text-gray-400 pr-10 transition-all duration-300 border-none focus-visible:ring-0 opacity-100 bg-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors duration-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm font-medium text-red-300 animate-fade-up">{error}</p>
            )}

            <Button
              type="submit"
              variant="secondary"
              disabled={loading}
              className="w-full h-11 rounded-xl text-white font-semibold shadow-lg transition-all duration-300 hover:-translate-y-0.5 border-none opacity-100"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        {/* Demo credentials — outside the card */}
        <div className="mt-5 grid grid-cols-2 gap-3 max-w-[440px] w-full">
          {[
            { label: "Admin", email: "admin@bsdi.bh", pw: "Admin@123", icon: <ShieldCheck className="h-4 w-4 text-white" /> },
            { label: "User", email: "user@bsdi.bh", pw: "User@123", icon: <User className="h-4 w-4 text-white" /> },
            { label: "Org Admin", email: "org@bsdi.bh", pw: "Org@123", icon: <Building2 className="h-4 w-4 text-white" /> },
            { label: "Dept Admin", email: "dept@bsdi.bh", pw: "Dept@123", icon: <Users className="h-4 w-4 text-white" /> },
          ].map((item) => (
            <button
              key={item.email}
              type="button"
              onClick={() => fillCredentials(item.email, item.pw)}
              className="group flex flex-1 items-center gap-2.5 rounded-[14px] px-4 py-3 text-left transition-all duration-300 hover:-translate-y-0.5"
              style={{
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.25)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.15)";
              }}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">{item.label}</p>
                <p className="text-[11px] text-white/70 truncate">{item.email}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AuthGate;
