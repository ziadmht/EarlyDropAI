import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Student, Prediction } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  Users, 
  GraduationCap, 
  AlertTriangle, 
  CheckCircle, 
  UserPlus, 
  Mail, 
  Phone,
  Star,
  MessageSquare,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Calendar
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

const TeacherDashboard = () => {
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isSaisieOpen, setIsSaisieOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [parentContact, setParentContact] = useState<any>(null);
  const [filterTraite, setFilterTraite] = useState<boolean | null>(null); // null = tous, false = non traités, true = traités
  const [replyToAlerte, setReplyToAlerte] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [rdvModalOpen, setRdvModalOpen] = useState(false);
  const [selectedRdvAlerte, setSelectedRdvAlerte] = useState<any>(null);
  const [rdvDateTime, setRdvDateTime] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Form state
  const [absences, setAbsences] = useState(0);
  const [retards, setRetards] = useState(0);
  const [note, setNote] = useState(10);
  const [participation, setParticipation] = useState(3);

  const { data: students, isLoading } = useQuery({
    queryKey: ["teacher-students"],
    queryFn: () => api.getTeacherStudents() as Promise<Student[]>,
  });

  const filteredStudents = students?.filter((student: Student) => {
    const query = studentSearch.trim().toLowerCase();
    if (!query) return true;
    const fullName = `${student.nom} ${student.prenom}`.toLowerCase();
    return (
      student.nom.toLowerCase().includes(query) ||
      student.prenom.toLowerCase().includes(query) ||
      fullName.includes(query) ||
      student.numero_etudiant?.toString().includes(query)
    );
  });

  const { data: alertes } = useQuery({
    queryKey: ["alertes"],
    queryFn: () => api.getAlertes(),
  });

  const saisieMutation = useMutation({
    mutationFn: (data: any) => api.saisirDonnees(data) as Promise<any>,
    onSuccess: (res) => {
      toast.success(`Données enregistrées ! Nouveau risque détecté : ${res.risque}`);
      setIsSaisieOpen(false);
      queryClient.invalidateQueries({ queryKey: ["teacher-students"] });
    },
    onError: (err: any) => {
      toast.error("Erreur: " + err.message);
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => api.markAlerteRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
    }
  });

  const markTraiteMutation = useMutation({
    mutationFn: ({ id, traite }: { id: number; traite: boolean }) => api.markAlerteTraite(id, traite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
    }
  });

  const replyMutation = useMutation({
    mutationFn: (data: any) => api.sendAlerte(data),
    onSuccess: () => {
      toast.success("Réponse envoyée !");
      setReplyToAlerte(null);
      setReplyMessage("");
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
    },
    onError: (err: any) => {
      toast.error("Erreur lors de l'envoi de la réponse");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteAlerte(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
      toast.success("Message supprimé");
    },
    onError: (err: any) => {
      toast.error("Erreur lors de la suppression");
    }
  });

  const rdvMutation = useMutation({
    mutationFn: ({ id, dateRdv }: { id: number; dateRdv: string }) => api.updateAlerteRdv(id, dateRdv),
    onSuccess: () => {
      toast.success("Rendez-vous défini !");
      setRdvModalOpen(false);
      setRdvDateTime("");
      setSelectedRdvAlerte(null);
      queryClient.invalidateQueries({ queryKey: ["alertes"] });
    },
    onError: (err: any) => {
      toast.error("Erreur lors de la définition du RDV");
    }
  });

  const handleSaisie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    saisieMutation.mutate({
      etudiant_id: selectedStudent.id,
      semestre: 1,
      nombre_absences: absences,
      retards: retards,
      notes_controles: note,
      participation_cours: participation,
      module: "Informatique",
    });
  };

  const openContact = async (studentId: number) => {
    try {
      const contact = await api.getParentContact(studentId);
      setParentContact(contact);
      setIsContactOpen(true);
    } catch (err) {
      toast.error("Impossible de récupérer les contacts parents");
    }
  };

  const handleReply = (alerte: any) => {
    setReplyToAlerte(alerte);
    setReplyMessage(`Réponse à "${alerte.titre}" :\n\n`);
  };

  const sendReply = () => {
    if (!replyToAlerte || !replyMessage.trim()) return;

    console.log('Reply to alerte:', replyToAlerte);
    console.log('Etudiant ID:', replyToAlerte.etudiant_id);

    replyMutation.mutate({
      destinataire_id: replyToAlerte.expediteur_id,
      etudiant_id: replyToAlerte.etudiant_id,
      titre: `Re: ${replyToAlerte.titre}`,
      message: replyMessage,
      type_alerte: "INFO"
    });
  };

  if (isLoading) return <div className="p-8">Chargement...</div>;

  return (
    <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Portail Enseignant</h1>
          <p className="text-muted-foreground">Gérez vos classes et alimentez l'IA de suivi.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Colonne gauche : Étudiants */}
        <div className="md:col-span-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider">Rechercher un étudiant</Label>
            <Input
              placeholder="Nom, prénom ou numéro étudiant..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
            />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {filteredStudents?.length === 0 ? (
              <div className="md:col-span-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                <p className="text-sm text-muted-foreground">Aucun étudiant ne correspond à votre recherche.</p>
              </div>
            ) : null}
            {filteredStudents?.map((student: Student) => (
              <Card key={student.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader className="bg-muted/50 pb-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{student.nom} {student.prenom}</CardTitle>
                      <CardDescription className="text-xs">{student.numero_etudiant} - {student.promotion}</CardDescription>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] font-bold ${
                      student.derniere_prediction?.niveau_risque === 2 ? "bg-red-100 text-red-700" :
                      student.derniere_prediction?.niveau_risque === 1 ? "bg-amber-100 text-amber-700" :
                      "bg-green-100 text-green-700"
                    }`}>
                      {student.derniere_prediction?.niveau_risque === 2 ? "CRITICAL" :
                       student.derniere_prediction?.niveau_risque === 1 ? "WARNING" : "STABLE"}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Absences</span>
                      <span className="font-semibold">{student.derniere_donnee_academique?.nombre_absences || 0}h</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">Note moyenne</span>
                      <span className="font-semibold">{student.derniere_donnee_academique?.notes_controles || 0}/20</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 text-xs"
                      onClick={() => {
                        setSelectedStudent(student);
                        setAbsences(student.derniere_donnee_academique?.nombre_absences || 0);
                        setRetards(student.derniere_donnee_academique?.retards || 0);
                        setNote(student.derniere_donnee_academique?.notes_controles || 10);
                        setParticipation(student.derniere_donnee_academique?.participation_cours || 3);
                        setIsSaisieOpen(true);
                      }}
                    >
                      Saisie Académique
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="text-blue-600"
                      onClick={() => openContact(student.id)}
                    >
                      <Mail className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Colonne droite : Alertes et Messages */}
        <div className="md:col-span-4 space-y-6">
          <Card className="border-primary/20 shadow-lg sticky top-6">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Alertes & RDV
              </CardTitle>
              <CardDescription>
                Messages des parents et de l'administration
                {filterTraite !== null && (
                  <span className="ml-2 text-xs font-medium">
                    ({alertes?.filter(alerte => alerte.traite === filterTraite).length || 0})
                  </span>
                )}
              </CardDescription>
              
              {/* Filtres */}
              <div className="flex gap-2 pt-2">
                <Button 
                  variant={filterTraite === null ? "default" : "outline"} 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setFilterTraite(null)}
                >
                  Tous
                </Button>
                <Button 
                  variant={filterTraite === false ? "default" : "outline"} 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setFilterTraite(false)}
                >
                  En cours
                </Button>
                <Button 
                  variant={filterTraite === true ? "default" : "outline"} 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setFilterTraite(true)}
                >
                  Traités
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {alertes
                  ?.filter(alerte => filterTraite === null || alerte.traite === filterTraite)
                  .map((alerte: any, index: number) => (
                  <div 
                    key={`${alerte.id}-${index}`} 
                    className={`group relative p-4 rounded-2xl border-2 shadow-sm transition-all duration-200 hover:shadow-md ${
                      alerte.traite ? "bg-green-50/80 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50" : 
                      alerte.est_lu ? "bg-card border-border" : 
                      alerte.type_alerte === 'RDV' ? "bg-blue-50/80 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50" :
                      alerte.type_alerte === 'CRITICAL' ? "bg-red-50/80 border-red-200 bg-gradient-to-r from-red-50 to-rose-50" : 
                      "bg-card border-border"
                    }`}
                  >
                    {/* Indicateurs de statut */}
                    <div className="absolute top-3 right-3 flex gap-1">
                      {!alerte.est_lu && (
                        <span className="h-3 w-3 bg-primary rounded-full animate-pulse shadow-sm" />
                      )}
                      {alerte.traite && (
                        <span className="h-3 w-3 bg-green-500 rounded-full shadow-sm" title="Traité" />
                      )}
                    </div>

                    {/* En-tête du message */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`p-2 rounded-xl shadow-sm ${
                        alerte.type_alerte === 'RDV' ? "bg-blue-100 text-blue-700" :
                        alerte.type_alerte === 'CRITICAL' ? "bg-red-100 text-red-700" :
                        "bg-primary/10 text-primary"
                      }`}>
                        {alerte.type_alerte === 'RDV' && <CalendarCheck className="h-4 w-4" />}
                        {alerte.type_alerte === 'CRITICAL' && <AlertTriangle className="h-4 w-4" />}
                        {alerte.type_alerte === 'INFO' && <MessageSquare className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-black uppercase tracking-widest px-2 py-1 rounded-md bg-muted text-muted-foreground">
                            {alerte.type_alerte}
                          </span>
                          {alerte.etudiant_id && (
                            <span className="text-xs px-2 py-1 rounded-md bg-amber-100 text-amber-800 font-medium">
                              Étudiant concerné
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-base leading-tight mb-2 text-foreground">{alerte.titre}</h4>
                      </div>
                    </div>

                    {/* Contenu du message */}
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">{alerte.message}</p>
                      
                      {alerte.type_alerte === 'RDV' && alerte.expediteur_email && (
                        <div className="bg-white/60 p-3 rounded-xl border border-blue-100 shadow-sm">
                          <p className="text-xs font-bold text-blue-800 uppercase mb-2 flex items-center gap-2">
                            <Mail className="h-3 w-3" />
                            Contact Parent
                          </p>
                          <div className="space-y-1">
                            <a href={`mailto:${alerte.expediteur_email}`} className="text-xs flex items-center gap-2 text-primary hover:text-primary/80 transition-colors">
                              <Mail className="h-3 w-3" /> {alerte.expediteur_email}
                            </a>
                            {alerte.expediteur_telephone && (
                              <p className="text-xs flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-3 w-3" /> {alerte.expediteur_telephone}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {alerte.date_rdv && (
                        <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-3 rounded-xl border border-emerald-200 shadow-sm mt-3">
                          <p className="text-xs font-bold text-emerald-800 uppercase mb-1 flex items-center gap-2">
                            <CalendarCheck className="h-3 w-3" />
                            Rendez-vous confirmé
                          </p>
                          <p className="text-sm font-semibold text-emerald-900">
                            {new Date(alerte.date_rdv).toLocaleString('fr-FR', {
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
                    <div className="flex justify-between items-center pt-3 border-t border-border/50">
                      <span className="text-xs text-muted-foreground font-mono">
                        {new Date(alerte.created_at).toLocaleDateString('fr-FR')}
                      </span>
                      <div className="flex gap-1">
                        {alerte.type_alerte === 'RDV' && !alerte.date_rdv && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 text-xs px-3 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors" 
                            onClick={() => {
                              setSelectedRdvAlerte(alerte);
                              setRdvModalOpen(true);
                            }}
                          >
                            <Calendar className="h-3 w-3 mr-1" />
                            Définir RDV
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-xs px-3 text-primary hover:bg-primary/10 transition-colors" 
                          onClick={() => handleReply(alerte)}
                        >
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Répondre
                        </Button>
                        {!alerte.traite && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-xs px-3 text-green-600 hover:bg-green-50 hover:text-green-700 transition-colors" 
                            onClick={() => markTraiteMutation.mutate({ id: alerte.id, traite: true })}
                            disabled={markTraiteMutation.isPending}
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Traité
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-xs px-3 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors" 
                          onClick={() => {
                            if (confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) {
                              deleteMutation.mutate(alerte.id);
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          🗑️
                        </Button>
                        {!alerte.est_lu && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-xs px-3" 
                            onClick={() => markReadMutation.mutate(alerte.id)}
                            disabled={markReadMutation.isPending}
                          >
                            Marquer lu
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {(!alertes || alertes.length === 0) && (
                  <div className="text-center py-10">
                    <MessageSquare className="h-10 w-10 text-muted/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Aucun message pour le moment.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Saisie */}
      <Dialog open={isSaisieOpen} onOpenChange={setIsSaisieOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Saisie Académique - {selectedStudent?.nom}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaisie} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Absences (Heures)</Label>
                <Input 
                  type="number" 
                  value={absences} 
                  onChange={(e) => setAbsences(parseInt(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label>Retards (Nombre)</Label>
                <Input 
                  type="number" 
                  value={retards} 
                  onChange={(e) => setRetards(parseInt(e.target.value))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Note Contrôle (sur 20)</Label>
              <Input 
                type="number" 
                step="0.25"
                max="20"
                value={note} 
                onChange={(e) => setNote(parseFloat(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Participation ({participation} étoiles)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-6 w-6 cursor-pointer ${s <= participation ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                    onClick={() => setParticipation(s)}
                  />
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={saisieMutation.isPending}>
                {saisieMutation.isPending ? "Calcul IA..." : "Enregistrer & Prédire"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Réponse */}
      <Dialog open={!!replyToAlerte} onOpenChange={() => setReplyToAlerte(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Répondre au message</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Réponse à : "{replyToAlerte?.titre}"
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Message de réponse</Label>
              <Textarea
                placeholder="Tapez votre réponse..."
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyToAlerte(null)}>
              Annuler
            </Button>
            <Button onClick={sendReply} disabled={replyMutation.isPending || !replyMessage.trim()}>
              {replyMutation.isPending ? "Envoi..." : "Envoyer la réponse"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Définition RDV */}
      <Dialog open={rdvModalOpen} onOpenChange={setRdvModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Définir un rendez-vous</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Pour la demande : "{selectedRdvAlerte?.titre}"
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Date et heure du rendez-vous</Label>
              <Input
                type="datetime-local"
                value={rdvDateTime}
                onChange={(e) => setRdvDateTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRdvModalOpen(false)}>
              Annuler
            </Button>
            <Button 
              onClick={() => {
                if (!rdvDateTime) {
                  toast.error("Veuillez sélectionner une date et heure");
                  return;
                }
                rdvMutation.mutate({ 
                  id: selectedRdvAlerte.id, 
                  dateRdv: rdvDateTime 
                });
              }} 
              disabled={rdvMutation.isPending || !rdvDateTime}
            >
              {rdvMutation.isPending ? "Enregistrement..." : "Définir le RDV"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeacherDashboard;
