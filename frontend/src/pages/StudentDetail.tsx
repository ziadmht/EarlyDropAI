import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { StudentWithRisk, RiskLevel } from "@/types";
import RiskBadge from "@/components/dashboard/RiskBadge";
import { ArrowLeft, AlertTriangle, BookOpen, Clock, Star } from "lucide-react";

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentWithRisk | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      api.getEtudiant(Number(id)),
      api.getLatestPrediction(Number(id)),
    ])
      .then(([stu, pred]: [any, any]) => {
        setStudent({ ...stu, derniere_prediction: pred } as StudentWithRisk);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center">Chargement...</div>;
  if (!student) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <button onClick={() => navigate(-1)} className="text-primary underline mb-4">Back</button>
        <p>Étudiant introuvable</p>
      </div>
    );
  }

  const riskLevel = (student.derniere_prediction?.niveau_risque ?? 0) as RiskLevel;
  const data = student.derniere_donnee_academique;

  const academicItems = [
    { label: "Absences", value: data?.nombre_absences ?? "—", icon: AlertTriangle },
    { label: "Note contrôles", value: data?.notes_controles?.toFixed(1) ?? "—", icon: BookOpen },
    { label: "Retards", value: data?.retards ?? "—", icon: Clock },
    { label: "Participation", value: data?.participation_cours ? `${data.participation_cours}/5` : "—", icon: Star },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-muted transition-colors rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{student.prenom} {student.nom}</h1>
            <RiskBadge level={riskLevel} />
          </div>
          <p className="text-sm text-muted-foreground">{student.filiere} • {student.promotion}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="font-semibold text-card-foreground mb-4">Données académiques</h3>
          <div className="space-y-3">
            {academicItems.map((item, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="font-mono text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="font-semibold text-card-foreground mb-4">Prédiction</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Niveau de risque</span>
              <RiskBadge level={riskLevel} />
            </div>
            {student.derniere_prediction?.probabilite_stable && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Probabilité Stable</span>
                <span className="font-mono">{(student.derniere_prediction.probabilite_stable * 100).toFixed(1)}%</span>
              </div>
            )}
            {student.derniere_prediction?.probabilite_warning && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Probabilité Warning</span>
                <span className="font-mono">{(student.derniere_prediction.probabilite_warning * 100).toFixed(1)}%</span>
              </div>
            )}
            {student.derniere_prediction?.probabilite_critical && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Probabilité Critical</span>
                <span className="font-mono">{(student.derniere_prediction.probabilite_critical * 100).toFixed(1)}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
