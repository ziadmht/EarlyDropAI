from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import User, Parent, Etudiant, parent_etudiant
from ..deps import get_current_active_user

router = APIRouter(prefix="/parents", tags=["Parents"])

@router.post("/lier")
async def lier_parent_enfant(
    parent_id: int, 
    etudiant_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lien entre un parent et un enfant (Réservé à l'Admin)"""
    if current_user.role != "admin":
        raise HTTPException(403, "Seul l'administrateur peut lier des comptes")
    
    parent = db.query(Parent).filter(Parent.id == parent_id).first()
    etudiant = db.query(Etudiant).filter(Etudiant.id == etudiant_id).first()
    
    if not parent or not etudiant:
        raise HTTPException(404, "Parent ou Étudiant non trouvé")
    
    # Vérifier si le lien existe déjà
    existe = db.execute(
        parent_etudiant.select().where(
            (parent_etudiant.c.parent_id == parent_id) & 
            (parent_etudiant.c.etudiant_id == etudiant_id)
        )
    ).first()
    
    if existe:
        return {"message": "Le lien existe déjà"}
    
    # Créer le lien
    stmt = parent_etudiant.insert().values(parent_id=parent_id, etudiant_id=etudiant_id)
    db.execute(stmt)
    db.commit()
    
    return {"message": f"Succès: {parent.user.full_name} est maintenant lié à {etudiant.nom} {etudiant.prenom}"}

@router.get("/mes-enfants")
async def get_mes_enfants(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Liste des enfants liés au parent connecté"""
    if current_user.role != "parent":
        raise HTTPException(403, "Cette route est réservée aux parents")
    
    parent = db.query(Parent).filter(Parent.user_id == current_user.id).first()
    if not parent:
        raise HTTPException(404, "Profil parent non trouvé")
    
    return parent.enfants
