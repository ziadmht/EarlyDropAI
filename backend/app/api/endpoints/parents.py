from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import User, Parent, Etudiant, parent_etudiant
from ...schemas.etudiant import Etudiant as PydanticEtudiant
from ..deps import get_current_active_user, get_current_admin

from ...schemas.parent import ParentCreate, ParentUpdate, Parent as PydanticParent
from ...core.security import get_password_hash

router = APIRouter(prefix="/parents", tags=["Parents"])

@router.get("/")
async def get_all_parents(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Liste de tous les parents (Admin uniquement)"""
    parents = db.query(Parent).all()
    return [
        {
            "id": p.id,
            "user_id": p.user_id,
            "nom_complet": f"{p.nom} {p.prenom}",
            "email": p.user.email if p.user else "N/A",
            "telephone": p.telephone,
            "adresse": p.adresse,
            "enfants": [{"id": e.id, "nom": f"{e.prenom} {e.nom}"} for e in p.enfants]
        } for p in parents
    ]

@router.post("/", response_model=PydanticParent)
async def creer_parent(
    parent_data: dict, # email, nom, prenom, telephone, adresse, password
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    # Créer l'utilisateur
    hashed = get_password_hash(parent_data.get("password", "password123"))
    db_user = User(
        email=parent_data["email"],
        hashed_password=hashed,
        full_name=f"{parent_data['nom']} {parent_data['prenom']}",
        role="parent"
    )
    db.add(db_user)
    db.flush()
    
    # Créer le profil parent
    db_parent = Parent(
        user_id=db_user.id,
        nom=parent_data["nom"],
        prenom=parent_data["prenom"],
        telephone=parent_data.get("telephone"),
        adresse=parent_data.get("adresse")
    )
    db.add(db_parent)
    db.commit()
    db.refresh(db_parent)
    return db_parent

@router.put("/{parent_id}", response_model=PydanticParent)
async def modifier_parent(
    parent_id: int,
    parent_data: ParentUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    db_parent = db.query(Parent).filter(Parent.id == parent_id).first()
    if not db_parent:
        raise HTTPException(404, "Parent non trouvé")
    
    for key, value in parent_data.dict(exclude_unset=True).items():
        setattr(db_parent, key, value)
    
    db.commit()
    db.refresh(db_parent)
    return db_parent

@router.delete("/{parent_id}")
async def supprimer_parent(
    parent_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    db_parent = db.query(Parent).filter(Parent.id == parent_id).first()
    if not db_parent:
        raise HTTPException(404, "Parent non trouvé")
    
    db_user = db_parent.user
    db.delete(db_parent)
    if db_user:
        db.delete(db_user)
    
    db.commit()
    return {"message": "Parent supprimé"}

@router.post("/lier")
async def lier_parent_enfant(
    data: dict, # parent_id, etudiant_id
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """Lien entre un parent et un enfant (Réservé à l'Admin)"""
    parent_id = data.get("parent_id")
    etudiant_id = data.get("etudiant_id")
    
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

@router.get("/mes-enfants", response_model=List[PydanticEtudiant])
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
