import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { StudentWithRisk } from "@/types";
import StudentTable from "@/components/dashboard/StudentTable";
import { FILIERES } from "@/types";
import { Search } from "lucide-react";

export default function Students() {
  const [students, setStudents] = useState<StudentWithRisk[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filiereFilter, setFiliereFilter] = useState("all");

  useEffect(() => {
    api.getEtudiants()
      .then(setStudents)
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const matchesSearch = !q || `${s.prenom} ${s.nom} ${s.numero_etudiant}`.toLowerCase().includes(q);
    const matchesFiliere = filiereFilter === "all" || s.filiere === filiereFilter;
    return matchesSearch && matchesFiliere;
  });

  if (loading) return <div className="p-8 text-center">Chargement...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Étudiants</h1>
        <p className="text-sm text-muted-foreground">{students.length} étudiants enregistrés</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un étudiant..."
            className="w-full rounded-lg border border-input bg-background pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={filiereFilter}
          onChange={(e) => setFiliereFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">Toutes les filières</option>
          {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      <StudentTable students={filtered} />
    </div>
  );
}
