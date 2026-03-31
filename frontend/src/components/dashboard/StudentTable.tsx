import { useNavigate } from "react-router-dom";
import type { StudentWithRisk, RiskLevel } from "@/types";
import RiskBadge from "./RiskBadge";
import { ChevronRight, Mail, AlertTriangle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface Props {
  students: StudentWithRisk[];
}

export default function StudentTable({ students }: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const handleAlertParent = async (e: React.MouseEvent, s: StudentWithRisk) => {
    e.stopPropagation();
    try {
      const contact = await api.getParentContact(s.id) as any;
      if (contact.parents.length === 0) {
        toast.error("Aucun parent lié à cet étudiant.");
        return;
      }
      
      const parent = contact.parents[0];
      const subject = encodeURIComponent(`ALERTE CRITIQUE - Abandon Scolaire - ${s.prenom} ${s.nom}`);
      const body = encodeURIComponent(`Bonjour,\n\nCeci est un message de l'administration EarlyDrop AI.\n\nNotre système de détection de risque a identifié un niveau de risque CRITIQUE concernant la scolarité de votre enfant ${s.prenom} ${s.nom}.\n\nIndicateurs actuels :\n- Absences : ${s.donnees_academiques?.nombre_absences || 0}h\n- Retards : ${s.donnees_academiques?.retards || 0}\n- Note Contrôles : ${s.donnees_academiques?.notes_controles || 0}/20\n\nNous vous prions de prendre rendez-vous avec l'administration dans les plus brefs délais.\n\nCordialement,\nL'Administration EMSI.`);
      
      window.location.href = `mailto:${parent.email}?subject=${subject}&body=${body}`;
    } catch (err) {
      toast.error("Impossible de récupérer les contacts parents");
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
      <div className="p-5 border-b border-border">
        <h3 className="text-sm font-semibold text-card-foreground">Liste des étudiants</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Étudiant</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">N° Étudiant</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Filière</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Promo</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Absences</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Note</th>
              <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Risque</th>
              {isAdmin && <th className="px-5 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Actions</th>}
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr
                key={s.id}
                onClick={() => navigate(`/students/${s.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                      {s.prenom[0]}{s.nom[0]}
                    </div>
                    <span className="text-sm font-medium">{s.prenom} {s.nom}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm font-mono text-muted-foreground">{s.numero_etudiant}</td>
                <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.filiere}</td>
                <td className="px-5 py-3.5 text-sm text-muted-foreground">{s.promotion}A</td>
                <td className="px-5 py-3.5 text-sm font-mono">{s.donnees_academiques?.nombre_absences ?? "—"}</td>
                <td className="px-5 py-3.5 text-sm font-mono">{s.donnees_academiques?.notes_controles?.toFixed(1) ?? "—"}</td>
                <td className="px-5 py-3.5">
                  <RiskBadge level={(s.derniere_prediction?.niveau_risque ?? 0) as RiskLevel} />
                </td>
                {isAdmin && (
                  <td className="px-5 py-3.5">
                    {s.derniere_prediction?.niveau_risque === 2 && (
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        className="h-8 gap-2"
                        onClick={(e) => handleAlertParent(e, s)}
                      >
                        <Mail className="h-3 w-3" /> Alerter Parent
                      </Button>
                    )}
                  </td>
                )}
                <td className="px-5 py-3.5">
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
