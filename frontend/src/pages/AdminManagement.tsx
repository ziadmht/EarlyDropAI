import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Users, GraduationCap, UserPlus, Trash2, Link as LinkIcon, UserCog, Key, AlertTriangle, ShieldCheck, Mail, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function AdminManagement() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"profs" | "etudiants" | "parents">("profs");
  
  // Modals
  const [isProfModalOpen, setIsProfModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isParentModalOpen, setIsParentModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  
  // Confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<any>(null);
  
  // Form states
  const [newProf, setNewProf] = useState({ email: "", nom: "", prenom: "", matiere: "", password: "password123" });
  const [newStudent, setNewStudent] = useState({ email: "", nom: "", prenom: "", numero_etudiant: "", filiere: "", promotion: "", password: "password123" });
  const [newParent, setNewParent] = useState({ email: "", nom: "", prenom: "", telephone: "", adresse: "", password: "password123" });
  const [linkData, setLinkData] = useState({ parentId: "", etudiantId: "" });
  const [resetData, setResetData] = useState({ userId: 0, newPassword: "", fullName: "" });

  const { data: profs } = useQuery({ queryKey: ["all-profs"], queryFn: () => api.getEnseignants() as Promise<any[]> });
  const { data: students } = useQuery({ queryKey: ["all-students"], queryFn: () => api.getEtudiants() as Promise<any[]> });
  const { data: parents } = useQuery({ queryKey: ["all-parents"], queryFn: () => api.getParents() as Promise<any[]> });

  const createProfMutation = useMutation({
    mutationFn: (data: any) => api.createEnseignant(data),
    onSuccess: () => {
      toast.success("Professeur créé !");
      setIsProfModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["all-profs"] });
    }
  });

  const deleteProfMutation = useMutation({
    mutationFn: (id: number) => api.deleteEnseignant(id),
    onSuccess: () => {
      toast.success("Professeur supprimé");
      queryClient.invalidateQueries({ queryKey: ["all-profs"] });
    }
  });

  const createStudentMutation = useMutation({
    mutationFn: (data: any) => api.createEtudiant(data),
    onSuccess: () => {
      toast.success("Étudiant créé !");
      setIsStudentModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["all-students"] });
    }
  });

  const deleteStudentMutation = useMutation({
    mutationFn: (id: number) => api.deleteEtudiant(id),
    onSuccess: () => {
      toast.success("Étudiant supprimé");
      queryClient.invalidateQueries({ queryKey: ["all-students"] });
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
      setDeleteConfirmOpen(false);
      setStudentToDelete(null);
    },
    onError: (err: any) => {
      toast.error("Erreur lors de la suppression");
      setDeleteConfirmOpen(false);
    }
  });

  const createParentMutation = useMutation({
    mutationFn: (data: any) => api.createParent(data),
    onSuccess: () => {
      toast.success("Parent créé !");
      setIsParentModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
    }
  });

  const linkMutation = useMutation({
    mutationFn: (data: any) => api.lierParentEnfant(parseInt(data.parentId), parseInt(data.etudiantId)),
    onSuccess: () => {
      toast.success("Lien créé !");
      setIsLinkModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
    }
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (data: any) => api.resetPassword(data.userId, data.newPassword),
    onSuccess: () => {
      toast.success("Mot de passe réinitialisé");
      setIsResetModalOpen(false);
    }
  });

  const openResetModal = (user: any) => {
    setResetData({ userId: user.user_id, newPassword: "", fullName: `${user.prenom} ${user.nom}` });
    setIsResetModalOpen(true);
  };

  const confirmDeleteStudent = (student: any) => {
    setStudentToDelete(student);
    setDeleteConfirmOpen(true);
  };

  return (
    <div className="container mx-auto py-10 px-4 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase flex items-center gap-3">
            <ShieldCheck className="h-10 w-10 text-primary" />
            Administration
          </h1>
          <p className="text-muted-foreground font-medium mt-1">Gérez les comptes, les accès et la base de données EMSI.</p>
        </div>
        <div className="flex bg-muted/50 p-1.5 rounded-2xl border-2 border-muted">
          <Button variant={activeTab === "profs" ? "default" : "ghost"} onClick={() => setActiveTab("profs")} className="rounded-xl px-6 font-black text-xs uppercase tracking-widest">Profs</Button>
          <Button variant={activeTab === "etudiants" ? "default" : "ghost"} onClick={() => setActiveTab("etudiants")} className="rounded-xl px-6 font-black text-xs uppercase tracking-widest">Étudiants</Button>
          <Button variant={activeTab === "parents" ? "default" : "ghost"} onClick={() => setActiveTab("parents")} className="rounded-xl px-6 font-black text-xs uppercase tracking-widest">Parents</Button>
        </div>
      </div>

      {activeTab === "profs" && (
        <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-8">
            <CardTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <UserCog className="h-6 w-6 text-primary" /> 
              Corps Enseignant
            </CardTitle>
            <Button onClick={() => setIsProfModalOpen(true)} className="rounded-xl font-black uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg shadow-primary/20">
              <UserPlus className="h-4 w-4 mr-2" /> Ajouter un Prof
            </Button>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profs?.map((p: any) => (
                <div key={p.id} className="group p-5 bg-white rounded-2xl border-2 border-slate-100 hover:border-primary/30 hover:shadow-lg transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center font-black text-primary">
                        {p.nom.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-black uppercase tracking-tight text-slate-900">{p.prenom} {p.nom}</h3>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{p.matiere}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-dashed border-slate-100 mt-4">
                    <span className="text-[10px] font-bold text-slate-400">ID: {p.id}</span>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-500 rounded-lg" onClick={() => openResetModal(p)}><Key className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-lg" onClick={() => deleteProfMutation.mutate(p.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "etudiants" && (
        <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-8">
            <CardTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <GraduationCap className="h-7 w-7 text-primary" /> 
              Base Étudiante
            </CardTitle>
            <Button onClick={() => setIsStudentModalOpen(true)} className="rounded-xl font-black uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg shadow-primary/20">
              <UserPlus className="h-4 w-4 mr-2" /> Nouveau Dossier
            </Button>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {students?.map((s: any) => (
                <div key={s.id} className="flex justify-between items-center p-5 bg-white rounded-2xl border-2 border-slate-100 hover:border-primary/20 transition-all shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs">
                      {s.nom.charAt(0)}{s.prenom.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black uppercase tracking-tight text-slate-900 leading-none mb-1">{s.prenom} {s.nom}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">{s.filiere}</span>
                        <span className="h-1 w-1 bg-slate-300 rounded-full" />
                        <span className="text-[10px] font-bold text-slate-400 font-mono">#{s.numero_etudiant}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-amber-500 rounded-xl hover:bg-amber-50" onClick={() => openResetModal(s)}><Key className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-red-500 rounded-xl hover:bg-red-50" onClick={() => confirmDeleteStudent(s)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "parents" && (
        <Card className="border-2 shadow-xl rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between p-8">
            <CardTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <Users className="h-7 w-7 text-primary" /> 
              Réseau Parental
            </CardTitle>
            <div className="flex gap-3">
              <Button onClick={() => setIsParentModalOpen(true)} variant="outline" className="rounded-xl border-2 font-black uppercase tracking-widest text-[10px] h-11 px-6">
                <UserPlus className="h-4 w-4 mr-2" /> Nouveau Parent
              </Button>
              <Button onClick={() => setIsLinkModalOpen(true)} className="rounded-xl font-black uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg shadow-primary/20">
                <LinkIcon className="h-4 w-4 mr-2" /> Lier Famille
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {parents?.map((p: any) => (
                <div key={p.id} className="p-6 bg-white rounded-3xl border-2 border-slate-100 shadow-sm">
                  <h3 className="font-black uppercase tracking-tight text-lg mb-1">{p.prenom} {p.nom}</h3>
                  <p className="text-xs font-bold text-primary flex items-center gap-2 mb-4">
                    <Users className="h-3 w-3" /> {p.enfants?.length || 0} enfants liés
                  </p>
                  <div className="flex flex-col gap-1 text-[11px] font-bold text-slate-400 mb-6">
                    <span className="flex items-center gap-2"><Mail className="h-3 w-3" /> {p.email || "N/A"}</span>
                    <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {p.telephone || "N/A"}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 rounded-xl font-black text-[10px] uppercase h-10" onClick={() => openResetModal(p)}>Réinitialiser</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Confirmation Modal Student (using Dialog instead of AlertDialog) */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="rounded-[2rem] border-4 border-red-50 p-8">
          <DialogHeader>
            <div className="h-16 w-16 bg-red-100 rounded-3xl flex items-center justify-center mb-4 mx-auto">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <DialogTitle className="text-2xl font-black text-center uppercase tracking-tight">Supprimer l'étudiant ?</DialogTitle>
            <div className="text-center font-medium py-2 text-muted-foreground">
              Cette action est irréversible. Toutes les données académiques et prédictions de <b>{studentToDelete?.prenom} {studentToDelete?.nom}</b> seront supprimées. 
              <br/><br/>
              <span className="text-red-600 font-bold">Si cet enfant est le seul lié à son parent, le compte parent sera également supprimé.</span>
            </div>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:justify-center">
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)} className="rounded-2xl h-14 font-black uppercase tracking-widest flex-1 border-2">Annuler</Button>
            <Button 
              onClick={() => deleteStudentMutation.mutate(studentToDelete.id)}
              className="rounded-2xl h-14 font-black uppercase tracking-widest flex-1 bg-red-600 hover:bg-red-700 shadow-xl shadow-red-200 text-white"
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal resets and adds (Profs, Students, Parents, Link) */}
      
      {/* Modal Création Prof */}
      <Dialog open={isProfModalOpen} onOpenChange={setIsProfModalOpen}>
        <DialogContent className="rounded-[2.5rem] p-10 max-w-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Nouveau Professeur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Prénom" value={newProf.prenom} onChange={(e) => setNewProf({...newProf, prenom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Nom" value={newProf.nom} onChange={(e) => setNewProf({...newProf, nom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Matière" value={newProf.matiere} onChange={(e) => setNewProf({...newProf, matiere: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Email" value={newProf.email} onChange={(e) => setNewProf({...newProf, email: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={() => createProfMutation.mutate(newProf)} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20">Valider l'Inscription</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Création Étudiant */}
      <Dialog open={isStudentModalOpen} onOpenChange={setIsStudentModalOpen}>
        <DialogContent className="rounded-[2.5rem] p-10 max-w-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Nouvel Étudiant</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Prénom" value={newStudent.prenom} onChange={(e) => setNewStudent({...newStudent, prenom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
              <Input placeholder="Nom" value={newStudent.nom} onChange={(e) => setNewStudent({...newStudent, nom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            </div>
            <Input placeholder="N° Étudiant" value={newStudent.numero_etudiant} onChange={(e) => setNewStudent({...newStudent, numero_etudiant: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6 font-mono" />
            <Input placeholder="Email (Facultatif)" value={newStudent.email} onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Filière" value={newStudent.filiere} onChange={(e) => setNewStudent({...newStudent, filiere: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
              <Input placeholder="Promotion" value={newStudent.promotion} onChange={(e) => setNewStudent({...newStudent, promotion: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            </div>
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={() => createStudentMutation.mutate(newStudent)} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20">Créer le Profil</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Création Parent */}
      <Dialog open={isParentModalOpen} onOpenChange={setIsParentModalOpen}>
        <DialogContent className="rounded-[2.5rem] p-10 max-w-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Nouveau Parent</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Prénom" value={newParent.prenom} onChange={(e) => setNewParent({...newParent, prenom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Nom" value={newParent.nom} onChange={(e) => setNewParent({...newParent, nom: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Email" value={newParent.email} onChange={(e) => setNewParent({...newParent, email: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
            <Input placeholder="Téléphone" value={newParent.telephone} onChange={(e) => setNewParent({...newParent, telephone: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={() => createParentMutation.mutate(newParent)} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Lien Parent-Enfant */}
      <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
        <DialogContent className="rounded-[2.5rem] p-10 max-w-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Lier Famille</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="font-black text-[10px] uppercase tracking-widest ml-2">Sélectionner Parent</Label>
              <select className="flex h-14 w-full rounded-2xl border-2 bg-slate-50 px-4 py-2 text-sm font-bold focus:bg-white transition-all outline-none" value={linkData.parentId} onChange={(e) => setLinkData({...linkData, parentId: e.target.value})}>
                <option value="">Choisir un parent...</option>
                {parents?.map((p: any) => <option key={p.id} value={p.id}>{p.nom} {p.prenom}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label className="font-black text-[10px] uppercase tracking-widest ml-2">Sélectionner Étudiant</Label>
              <select className="flex h-14 w-full rounded-2xl border-2 bg-slate-50 px-4 py-2 text-sm font-bold focus:bg-white transition-all outline-none" value={linkData.etudiantId} onChange={(e) => setLinkData({...linkData, etudiantId: e.target.value})}>
                <option value="">Choisir un étudiant...</option>
                {students?.map((s: any) => <option key={s.id} value={s.id}>{s.nom} {s.prenom} ({s.numero_etudiant})</option>)}
              </select>
            </div>
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={() => linkMutation.mutate(linkData)} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20">Confirmer le Lien</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Reset Password */}
      <Dialog open={isResetModalOpen} onOpenChange={setIsResetModalOpen}>
        <DialogContent className="rounded-[2.5rem] p-10 max-w-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Sécurité Compte</DialogTitle>
            <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest">Utilisateur: {resetData.fullName}</p>
          </DialogHeader>
          <div className="space-y-4">
            <Label className="font-black text-[10px] uppercase tracking-widest ml-2">Nouveau mot de passe</Label>
            <Input type="password" placeholder="••••••••" value={resetData.newPassword} onChange={(e) => setResetData({...resetData, newPassword: e.target.value})} className="h-14 rounded-2xl border-2 font-bold px-6" />
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={() => resetPasswordMutation.mutate(resetData)} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20">Mettre à jour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
