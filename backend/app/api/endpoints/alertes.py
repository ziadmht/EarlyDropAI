from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import User as DBUser, Alerte as DBAlerte
from ...schemas.alerte import AlerteCreate, Alerte as PydanticAlerte, AlerteUpdate
from ..deps import get_current_active_user

from ...db.models import User as DBUser, Alerte as DBAlerte, Enseignant, Parent, Etudiant

router = APIRouter(prefix="/alertes", tags=["Alertes"])

@router.get("/", response_model=List[PydanticAlerte])
async def lire_mes_alertes(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Récupère toutes les alertes reçues par l'utilisateur connecté avec détails expéditeur."""
    alertes = db.query(DBAlerte).filter(DBAlerte.destinataire_id == current_user.id).order_by(DBAlerte.created_at.desc()).all()
    
    result = []
    for alerte in alertes:
        # Chercher les infos de l'expéditeur
        exp = db.query(DBUser).filter(DBUser.id == alerte.expediteur_id).first()
        nom = exp.full_name if exp else "Inconnu"
        email = exp.email if exp else "N/A"
        tel = None
        
        if exp:
            if exp.role == "enseignant" and exp.enseignant:
                tel = exp.enseignant.telephone
            elif exp.role == "parent" and exp.parent:
                tel = exp.parent.telephone
            elif exp.role == "etudiant" and exp.etudiant:
                # pas de tel dans profil etudiant par défaut mais on pourrait l'ajouter
                pass
        
        # On convertit en dict pour ajouter les champs calculés
        alerte_dict = {
            "id": alerte.id,
            "titre": alerte.titre,
            "message": alerte.message,
            "type_alerte": alerte.type_alerte,
            "etudiant_id": alerte.etudiant_id,
            "destinataire_id": alerte.destinataire_id,
            "expediteur_id": alerte.expediteur_id,
            "expediteur_nom": nom,
            "expediteur_email": email,
            "expediteur_telephone": tel,
            "est_lu": bool(alerte.est_lu),
            "created_at": alerte.created_at
        }
        result.append(alerte_dict)
        
    return result

@router.post("/", response_model=PydanticAlerte, status_code=status.HTTP_201_CREATED)
async def envoyer_alerte(
    alerte_data: AlerteCreate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Envoie une alerte à un destinataire spécifique (Enseignant, Parent, etc.)"""
    db_alerte = DBAlerte(
        expediteur_id=current_user.id,
        destinataire_id=alerte_data.destinataire_id,
        etudiant_id=alerte_data.etudiant_id,
        titre=alerte_data.titre,
        message=alerte_data.message,
        type_alerte=alerte_data.type_alerte,
        est_lu=0
    )
    db.add(db_alerte)
    db.commit()
    db.refresh(db_alerte)
    return db_alerte

@router.put("/{alerte_id}", response_model=PydanticAlerte)
async def marquer_alerte_lue(
    alerte_id: int,
    update: AlerteUpdate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Marque une alerte comme lue."""
    db_alerte = db.query(DBAlerte).filter(DBAlerte.id == alerte_id).first()
    if not db_alerte:
        raise HTTPException(404, "Alerte non trouvée")
    
    # Vérifier que le destinataire est bien l'utilisateur connecté
    if db_alerte.destinataire_id != current_user.id:
        raise HTTPException(403, "Accès refusé")
    
    db_alerte.est_lu = 1 if update.est_lu else 0
    db.commit()
    db.refresh(db_alerte)
    return db_alerte
