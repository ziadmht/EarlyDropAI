import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import { Users, GraduationCap, UserPlus, Trash2, Link as LinkIcon, UserCog, Key } from "lucide-react";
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
      toast.success("Étudiant supprimé. Le parent a peut-être été supprimé s'il n'avait plus d'enfants.");
      queryClient.invalidateQueries({ queryKey: ["all-students"] });
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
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

  const deleteParentMutation = useMutation({
    mutationFn: (id: number) => api.deleteParent(id),
    onSuccess: () => {
      toast.success("Parent supprimé");
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
    }
  });

  const linkMutation = useMutation({
    mutationFn: (data: any) => api.lierParentEnfant(parseInt(data.parentId), parseInt(data.etudiantId)),
    onSuccess: () => {
      toast.success("Lien parent-enfant créé !");
      setIsLinkModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["all-parents"] });
    }
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (data: any) => api.resetPassword(data.userId, data.newPassword),
    onSuccess: () => {
      toast.success("Mot de passe mis à jour !");
      setIsResetModalOpen(false);
    }
  });

  const openResetModal = (user: any) => {
    setResetData({ 
      userId: user.user_id, 
      newPassword: "password123", 
      fullName: user.nom_complet || (user.prenom ? `${user.prenom} ${user.nom}` : "Utilisateur")
    });
    setIsResetModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-card p-6 rounded-2xl shadow-sm border">
        <div>
          <h1 className="text-3xl font-black text-primary uppercase tracking-tight">Gestion Globale EMSI</h1>
          <p className="text-muted-foreground font-medium">Administration des comptes et des accès.</p>
        </div>
        <div className="flex gap-2 bg-muted p-1 rounded-xl">
          <Button variant={activeTab === "profs" ? "default" : "ghost"} onClick={() => setActiveTab("profs")} className="rounded-lg">Profs</Button>
          <Button variant={activeTab === "etudiants" ? "default" : "ghost"} onClick={() => setActiveTab("etudiants")} className="rounded-lg">Étudiants</Button>
          <Button variant={activeTab === "parents" ? "default" : "ghost"} onClick={() => setActiveTab("parents")} className="rounded-lg">Parents</Button>
        </div>
      </div>

      {activeTab === "profs" && (
        <Card className="border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2"><Users className="h-5 w-5" /> Liste des Enseignants</CardTitle>
            <Button onClick={() => setIsProfModalOpen(true)} className="gap-2"><UserPlus className="h-4 w-4" /> Ajouter un Prof</Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {profs?.map((p: any) => (
                <div key={p.id} className="flex justify-between items-center p-4 bg-muted/30 rounded-xl border">
                  <div>
                    <p className="font-bold text-primary">{p.prenom} {p.nom}</p>
                    <p className="text-xs text-muted-foreground font-medium">{p.matiere} • {p.user?.email || "N/A"}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="text-amber-500" onClick={() => openResetModal(p)} title="Changer mot de passe"><Key className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => deleteProfMutation.mutate(p.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "etudiants" && (
        <Card className="border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Base de données Étudiants</CardTitle>
            <Button onClick={() => setIsStudentModalOpen(true)} className="gap-2"><UserPlus className="h-4 w-4" /> Ajouter un Étudiant</Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {students?.map((s: any) => (
                <div key={s.id} className="flex justify-between items-center p-3 bg-muted/20 rounded-lg border">
                  <div>
                    <p className="font-bold">{s.prenom} {s.nom} <span className="text-xs text-muted-foreground font-mono ml-2">({s.numero_etudiant})</span></p>
                    <p className="text-[10px] text-muted-foreground uppercase font-black">{s.filiere} • {s.promotion}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-bold px-2 py-1 bg-primary/10 text-primary rounded-full">ID: {s.id}</div>
                    <Button variant="ghost" size="icon" className="text-amber-500" onClick={() => openResetModal(s)} title="Changer mot de passe"><Key className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => deleteStudentMutation.mutate(s.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "parents" && (
        <Card className="border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2"><Users className="h-5 w-5" /> Gestion des Parents</CardTitle>
            <div className="flex gap-2">
              <Button onClick={() => setIsParentModalOpen(true)} variant="outline" className="gap-2"><UserPlus className="h-4 w-4" /> Nouveau Parent</Button>
              <Button onClick={() => setIsLinkModalOpen(true)} className="gap-2"><LinkIcon className="h-4 w-4" /> Lier Parent-Enfant</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {parents?.map((p: any) => (
                <div key={p.id} className="p-4 bg-card border rounded-xl space-y-3 shadow-sm hover:border-primary/30 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-black text-lg">{p.nom_complet}</p>
                      <p className="text-xs text-muted-foreground font-mono">{p.email}</p>
                      {p.telephone && <p className="text-xs text-muted-foreground">{p.telephone}</p>}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="text-amber-500" onClick={() => openResetModal(p)} title="Changer mot de passe"><Key className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50" onClick={() => deleteParentMutation.mutate(p.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Enfants liés :</p>
                    <div className="flex flex-wrap gap-1">
                      {p.enfants?.map((e: any) => (
                        <div key={e.id} className="text-[10px] font-bold bg-muted px-2 py-1 rounded-md border">
                          {e.nom}
                        </div>
                      ))}
                      {(!p.enfants || p.enfants.length === 0) && <p className="text-xs italic text-muted-foreground">Aucun enfant lié</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <Dialog open={isProfModalOpen} onOpenChange={setIsProfModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau Professeur EMSI</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2"><Label>Nom</Label><Input value={newProf.nom} onChange={(e) => setNewProf({...newProf, nom: e.target.value})} /></div>
            <div className="space-y-2"><Label>Prénom</Label><Input value={newProf.prenom} onChange={(e) => setNewProf({...newProf, prenom: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Email @emsi.ma</Label><Input value={newProf.email} onChange={(e) => setNewProf({...newProf, email: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Module / Matière</Label><Input value={newProf.matiere} onChange={(e) => setNewProf({...newProf, matiere: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Mot de passe</Label><Input type="text" value={newProf.password} onChange={(e) => setNewProf({...newProf, password: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={() => createProfMutation.mutate(newProf)}>Créer Compte Prof</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isStudentModalOpen} onOpenChange={setIsStudentModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvel Étudiant EMSI</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2"><Label>Nom</Label><Input value={newStudent.nom} onChange={(e) => setNewStudent({...newStudent, nom: e.target.value})} /></div>
            <div className="space-y-2"><Label>Prénom</Label><Input value={newStudent.prenom} onChange={(e) => setNewStudent({...newStudent, prenom: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Email étudiant</Label><Input value={newStudent.email} onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} /></div>
            <div className="space-y-2"><Label>Numéro Étudiant</Label><Input value={newStudent.numero_etudiant} onChange={(e) => setNewStudent({...newStudent, numero_etudiant: e.target.value})} /></div>
            <div className="space-y-2"><Label>Filière</Label><Input value={newStudent.filiere} onChange={(e) => setNewStudent({...newStudent, filiere: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Promotion (ex: 2024-2025)</Label><Input value={newStudent.promotion} onChange={(e) => setNewStudent({...newStudent, promotion: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Mot de passe</Label><Input type="text" value={newStudent.password} onChange={(e) => setNewStudent({...newStudent, password: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={() => createStudentMutation.mutate(newStudent)}>Enregistrer Étudiant</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isParentModalOpen} onOpenChange={setIsParentModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau Parent</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2"><Label>Nom</Label><Input value={newParent.nom} onChange={(e) => setNewParent({...newParent, nom: e.target.value})} /></div>
            <div className="space-y-2"><Label>Prénom</Label><Input value={newParent.prenom} onChange={(e) => setNewParent({...newParent, prenom: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Email</Label><Input value={newParent.email} onChange={(e) => setNewParent({...newParent, email: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Téléphone</Label><Input value={newParent.telephone} onChange={(e) => setNewParent({...newParent, telephone: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Adresse</Label><Input value={newParent.adresse} onChange={(e) => setNewParent({...newParent, adresse: e.target.value})} /></div>
            <div className="space-y-2 col-span-2"><Label>Mot de passe</Label><Input type="text" value={newParent.password} onChange={(e) => setNewParent({...newParent, password: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={() => createParentMutation.mutate(newParent)}>Créer Compte Parent</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Lier Parent et Enfant</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Parent</Label>
              <Select onChange={(e) => setLinkData({...linkData, parentId: e.target.value})}>
                <option value="">Sélectionner un Parent</option>
                {parents?.map((p: any) => <option key={p.id} value={p.id}>{p.nom_complet} ({p.email})</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Étudiant</Label>
              <Select onChange={(e) => setLinkData({...linkData, etudiantId: e.target.value})}>
                <option value="">Sélectionner un Étudiant</option>
                {students?.map((s: any) => <option key={s.id} value={s.id}>{s.prenom} {s.nom} ({s.numero_etudiant})</option>)}
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={() => linkMutation.mutate(linkData)} className="w-full">Valider la Liaison</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isResetModalOpen} onOpenChange={setIsResetModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Réinitialiser le mot de passe</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Utilisateur : <strong>{resetData.fullName}</strong></p>
            <div className="space-y-2">
              <Label>Nouveau mot de passe</Label>
              <Input 
                type="text" 
                value={resetData.newPassword} 
                onChange={(e) => setResetData({...resetData, newPassword: e.target.value})} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => resetPasswordMutation.mutate(resetData)} disabled={resetPasswordMutation.isPending}>
              Mettre à jour le mot de passe
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
