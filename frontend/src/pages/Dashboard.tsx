import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { StudentWithRisk, DashboardStats } from "@/types";
import StatsCards from "@/components/dashboard/StatsCards";
import StudentTable from "@/components/dashboard/StudentTable";
import RiskDistribution from "@/components/dashboard/RiskDistribution";
import { FILIERES } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [students, setStudents] = useState<StudentWithRisk[]>([]);
  const [loading, setLoading] = useState(true);
  const [filiereFilter, setFiliereFilter] = useState("all");

  useEffect(() => {
    if (!isAuthenticated) return;
    
    api.getEtudiants()
      .then(setStudents)
      .catch(err => {
        console.error("Dashboard error:", err);
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (loading) return <div className="p-8 text-center text-primary font-bold animate-pulse">Chargement du dashboard EMSI...</div>;

  const filtered = filiereFilter === "all" 
    ? students 
    : students.filter(s => s.filiere === filiereFilter);

  const stats: DashboardStats = {
    total_etudiants: students.length,
    stable: students.filter(s => (s.derniere_prediction?.niveau_risque ?? 0) === 0).length,
    warning: students.filter(s => s.derniere_prediction?.niveau_risque === 1).length,
    critical: students.filter(s => s.derniere_prediction?.niveau_risque === 2).length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end bg-card p-6 rounded-2xl shadow-sm border">
        <div>
          <h1 className="text-3xl font-black text-primary uppercase tracking-tight">Portail Administration</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            Bienvenue, <span className="text-primary">{user?.full_name}</span>. Gestion de {students.length} profils étudiants.
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Filtrer par filière</label>
          <select
            value={filiereFilter}
            onChange={(e) => setFiliereFilter(e.target.value)}
            className="rounded-xl border border-input bg-background px-4 py-2 text-sm font-bold shadow-sm focus:ring-2 focus:ring-primary outline-none transition-all"
          >
            <option value="all">Toutes les filières</option>
            {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>

      <StatsCards stats={stats} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <RiskDistribution stats={stats} students={filtered} />
        </div>
        <div className="lg:col-span-2">
          <StudentTable students={filtered} />
        </div>
      </div>
    </div>
  );
}
