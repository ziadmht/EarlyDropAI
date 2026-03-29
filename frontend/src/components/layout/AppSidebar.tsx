import { useLocation, Link } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, Activity } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getNavItems = () => {
    if (user?.role === "admin") {
      return [
        { to: "/dashboard", label: "Dashboard Admin", icon: LayoutDashboard },
        { to: "/admin-management", label: "Gestion Globale", icon: Activity },
        { to: "/students", label: "Liste Étudiants", icon: Users },
      ];
    }
    if (user?.role === "parent") {
      return [{ to: "/parent-dashboard", label: "Mon Espace Parent", icon: LayoutDashboard }];
    }
    if (user?.role === "enseignant") {
      return [{ to: "/teacher-dashboard", label: "Mes Classes", icon: LayoutDashboard }];
    }
    if (user?.role === "etudiant") {
      return [{ to: "/student-dashboard", label: "Ma Réussite", icon: LayoutDashboard }];
    }
    return [];
  };

  const currentNavItems = getNavItems();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-accent">
          <Activity className="h-5 w-5 text-sidebar-ring" />
        </div>
        <div>
          <h1 className="text-base font-bold text-sidebar-primary">EarlyDrop AI</h1>
          <p className="text-xs text-sidebar-muted">Prédiction</p>
        </div>
      </div>

      <nav className="mt-4 flex-1 space-y-1 px-3">
        {currentNavItems.map((item) => {
          const isActive = location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-muted hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold">
            {user?.full_name?.charAt(0) || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.full_name}</p>
            <p className="truncate text-xs text-sidebar-muted">{user?.role}</p>
          </div>
          <button onClick={logout} className="p-1.5 hover:bg-sidebar-accent rounded">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
