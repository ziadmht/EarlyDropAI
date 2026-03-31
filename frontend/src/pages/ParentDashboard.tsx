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
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function ParentDashboard() {
  const [enfants, setEnfants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAlerteModalOpen, setIsAlerteModalOpen] = useState(false);
  const [selectedEnfant, setSelectedEnfant] = useState<any>(null);
  const [alerteData, setAlerteData] = useState({ titre: "", message: "", type: "RDV" });
  const [selectedProfId, setSelectedProfId] = useState<string>("");

  const { data: profs } = useQuery({
    queryKey: ["all-profs-public"],
    queryFn: () => api.getEnseignants(),
  });

  const { data: currentUser } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.getMe(),
  });

  const { data: alertes } = useQuery({
    queryKey: ["alertes"],
    queryFn: () => api.getAlertes(),
  });

  const queryClient = useQueryClient();

  const markReadMutation = useMutation({
    mutationFn: (id: number) => api.markAlerteRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
    },
  });

  const markTraiteMutation = useMutation({
    mutationFn: (id: number) => api.markAlerteTraite(id, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
      toast.success("RDV marqué comme terminé");
    },
  });

  // Filter messages: only show messages from teachers if parent sent a RDV request to that teacher
  // OR if it's a RDV confirmation from teacher
  const receivedMessages = alertes?.filter((alerte: any) =>
    alerte.destinataire_id === (currentUser as any)?.id && !alerte.traite
  ) || [];
  const validMessages = receivedMessages.filter((msg: any) => {
    // Always show RDV confirmations from teachers
    if (msg.type_alerte === 'RDV') return true;

    // For other messages, check if parent sent a RDV request to this teacher
    return alertes?.some((sent: any) => sent.expediteur_id === (currentUser as any)?.id && sent.type_alerte === 'RDV' && sent.destinataire_id === msg.expediteur_id);
  });

  // Debug logs
  console.log('Current user ID:', (currentUser as any)?.id);
  console.log('All alertes:', alertes);
  console.log('Received messages (before filter):', alertes?.filter((alerte: any) => alerte.destinataire_id === (currentUser as any)?.id));
  console.log('Received messages (after traite filter):', receivedMessages);
  console.log('Valid messages:', validMessages);

  useEffect(() => {
    fetchEnfants();
  }, []);

  const fetchEnfants = async () => {
    try {
      const data = await api.getMesEnfants() as any[];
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

      {/* Section Messages */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-primary" />
          Messages reçus ({validMessages.length})
        </h2>
        {validMessages.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/80 p-8 text-center">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">Aucun message</h3>
            <p className="text-gray-600 mt-2">
              Envoyez une demande de RDV à un enseignant pour recevoir ses réponses ici.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {validMessages.map((msg) => (
              <div 
                key={msg.id} 
                className={`group relative p-6 rounded-3xl border-2 shadow-lg transition-all duration-250 hover:-translate-y-0.5 hover:shadow-xl ${
                  msg.est_lu ? "bg-card border-border" : 
                  msg.type_alerte === 'RDV' ? "bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border-blue-300" :
                  msg.type_alerte === 'URGENT' ? "bg-gradient-to-r from-rose-50 via-red-50 to-orange-50 border-red-300" : 
                  "bg-card border-border"
                }`}
              >
                {/* Indicateur de message non lu */}
                {!msg.est_lu && (
                  <span className="absolute top-4 right-4 h-3 w-3 bg-primary rounded-full animate-pulse shadow-sm" />
                )}

                {/* En-tête du message */}
                <div className="flex items-start gap-4 mb-4">
                  <div className={`p-3 rounded-xl shadow-sm ${
                    msg.type_alerte === 'RDV' ? "bg-blue-100 text-blue-700" :
                    msg.type_alerte === 'URGENT' ? "bg-red-100 text-red-700" :
                    "bg-primary/10 text-primary"
                  }`}>
                    {msg.type_alerte === 'RDV' && <MessageSquare className="h-5 w-5" />}
                    {msg.type_alerte === 'URGENT' && <AlertTriangle className="h-5 w-5" />}
                    {msg.type_alerte === 'INFO' && <Info className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-md bg-muted text-muted-foreground">
                        {msg.type_alerte}
                      </span>
                      {msg.etudiant_id && (
                        <span className="text-xs px-2 py-1 rounded-md bg-amber-100 text-amber-800 font-medium">
                          Concernant: {enfants?.find(e => e.id === msg.etudiant_id)?.prenom} {enfants?.find(e => e.id === msg.etudiant_id)?.nom}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg leading-tight mb-2 text-foreground">{msg.titre}</h3>
                    <p className="text-sm text-muted-foreground">
                      De: {profs?.find(p => p.user_id === msg.expediteur_id)?.nom} {profs?.find(p => p.user_id === msg.expediteur_id)?.prenom}
                    </p>
                  </div>
                </div>

                {/* Contenu du message */}
                <div className="mb-4">
                  <p className="text-foreground leading-relaxed mb-4">{msg.message}</p>
                  
                  {msg.date_rdv && (
                    <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-4 rounded-xl border border-emerald-200 shadow-sm">
                      <p className="text-sm font-bold text-emerald-800 uppercase mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Rendez-vous confirmé
                      </p>
                      <p className="text-base font-semibold text-emerald-900">
                        {new Date(msg.date_rdv).toLocaleString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-border/50">
                  <span className="text-xs text-muted-foreground font-mono">
                    {new Date(msg.created_at).toLocaleDateString('fr-FR')}
                  </span>
                  <div className="flex gap-2">
                    {msg.date_rdv && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markTraiteMutation.mutate(msg.id)}
                        disabled={markTraiteMutation.isPending}
                        className="h-8 text-xs px-3 bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300 transition-colors"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        RDV terminé
                      </Button>
                    )}
                    {!msg.est_lu && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => markReadMutation.mutate(msg.id)}
                        disabled={markReadMutation.isPending}
                        className="h-8 text-xs px-3"
                      >
                        Marquer comme lu
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
