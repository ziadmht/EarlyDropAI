import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Student, Prediction } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  CalendarCheck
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

  // Form state
  const [absences, setAbsences] = useState(0);
  const [retards, setRetards] = useState(0);
  const [note, setNote] = useState(10);
  const [participation, setParticipation] = useState(3);

  const { data: students, isLoading } = useQuery({
    queryKey: ["teacher-students"],
    queryFn: () => api.getTeacherStudents(),
  });

  const { data: alertes } = useQuery({
    queryKey: ["my-alertes"],
    queryFn: () => api.getAlertes(),
  });

  const saisieMutation = useMutation({
    mutationFn: (data: any) => api.saisirDonnees(data),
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
      queryClient.invalidateQueries({ queryKey: ["my-alertes"] });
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
          <div className="grid gap-6 md:grid-cols-2">
            {students?.map((student: Student) => (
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
              <CardDescription>Messages des parents et de l'administration</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {alertes?.map((alerte: any) => (
                  <div 
                    key={alerte.id} 
                    className={`p-3 rounded-xl border-l-4 shadow-sm relative transition-all ${
                      alerte.est_lu ? "bg-muted/30 border-l-muted-foreground" : 
                      alerte.type_alerte === 'RDV' ? "bg-blue-50 border-l-blue-500" :
                      alerte.type_alerte === 'CRITICAL' ? "bg-red-50 border-l-red-500" : "bg-card border-l-primary"
                    }`}
                  >
                    {!alerte.est_lu && (
                      <span className="absolute top-2 right-2 h-2 w-2 bg-primary rounded-full animate-pulse" />
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      {alerte.type_alerte === 'RDV' && <CalendarCheck className="h-3 w-3 text-blue-600" />}
                      {alerte.type_alerte === 'CRITICAL' && <AlertTriangle className="h-3 w-3 text-red-600" />}
                      {alerte.type_alerte === 'INFO' && <MessageSquare className="h-3 w-3 text-primary" />}
                      <span className="text-[10px] font-black uppercase tracking-widest">{alerte.type_alerte}</span>
                    </div>
                    <h4 className="font-bold text-sm leading-tight mb-1">{alerte.titre}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-2">{alerte.message}</p>
                    
                    {alerte.type_alerte === 'RDV' && alerte.expediteur_email && (
                      <div className="bg-white/50 p-2 rounded-lg mb-2 border border-blue-100">
                        <p className="text-[10px] font-bold text-blue-800 uppercase mb-1">Contact Parent :</p>
                        <div className="flex flex-col gap-1">
                          <a href={`mailto:${alerte.expediteur_email}`} className="text-[10px] flex items-center gap-1 text-primary hover:underline">
                            <Mail className="h-3 w-3" /> {alerte.expediteur_email}
                          </a>
                          {alerte.expediteur_telephone && (
                            <p className="text-[10px] flex items-center gap-1 text-muted-foreground">
                              <Phone className="h-3 w-3" /> {alerte.expediteur_telephone}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-muted-foreground font-mono">
                        {new Date(alerte.created_at).toLocaleDateString()}
                      </span>
                      {!alerte.est_lu && (
                        <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2" onClick={() => markReadMutation.mutate(alerte.id)}>
                          Marquer lu
                        </Button>
                      )}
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

      {/* Modal Contact Parent */}
      <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Parents - {parentContact?.etudiant}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {parentContact?.parents.map((p: any, i: number) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">{p.nom_complet}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Mail className="h-3 w-3" /> {p.email}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Phone className="h-3 w-3" /> {p.telephone}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a href={`mailto:${p.email}?subject=Rendez-vous concernant ${parentContact.etudiant}`}>
                        Email Direct
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {parentContact?.parents.length === 0 && (
              <p className="text-center text-muted-foreground">Aucun parent associé à cet étudiant.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeacherDashboard;
