import React, { createContext, useContext, useState, useCallback } from "react";

export type UserRole = "admin" | "user";
export type AdminType = "super" | "org" | "dept";

export interface AuthUser {
  email: string;
  role: UserRole;
  adminType?: AdminType;
  name: string;
  initials: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAdmin: boolean;
}

const DEMO_USERS: Record<string, { password: string; role: UserRole; adminType?: AdminType; name: string; initials: string }> = {
  "admin@bsdi.bh": { password: "Admin@123", role: "admin", adminType: "super", name: "Admin User", initials: "AD" },
  "user@bsdi.bh": { password: "User@123", role: "user", name: "BSDI User", initials: "BU" },
  "org@bsdi.bh": { password: "Org@123", role: "admin", adminType: "org", name: "Organization Admin", initials: "OA" },
  "dept@bsdi.bh": { password: "Dept@123", role: "admin", adminType: "dept", name: "Department Admin", initials: "DA" },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = sessionStorage.getItem("bsdi_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 1200));
    const entry = DEMO_USERS[email.toLowerCase()];
    if (!entry || entry.password !== password) {
      return { success: false, error: "Invalid email or password" };
    }
    const authUser: AuthUser = { email, role: entry.role, adminType: entry.adminType, name: entry.name, initials: entry.initials };
    setUser(authUser);
    sessionStorage.setItem("bsdi_user", JSON.stringify(authUser));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem("bsdi_user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, isAdmin: user?.role === "admin" }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
