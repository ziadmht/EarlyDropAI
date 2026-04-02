import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { GraduationCap, AlertTriangle, CheckCircle, Info, ArrowRight, Mail, MessageSquare, Calendar, Clock, User, Bell, ChevronRight, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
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
    // Always show RDV confirmations or messages regarding their children
    if (msg.type_alerte === 'RDV') return true;
    
    // Show messages if they concern one of the parent's children
    if (msg.etudiant_id && enfants.some(e => e.id === msg.etudiant_id)) return true;

    // Fallback: check if parent sent a RDV request to this teacher
    return alertes?.some((sent: any) => sent.expediteur_id === (currentUser as any)?.id && sent.type_alerte === 'RDV' && sent.destinataire_id === msg.expediteur_id);
  });

  // Confirmed upcoming appointments
  const upcomingRDVs = alertes?.filter((alerte: any) => 
    alerte.destinataire_id === (currentUser as any)?.id && 
    alerte.date_rdv && 
    !alerte.traite
  ).sort((a: any, b: any) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime()) || [];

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
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-black text-green-800 border border-green-200 uppercase tracking-tighter">
            Stable <CheckCircle className="ml-1 h-3 w-3" />
          </span>
        );
      case 1:
        return (
          <span className="inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-black text-orange-800 border border-orange-200 uppercase tracking-tighter">
            Attention <Info className="ml-1 h-3 w-3" />
          </span>
        );
      case 2:
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-black text-red-800 border border-red-200 uppercase tracking-tighter">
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

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-lg font-black uppercase tracking-widest text-primary animate-pulse">Chargement EMSI...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header Premium */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto py-4 px-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-white font-black shadow-lg shadow-primary/20">E</div>
              <h1 className="text-xl font-black text-foreground tracking-tighter uppercase">Portail Parent</h1>
            </div>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">EMSI • Système de Réussite Scolaire</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-black uppercase tracking-tight">{(currentUser as any)?.full_name}</span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Parent Connecté</span>
            </div>
            <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center border-2 border-primary/20">
              <User className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-8 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* Mes Enfants Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  Mes Enfants ({enfants.length})
                </h2>
              </div>
              
              {enfants.length === 0 ? (
                <div className="rounded-[2.5rem] border-4 border-dashed border-slate-200 bg-white p-12 text-center shadow-inner">
                  <GraduationCap className="mx-auto h-16 w-16 text-slate-300 mb-6" />
                  <h3 className="text-xl font-black uppercase tracking-tight">Aucun enfant lié</h3>
                  <p className="text-muted-foreground mt-2 max-w-md mx-auto text-sm font-medium">
                    Contactez l'administration pour synchroniser vos données parentales.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {enfants.map((enfant) => (
                    <div key={enfant.id} className="group relative bg-white rounded-[2rem] border-2 border-slate-100 shadow-sm hover:shadow-2xl hover:border-primary/20 transition-all duration-500 overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 p-6">
                        {enfant.derniere_prediction && getRiskBadge(enfant.derniere_prediction.niveau_risque)}
                      </div>
                      
                      <div className="p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="h-14 w-14 bg-slate-50 rounded-2xl flex items-center justify-center border-2 border-slate-100 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                            <GraduationCap className="h-7 w-7 text-slate-400 group-hover:text-primary transition-colors" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-black text-foreground tracking-tight leading-none mb-1">
                              {enfant.prenom} {enfant.nom}
                            </h3>
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                              {enfant.filiere}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Promotion</p>
                            <p className="text-xs font-bold text-slate-700">{enfant.promotion}</p>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Analyse AI</p>
                            <p className="text-xs font-bold text-slate-700">
                              {enfant.derniere_prediction
                                ? new Date(enfant.derniere_prediction.date_prediction).toLocaleDateString('fr-FR', {month: 'short', day: 'numeric'})
                                : "N/A"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3">
                          <Link
                            to={`/students/${enfant.id}`}
                            className="flex items-center justify-between w-full bg-slate-900 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary transition-all shadow-lg shadow-slate-200"
                          >
                            Détails de Réussite
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <Button
                              variant="outline"
                              className="h-12 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest hover:bg-primary/5 hover:border-primary/30"
                              onClick={() => {
                                setSelectedEnfant(enfant);
                                setIsAlerteModalOpen(true);
                              }}
                            >
                              <MessageSquare className="h-4 w-4 mr-2 text-primary" /> Message
                            </Button>
                            <Button
                              variant="outline"
                              className="h-12 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest hover:bg-primary/5 hover:border-primary/30"
                              onClick={() => {
                                const subject = encodeURIComponent(`Urgent - Parent de ${enfant.prenom} ${enfant.nom}`);
                                window.location.href = `mailto:admin@emsi.ma?subject=${subject}`;
                              }}
                            >
                              <Mail className="h-4 w-4 mr-2 text-primary" /> Admin
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Inbox Section Improved */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  Boîte de Réception ({validMessages.length})
                </h2>
                {validMessages.length > 0 && (
                   <span className="text-[10px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-widest border border-primary/20">
                    {validMessages.filter(m => !m.est_lu).length} non lus
                   </span>
                )}
              </div>

              {validMessages.length === 0 ? (
                <div className="rounded-[2.5rem] bg-white border-2 border-slate-100 p-16 text-center shadow-sm">
                  <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Bell className="h-10 w-10 text-slate-200" />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight">Aucun message</h3>
                  <p className="text-muted-foreground mt-2 text-sm font-medium">
                    Vos échanges avec l'équipe pédagogique apparaîtront ici.
                  </p>
                </div>
              ) : (
                <div className="bg-white rounded-[2.5rem] border-2 border-slate-100 overflow-hidden shadow-sm">
                  <div className="divide-y divide-slate-50">
                    {validMessages.map((msg) => (
                      <div 
                        key={msg.id} 
                        className={`group relative p-8 transition-all duration-300 hover:bg-slate-50/80 cursor-default ${
                          !msg.est_lu ? "bg-primary/[0.02]" : ""
                        }`}
                        onClick={() => !msg.est_lu && markReadMutation.mutate(msg.id)}
                      >
                        {!msg.est_lu && (
                          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-r-full" />
                        )}

                        <div className="flex flex-col md:flex-row md:items-start gap-6">
                          {/* Message Icon/Type */}
                          <div className={`hidden sm:flex h-12 w-12 rounded-2xl items-center justify-center shrink-0 shadow-sm border ${
                            msg.type_alerte === 'URGENT' ? "bg-red-500 border-red-600 text-white" :
                            msg.type_alerte === 'RDV' ? "bg-blue-500 border-blue-600 text-white" :
                            "bg-slate-800 border-slate-900 text-white"
                          }`}>
                            {msg.type_alerte === 'URGENT' ? <AlertTriangle className="h-5 w-5" /> :
                             msg.type_alerte === 'RDV' ? <Calendar className="h-5 w-5" /> :
                             <Info className="h-5 w-5" />}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest border ${
                                  msg.type_alerte === 'URGENT' ? "bg-red-50 text-red-600 border-red-100" :
                                  msg.type_alerte === 'RDV' ? "bg-blue-50 text-blue-600 border-blue-100" :
                                  "bg-slate-100 text-slate-600 border-slate-200"
                                }`}>
                                  {msg.type_alerte}
                                </span>
                                {msg.etudiant_id && (
                                  <span className="text-[9px] font-black bg-slate-900 text-white px-2 py-0.5 rounded-md uppercase tracking-widest">
                                    Enfant: {enfants?.find(e => e.id === msg.etudiant_id)?.prenom}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                {new Date(msg.created_at).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'})}
                              </span>
                            </div>

                            <h3 className={`text-lg font-black tracking-tight mb-2 uppercase group-hover:text-primary transition-colors ${!msg.est_lu ? "text-slate-900" : "text-slate-500"}`}>
                              {msg.titre}
                            </h3>
                            
                            <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
                              {msg.message}
                            </p>

                            <div className="flex items-center justify-between mt-6">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-black text-slate-500 border border-slate-200">
                                  {profs?.find(p => p.user_id === msg.expediteur_id)?.nom?.charAt(0)}
                                </div>
                                <span className="text-xs font-bold text-slate-500">
                                  Prof. {profs?.find(p => p.user_id === msg.expediteur_id)?.nom} {profs?.find(p => p.user_id === msg.expediteur_id)?.prenom}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {!msg.est_lu && (
                                  <span className="h-2 w-2 bg-primary rounded-full animate-pulse mr-2" />
                                )}
                                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-all group-hover:translate-x-1" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Agenda Premium Section */}
            <section className="sticky top-28">
              <div className="bg-white rounded-[2.5rem] border-2 border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50">
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    Agenda RDV
                  </h2>
                </div>
                
                <div className="p-8 space-y-6">
                  {upcomingRDVs.length === 0 ? (
                    <div className="py-10 text-center space-y-4">
                      <div className="h-16 w-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto border-2 border-dashed border-slate-100">
                        <Clock className="h-8 w-8 text-slate-200" />
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Aucun RDV à venir</p>
                    </div>
                  ) : (
                    upcomingRDVs.map((rdv: any) => (
                      <div key={rdv.id} className="group relative bg-emerald-50/50 rounded-3xl border-2 border-emerald-100 p-6 transition-all duration-300 hover:bg-emerald-50 hover:border-emerald-200">
                        <div className="flex items-center gap-4 mb-5">
                          <div className="h-12 w-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                            <Calendar className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-0.5">Rendez-vous EMSI</p>
                            <p className="text-sm font-black text-emerald-950 capitalize">
                              {new Date(rdv.date_rdv).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center gap-3 text-emerald-900/60">
                            <div className="h-8 w-8 rounded-xl bg-white flex items-center justify-center border border-emerald-100">
                              <Clock className="h-4 w-4 text-emerald-500" />
                            </div>
                            <span className="text-base font-black tracking-tight">
                              {new Date(rdv.date_rdv).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-emerald-900/60">
                            <div className="h-8 w-8 rounded-xl bg-white flex items-center justify-center border border-emerald-100">
                              <User className="h-4 w-4 text-emerald-500" />
                            </div>
                            <span className="text-xs font-bold">
                              Prof. {profs?.find(p => p.user_id === rdv.expediteur_id)?.nom}
                            </span>
                          </div>
                        </div>

                        <Button
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-100 active:scale-95 transition-all"
                          onClick={() => markTraiteMutation.mutate(rdv.id)}
                          disabled={markTraiteMutation.isPending}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" /> Clôturer le RDV
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Support Card */}
              <div className="mt-8 bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                  <Mail className="h-20 w-20" />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight mb-2">Besoin d'aide ?</h3>
                <p className="text-slate-400 text-xs font-medium leading-relaxed mb-6">
                  Des questions sur le parcours de votre enfant ? Notre support est disponible.
                </p>
                <Button className="w-full bg-white text-slate-900 h-12 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-100 transition-all">
                  Ouvrir un Ticket
                </Button>
              </div>
            </section>

          </div>
        </div>
      </div>

      {/* Modal Contact Enseignant Premium */}
      <Dialog open={isAlerteModalOpen} onOpenChange={setIsAlerteModalOpen}>
        <DialogContent className="sm:max-w-[550px] rounded-[3rem] border-8 border-slate-50 p-10 bg-white">
          <DialogHeader className="mb-8">
            <div className="h-16 w-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center mb-6 border-2 border-primary/20">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tighter uppercase leading-none mb-2">
              Contacter le Professeur
            </DialogTitle>
            <p className="text-sm font-medium text-slate-400">Demande directe pour {selectedEnfant?.prenom}</p>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-slate-400 ml-1">Enseignant</Label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                  <User className="h-5 w-5" />
                </div>
                <select
                  className="flex h-16 w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 pl-12 pr-4 text-sm font-bold tracking-tight focus:bg-white focus:border-primary/40 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
                  value={selectedProfId}
                  onChange={(e) => setSelectedProfId(e.target.value)}
                >
                  <option value="">Choisir un enseignant...</option>
                  {profs?.map((p: any) => (
                    <option key={p.id} value={p.user_id}>{p.nom} {p.prenom} ({p.matiere})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-slate-400 ml-1">Urgence / Type</Label>
              <div className="flex gap-3">
                {['RDV', 'INFO', 'URGENT'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`flex-1 h-12 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${
                      alerteData.type === t 
                        ? "bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200 scale-105" 
                        : "bg-white text-slate-400 border-slate-100 hover:border-slate-300"
                    }`}
                    onClick={() => setAlerteData({...alerteData, type: t})}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-slate-400 ml-1">Objet du message</Label>
              <Input
                placeholder="Ex: Difficultés en mathématiques"
                value={alerteData.titre}
                onChange={(e) => setAlerteData({...alerteData, titre: e.target.value})}
                className="rounded-2xl border-2 border-slate-100 p-6 h-16 font-bold tracking-tight bg-slate-50/50 focus:bg-white focus:border-primary/40 transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-slate-400 ml-1">Votre message</Label>
              <Textarea
                placeholder="Détaillez votre demande pour une meilleure prise en charge..."
                className="min-h-[160px] rounded-3xl border-2 border-slate-100 p-6 font-bold tracking-tight leading-relaxed bg-slate-50/50 focus:bg-white focus:border-primary/40 transition-all resize-none"
                value={alerteData.message}
                onChange={(e) => setAlerteData({...alerteData, message: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="mt-10">
            <Button 
              onClick={handleSendAlerte} 
              className="w-full h-16 rounded-2xl font-black text-xs uppercase tracking-[0.2em] bg-primary hover:bg-slate-900 text-white shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-300"
            >
              Envoyer la Demande
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
