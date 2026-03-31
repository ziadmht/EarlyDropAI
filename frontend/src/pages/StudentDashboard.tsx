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

  const { data: student, isLoading: isStuLoading } = useQuery({
    queryKey: ["me-student"],
    queryFn: () => api.getMeStudent(),
  });

  const { data: latestPrediction, isLoading: isPredLoading } = useQuery({
    queryKey: ["latest-prediction", student?.id],
    queryFn: () => api.getLatestPrediction(student!.id) as Promise<any>,
    enabled: !!student?.id,
  });

  if (isStuLoading || isPredLoading) return <div className="p-8">Chargement de ton espace...</div>;

  const fullName = student ? `${student.prenom} ${student.nom}` : user?.full_name;

  const risk = (latestPrediction as any)?.niveau_risque ?? 0;
  const riskColor = risk === 2 ? "bg-red-500" : risk === 1 ? "bg-amber-500" : "bg-green-500";
  const riskText = risk === 2 ? "CRITIQUE" : risk === 1 ? "ATTENTION" : "STABLE";
  
  // Calcul dynamique du pourcentage basé sur les probabilités réelles
  const calculateDynamicRisk = () => {
    if (!latestPrediction) return 0;
    // Le risque est l'inverse de la probabilité d'être stable
    const probStable = latestPrediction.probabilite_stable ?? 1;
    const riskScore = (1 - probStable) * 100;
    // On arrondit et on assure un minimum de 2% pour l'esthétique
    return Math.max(2, Math.round(riskScore));
  };
  
  const riskPercent = calculateDynamicRisk();

  return (
    <div className="container mx-auto p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-primary">Bonjour, {fullName} 👋</h1>
          <p className="text-lg text-muted-foreground font-medium">Ton analyse de risque EarlyDrop AI</p>
        </div>
        <div className="flex items-center gap-3 bg-secondary/50 p-4 rounded-2xl border shadow-sm">
          <Calendar className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">{new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</span>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        {/* Risk Card - LARGE */}
        <Card className={`md:col-span-5 overflow-hidden border-none shadow-2xl relative bg-gradient-to-br from-card to-muted/30`}>
          <div className={`absolute top-0 left-0 w-full h-2 ${riskColor}`} />
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              Statut de Réussite
              {risk === 0 && <CheckCircle2 className="h-6 w-6 text-green-500" />}
              {risk === 1 && <Info className="h-6 w-6 text-amber-500" />}
              {risk === 2 && <AlertCircle className="h-6 w-6 text-red-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 pt-6">
            <div className="flex flex-col items-center justify-center py-4 space-y-4">
              <div className="relative h-48 w-48 flex items-center justify-center">
                <svg className="h-full w-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-muted/20"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={552.92}
                    strokeDashoffset={552.92 * (1 - riskPercent / 100)}
                    strokeLinecap="round"
                    className={`${risk === 2 ? "text-red-500" : risk === 1 ? "text-amber-500" : "text-green-500"} transition-all duration-1000 ease-out`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black tracking-tighter">{riskPercent}%</span>
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Risque</span>
                </div>
              </div>
              <div className={`px-6 py-2 rounded-full text-white font-black text-xl shadow-lg ${riskColor} animate-pulse`}>
                {riskText}
              </div>
            </div>
            <p className="text-center text-sm font-medium leading-relaxed px-4">
              {risk === 0 ? "Félicitations ! Tes indicateurs sont au vert. Continue ainsi pour garantir ton diplôme." : 
               risk === 1 ? "Attention, certains indicateurs montrent une fragilité. Un petit effort et tout rentrera dans l'ordre." :
               "Situation Critique. L'administration souhaite t'accompagner pour surmonter tes difficultés actuelles."}
            </p>
          </CardContent>
        </Card>

        {/* Feedback Section */}
        <Card className="md:col-span-7 shadow-xl border-none bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl font-bold">
              <MessageSquareQuote className="h-7 w-7 text-primary" />
              Conseils de Réussite (IA)
            </CardTitle>
            <CardDescription className="text-base">Analyse personnalisée de tes derniers résultats</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {latestPrediction?.feedback_messages && latestPrediction.feedback_messages.length > 0 ? (
              <div className="space-y-4">
                {latestPrediction.feedback_messages.map((msg: string, i: number) => (
                  <div key={i} className="flex gap-4 p-5 bg-background rounded-2xl border-l-8 border-l-primary shadow-sm transform hover:scale-[1.02] transition-transform duration-300">
                    <div className="p-2 bg-primary/10 rounded-full h-fit">
                      <Trophy className="h-5 w-5 text-primary shrink-0" />
                    </div>
                    <p className="text-base font-semibold leading-relaxed text-foreground/90">{msg}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                <Trophy className="h-16 w-16 text-yellow-500 animate-bounce" />
                <p className="text-xl font-bold text-muted-foreground">Profil Exemplaire ! Aucun risque détecté.</p>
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
