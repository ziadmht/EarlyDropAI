from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import Etudiant as DBEtudiant
from ...db.models import User as DBUser
from ...schemas.etudiant import EtudiantCreate, Etudiant as PydanticEtudiant, EtudiantUpdate
from ..deps import get_current_admin, get_current_enseignant, get_current_active_user
from ...core.security import get_password_hash

router = APIRouter(prefix="/etudiants", tags=["Étudiants"])

@router.get("/")
async def lire_tous_etudiants(
    skip: int = 0,
    limit: int = 1000,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    etudiants = db.query(DBEtudiant).offset(skip).limit(limit).all()
    
    # On renvoie manuellement une liste de dictionnaires pour éviter les crashs de sérialisation
    resultat = []
    for e in etudiants:
        # Récupérer la dernière prédiction si elle existe
        derniere_pred = e.derniere_prediction
        pred_data = None
        if derniere_pred:
            pred_data = {
                "id": derniere_pred.id,
                "niveau_risque": derniere_pred.niveau_risque,
                "probabilite_stable": derniere_pred.probabilite_stable,
                "probabilite_warning": derniere_pred.probabilite_warning,
                "probabilite_critical": derniere_pred.probabilite_critical,
                "facteurs_importants": derniere_pred.facteurs_importants
            }

        # Récupérer la dernière donnée académique
        derniere_donnee = e.derniere_donnee_academique
        donnee_data = None
        if derniere_donnee:
            donnee_data = {
                "id": derniere_donnee.id,
                "nombre_absences": derniere_donnee.nombre_absences,
                "notes_controles": derniere_donnee.notes_controles,
                "retards": derniere_donnee.retards,
                "participation_cours": derniere_donnee.participation_cours,
                "module": derniere_donnee.module
            }

        resultat.append({
            "id": e.id,
            "user_id": e.user_id,
            "numero_etudiant": e.numero_etudiant,
            "nom": e.nom,
            "prenom": e.prenom,
            "filiere": e.filiere,
            "promotion": e.promotion,
            "created_at": e.created_at,
            "derniere_prediction": pred_data,
            "derniere_donnee_academique": donnee_data
        })
    
    return resultat

@router.get("/me", response_model=PydanticEtudiant)
async def lire_mon_profil_etudiant(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    etudiant = db.query(DBEtudiant).filter(DBEtudiant.user_id == current_user.id).first()
    if not etudiant:
        raise HTTPException(404, "Profil étudiant non trouvé")
    return etudiant

@router.get("/{etudiant_id}", response_model=PydanticEtudiant)
async def lire_etudiant(
    etudiant_id: int,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    etudiant = db.query(DBEtudiant).filter(DBEtudiant.id == etudiant_id).first()
    if not etudiant:
        raise HTTPException(404, "Étudiant non trouvé")
    return etudiant

@router.post("/", response_model=PydanticEtudiant, status_code=status.HTTP_201_CREATED)
async def creer_etudiant(
    etudiant_data: EtudiantCreate,
    db: Session = Depends(get_db),
    admin: DBUser = Depends(get_current_admin)
):
    # Vérifier si le numéro étudiant existe déjà
    existing = db.query(DBEtudiant).filter(
        DBEtudiant.numero_etudiant == etudiant_data.numero_etudiant
    ).first()
    if existing:
        raise HTTPException(400, "Numéro étudiant déjà utilisé")
    
    # Gérer la création de l'utilisateur associé si email fourni
    user_id = etudiant_data.user_id
    if etudiant_data.email and not user_id:
        hashed = get_password_hash(etudiant_data.password or "password123")
        db_user = DBUser(
            email=etudiant_data.email,
            hashed_password=hashed,
            full_name=f"{etudiant_data.nom} {etudiant_data.prenom}",
            role="etudiant",
            is_active=1
        )
        db.add(db_user)
        db.flush()
        user_id = db_user.id
    
    # Créer l'étudiant
    db_etudiant = DBEtudiant(
        user_id=user_id,
        numero_etudiant=etudiant_data.numero_etudiant,
        nom=etudiant_data.nom,
        prenom=etudiant_data.prenom,
        filiere=etudiant_data.filiere,
        promotion=etudiant_data.promotion
    )
    db.add(db_etudiant)
    db.commit()
    db.refresh(db_etudiant)
    return db_etudiant

@router.put("/{etudiant_id}", response_model=PydanticEtudiant)
async def modifier_etudiant(
    etudiant_id: int,
    etudiant_data: EtudiantUpdate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    if current_user.role not in ["admin", "enseignant"]:
        raise HTTPException(403, "Permission refusée")
        
    etudiant = db.query(DBEtudiant).filter(DBEtudiant.id == etudiant_id).first()
    if not etudiant:
        raise HTTPException(404, "Étudiant non trouvé")
    
    for key, value in etudiant_data.dict(exclude_unset=True).items():
        setattr(etudiant, key, value)
    
    db.commit()
    db.refresh(etudiant)
    return etudiant

@router.delete("/{etudiant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def supprimer_etudiant(
    etudiant_id: int,
    db: Session = Depends(get_db),
    admin: DBUser = Depends(get_current_admin)
):
    etudiant = db.query(DBEtudiant).filter(DBEtudiant.id == etudiant_id).first()
    if not etudiant:
        raise HTTPException(404, "Étudiant non trouvé")
    
    # Garder une référence aux parents avant la suppression
    parents = list(etudiant.parents)
    user_to_delete = etudiant.user
    
    # Supprimer l'étudiant (les cascades s'occupent des données académiques et prédictions)
    db.delete(etudiant)
    if user_to_delete:
        db.delete(user_to_delete)
    
    db.flush() # Appliquer la suppression pour vérifier le nombre d'enfants restants
    
    # Vérifier pour chaque parent s'il lui reste des enfants
    for parent in parents:
        # Rafraîchir le parent pour voir ses enfants restants
        db.refresh(parent)
        if len(parent.enfants) == 0:
            # Plus d'enfants, on supprime le parent et son utilisateur
            parent_user = parent.user
            db.delete(parent)
            if parent_user:
                db.delete(parent_user)
    
    db.commit()
    return None