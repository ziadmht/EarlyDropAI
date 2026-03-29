import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { GraduationCap, AlertTriangle, CheckCircle, Info, ArrowRight, Mail, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";

export default function ParentDashboard() {
  const [enfants, setEnfants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAlerteModalOpen, setIsAlerteModalOpen] = useState(false);
  const [selectedEnfant, setSelectedEnfant] = useState<any>(null);
  const [alerteData, setAlerteData] = useState({ titre: "", message: "", type: "RDV" });

  const { data: profs } = useQuery({
    queryKey: ["all-profs-public"],
    queryFn: () => api.getEnseignants(),
  });

  const [selectedProfId, setSelectedProfId] = useState<string>("");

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

  const handleSendAlerte = async () => {
    if (!selectedProfId || !alerteData.titre || !alerteData.message) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    try {
      await api.sendAlerte({
        destinataire_id: parseInt(selectedProfId),
        etudiant_id: selectedEnfant?.id,
        titre: alerteData.titre,
        message: alerteData.message,
        type_alerte: alerteData.type
      });
      toast.success("Message envoyé au professeur !");
      setIsAlerteModalOpen(false);
      setAlerteData({ titre: "", message: "", type: "RDV" });
    } catch (error) {
      toast.error("Erreur lors de l'envoi");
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
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Espace Parent EMSI</h1>
        <p className="text-muted-foreground mt-1 text-sm">Suivez la progression et communiquez avec les enseignants.</p>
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
            <div key={enfant.id} className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col group">
              <div className="bg-muted/30 p-5 border-b border-border group-hover:bg-primary/5 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  {enfant.derniere_prediction && getRiskBadge(enfant.derniere_prediction.niveau_risque)}
                </div>
                <h3 className="mt-4 text-xl font-black text-card-foreground capitalize tracking-tight">
                  {enfant.prenom} {enfant.nom}
                </h3>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{enfant.filiere} • {enfant.promotion}</p>
              </div>
              
              <div className="p-6 flex-1 flex flex-col gap-5">
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground uppercase tracking-tighter">N° Étudiant</span>
                    <span className="font-mono text-foreground font-bold">{enfant.numero_etudiant}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground uppercase tracking-tighter">Dernière analyse AI</span>
                    <span className="text-foreground font-bold">
                      {enfant.derniere_prediction 
                        ? new Date(enfant.derniere_prediction.date_prediction).toLocaleDateString()
                        : "Aucune donnée"}
                    </span>
                  </div>
                </div>

                <div className="mt-auto space-y-3 pt-4 border-t border-dashed border-border">
                  <Link 
                    to={`/students/${enfant.id}`}
                    className="flex items-center justify-center w-full gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-md shadow-primary/10 group/btn"
                  >
                    Rapport de Réussite
                    <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="outline"
                      className="text-[10px] font-black uppercase tracking-tighter h-10 border-2"
                      onClick={() => {
                        setSelectedEnfant(enfant);
                        setIsAlerteModalOpen(true);
                      }}
                    >
                      <MessageSquare className="h-3 w-3 mr-1" /> Message Prof
                    </Button>
                    <Button 
                      variant="outline"
                      className="text-[10px] font-black uppercase tracking-tighter h-10 border-2"
                      onClick={() => {
                        const subject = encodeURIComponent(`Demande de RDV Administration - ${enfant.prenom} ${enfant.nom}`);
                        window.location.href = `mailto:admin@emsi.ma?subject=${subject}`;
                      }}
                    >
                      <Mail className="h-3 w-3 mr-1" /> RDV Admin
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Envoi Message/Alerte */}
      <Dialog open={isAlerteModalOpen} onOpenChange={setIsAlerteModalOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              Contacter un Enseignant
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Enseignant Destinataire</Label>
              <select 
                className="flex h-12 w-full rounded-xl border-2 border-input bg-background px-3 py-2 text-sm font-semibold ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={selectedProfId}
                onChange={(e) => setSelectedProfId(e.target.value)}
              >
                <option value="">Sélectionner un professeur...</option>
                {profs?.map((p: any) => (
                  <option key={p.id} value={p.user_id}>{p.nom} {p.prenom} ({p.matiere})</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Type de message</Label>
              <div className="flex gap-2">
                {['RDV', 'INFO', 'URGENT'].map((t) => (
                  <Button 
                    key={t}
                    variant={alerteData.type === t ? "default" : "outline"}
                    className="flex-1 text-[10px] font-black h-8 rounded-lg"
                    onClick={() => setAlerteData({...alerteData, type: t})}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Objet</Label>
              <Input 
                placeholder="Ex: Demande de rendez-vous" 
                value={alerteData.titre}
                onChange={(e) => setAlerteData({...alerteData, titre: e.target.value})}
                className="rounded-xl border-2 p-4 h-12 font-semibold"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Message</Label>
              <Textarea 
                placeholder="Décrivez l'objet de votre demande..." 
                className="min-h-[120px] rounded-xl border-2 p-4 font-semibold leading-relaxed"
                value={alerteData.message}
                onChange={(e) => setAlerteData({...alerteData, message: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSendAlerte} className="w-full h-12 rounded-xl font-black text-lg shadow-lg shadow-primary/20">
              Envoyer le message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
