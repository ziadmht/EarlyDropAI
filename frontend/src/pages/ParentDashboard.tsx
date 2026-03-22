import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { GraduationCap, AlertTriangle, CheckCircle, Info, ArrowRight, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function ParentDashboard() {
  const [enfants, setEnfants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnfants();
  }, []);

  const fetchEnfants = async () => {
    try {
      const data = await api.getMesEnfants();
      setEnfants(data);
    } catch (error) {
      toast.error("Impossible de charger vos enfants");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (risk: number) => {
    switch (risk) {
      case 0:
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 border border-green-200">
            Stable <CheckCircle className="ml-1 h-3 w-3" />
          </span>
        );
      case 1:
        return (
          <span className="inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800 border border-orange-200">
            Attention <Info className="ml-1 h-3 w-3" />
          </span>
        );
      case 2:
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800 border border-red-200">
            Critique <AlertTriangle className="ml-1 h-3 w-3" />
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 border border-gray-200">
            Inconnu
          </span>
        );
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen font-medium">Chargement...</div>;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Espace Parent</h1>
        <p className="text-muted-foreground mt-1 text-sm">Suivez la progression de vos enfants en temps réel.</p>
      </div>

      {enfants.length === 0 ? (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-8 text-center">
          <Info className="mx-auto h-12 w-12 text-blue-400 mb-4" />
          <h3 className="text-lg font-semibold text-blue-900">Aucun enfant lié</h3>
          <p className="text-blue-700 mt-2 max-w-md mx-auto">
            Veuillez contacter l'administration pour lier votre compte à celui de votre enfant.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enfants.map((enfant) => (
            <div key={enfant.id} className="rounded-lg border border-border bg-card shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
              <div className="bg-muted/30 p-4 border-b border-border">
                <div className="flex justify-between items-start">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <GraduationCap className="h-6 w-6 text-primary" />
                  </div>
                  {enfant.derniere_prediction && getRiskBadge(enfant.derniere_prediction.niveau_risque)}
                </div>
                <h3 className="mt-4 text-xl font-bold text-card-foreground capitalize">
                  {enfant.prenom} {enfant.nom}
                </h3>
                <p className="text-sm text-muted-foreground">{enfant.filiere} • {enfant.promotion}</p>
              </div>
              
              <div className="p-6 flex-1 flex flex-col gap-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">N° Étudiant:</span>
                    <span className="font-mono text-foreground">{enfant.numero_etudiant}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-medium">Dernière mise à jour:</span>
                    <span className="text-foreground">
                      {enfant.derniere_prediction 
                        ? new Date(enfant.derniere_prediction.date_prediction).toLocaleDateString()
                        : "Aucune donnée"}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-border">
                  <Link 
                    to={`/students/${enfant.id}`}
                    className="flex items-center justify-center w-full gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors group"
                  >
                    Voir le rapport détaillé
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-2 px-6 pb-6">
                  <button 
                    onClick={() => {
                      const subject = encodeURIComponent(`Demande de RDV Administration - ${enfant.prenom} ${enfant.nom}`);
                      const body = encodeURIComponent(`Bonjour,\n\nJe souhaite un rendez-vous avec l'administration concernant le suivi de mon enfant ${enfant.prenom} ${enfant.nom} (${enfant.numero_etudiant}).\n\nCordialement.`);
                      window.location.href = `mailto:admin@emsi.ma?subject=${subject}&body=${body}`;
                    }}
                    className="text-[10px] font-bold py-2 border rounded hover:bg-muted transition-colors flex items-center justify-center gap-1"
                  >
                    <Mail className="h-3 w-3" /> Rdv Admin
                  </button>
                  <button 
                    onClick={() => {
                      const prof = prompt("Nom du professeur ?");
                      if (prof) {
                        const subject = encodeURIComponent(`Demande de RDV Professeur - ${enfant.prenom} ${enfant.nom}`);
                        const body = encodeURIComponent(`Bonjour ${prof},\n\nJe souhaite un entretien avec vous concernant les progrès de mon enfant ${enfant.prenom} ${enfant.nom}.\n\nCordialement.`);
                        window.location.href = `mailto:prof@emsi.ma?subject=${subject}&body=${body}`;
                      }
                    }}
                    className="text-[10px] font-bold py-2 border rounded hover:bg-muted transition-colors flex items-center justify-center gap-1"
                  >
                    <Mail className="h-3 w-3" /> Rdv Prof
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
