import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  TrendingUp, 
  AlertCircle, 
  Info, 
  CheckCircle2,
  Calendar,
  BookOpen,
  MessageSquareQuote
} from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuth();

  // Get student ID first (we assume student user has a linked student record)
  // For now, we'll fetch all students and filter by user_id
  const { data: allStudents } = useQuery({
    queryKey: ["all-students"],
    queryKeyFn: () => api.getEtudiants(),
  });

  const student = allStudents?.find((s: any) => s.user_id === user?.id);

  const { data: latestPrediction, isLoading: isPredLoading } = useQuery({
    queryKey: ["latest-prediction", student?.id],
    queryKeyFn: () => api.getLatestPrediction(student!.id),
    enabled: !!student?.id,
  });

  if (isPredLoading) return <div className="p-8">Chargement de ton espace...</div>;

  const risk = latestPrediction?.niveau_risque ?? 0;
  const riskColor = risk === 2 ? "bg-red-500" : risk === 1 ? "bg-amber-500" : "bg-green-500";
  const riskText = risk === 2 ? "Critique" : risk === 1 ? "Attention" : "Stable";

  return (
    <div className="container mx-auto p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bonjour, {user?.full_name} 👋</h1>
          <p className="text-muted-foreground">Voici ton suivi personnalisé et tes conseils de réussite.</p>
        </div>
        <div className="flex items-center gap-3 bg-card p-3 rounded-lg border shadow-sm">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="font-medium">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Risk Card */}
        <Card className={`md:col-span-1 overflow-hidden border-t-4 ${risk === 2 ? "border-t-red-500" : risk === 1 ? "border-t-amber-500" : "border-t-green-500"}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              Statut Actuel
              {risk === 0 && <CheckCircle2 className="h-5 w-5 text-green-500" />}
              {risk === 1 && <Info className="h-5 w-5 text-amber-500" />}
              {risk === 2 && <AlertCircle className="h-5 w-5 text-red-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-4xl font-black">{riskText}</span>
              <span className="text-muted-foreground text-sm">Niveau de risque</span>
            </div>
            <Progress value={risk === 0 ? 20 : risk === 1 ? 60 : 95} className={`h-3 ${riskColor}`} />
            <p className="text-sm text-muted-foreground italic">
              {risk === 0 ? "Bravo ! Continue sur cette lancée pour sécuriser ton année." : 
               risk === 1 ? "Un petit effort supplémentaire et tu retrouveras une situation stable." :
               "Ne baisse pas les bras, l'administration est là pour t'aider à remonter la pente."}
            </p>
          </CardContent>
        </Card>

        {/* Feedback Section */}
        <Card className="md:col-span-2 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquareQuote className="h-5 w-5 text-primary" />
              Conseils de l'IA EarlyDrop
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestPrediction?.feedback_messages && latestPrediction.feedback_messages.length > 0 ? (
              <div className="space-y-3">
                {latestPrediction.feedback_messages.map((msg: string, i: number) => (
                  <div key={i} className="flex gap-3 p-4 bg-muted/40 rounded-xl border-l-4 border-l-primary animate-in fade-in slide-in-from-left-2 duration-500" style={{ animationDelay: `${i * 150}ms` }}>
                    <Trophy className="h-5 w-5 text-primary shrink-0 mt-1" />
                    <p className="text-sm font-medium leading-relaxed">{msg}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                <Trophy className="h-12 w-12 text-yellow-500 opacity-20" />
                <p className="text-muted-foreground italic">Aucun conseil spécifique pour le moment. Ton profil est exemplaire !</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Quick Stats */}
        <div className="bg-card p-6 rounded-xl border shadow-sm space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm font-medium">Absences</span>
            <div className="p-2 bg-blue-50 rounded-lg"><Calendar className="h-4 w-4 text-blue-600" /></div>
          </div>
          <p className="text-2xl font-bold">{student?.derniere_donnee_academique?.nombre_absences || 0}h</p>
          <p className="text-xs text-muted-foreground">Total du semestre</p>
        </div>

        <div className="bg-card p-6 rounded-xl border shadow-sm space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm font-medium">Note Moyenne</span>
            <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="h-4 w-4 text-green-600" /></div>
          </div>
          <p className="text-2xl font-bold">{student?.derniere_donnee_academique?.notes_controles || 0}/20</p>
          <p className="text-xs text-muted-foreground">Derniers contrôles</p>
        </div>

        <div className="bg-card p-6 rounded-xl border shadow-sm space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm font-medium">Participation</span>
            <div className="p-2 bg-yellow-50 rounded-lg"><Trophy className="h-4 w-4 text-yellow-600" /></div>
          </div>
          <div className="flex gap-1">
            {[1,2,3,4,5].map(s => (
              <Star key={s} className={`h-4 w-4 ${s <= (student?.derniere_donnee_academique?.participation_cours || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Engagement en classe</p>
        </div>

        <div className="bg-card p-6 rounded-xl border shadow-sm space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm font-medium">Retards</span>
            <div className="p-2 bg-red-50 rounded-lg"><AlertCircle className="h-4 w-4 text-red-600" /></div>
          </div>
          <p className="text-2xl font-bold">{student?.derniere_donnee_academique?.retards || 0}</p>
          <p className="text-xs text-muted-foreground">Compteur ponctualité</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Cursus Académique
          </CardTitle>
          <CardDescription>Ton inscription actuelle à l'EMSI</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Filière</p>
              <p className="font-semibold">{student?.filiere}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Promotion</p>
              <p className="font-semibold">{student?.promotion}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">N° Étudiant</p>
              <p className="font-semibold">{student?.numero_etudiant}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Date d'entrée</p>
              <p className="font-semibold">{student?.created_at ? new Date(student.created_at).toLocaleDateString() : 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const Star = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export default StudentDashboard;
