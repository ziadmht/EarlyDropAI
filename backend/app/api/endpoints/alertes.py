from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import User as DBUser, Alerte as DBAlerte
from ...schemas.alerte import AlerteCreate, Alerte as PydanticAlerte, AlerteUpdate
from ..deps import get_current_active_user

from ...db.models import User as DBUser, Alerte as DBAlerte, Enseignant, Parent, Etudiant
from ...db.models import parent_etudiant, enseignant_etudiant

router = APIRouter(prefix="/alertes", tags=["Alertes"])

@router.get("/", response_model=List[PydanticAlerte])
async def lire_mes_alertes(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Récupère toutes les alertes reçues ou envoyées par l'utilisateur connecté."""
    # Alertes reçues non supprimées
    alertes_recues = db.query(DBAlerte).filter(
        DBAlerte.destinataire_id == current_user.id,
        DBAlerte.destinataire_deleted == 0
    ).all()
    
    # Alertes envoyées non supprimées
    alertes_envoyees = db.query(DBAlerte).filter(
        DBAlerte.expediteur_id == current_user.id,
        DBAlerte.expediteur_deleted == 0
    ).all()
    
    alertes = sorted(alertes_recues + alertes_envoyees, key=lambda x: x.created_at, reverse=True)
    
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
        
        # On convertit en dict pour ajouter les champs calculés
        alerte_dict = {
            "id": alerte.id,
            "titre": alerte.titre,
            "message": alerte.message,
            "type_alerte": alerte.type_alerte,
            "date_rdv": alerte.date_rdv,
            "etudiant_id": alerte.etudiant_id,
            "destinataire_id": alerte.destinataire_id,
            "expediteur_id": alerte.expediteur_id,
            "expediteur_nom": nom,
            "expediteur_email": email,
            "expediteur_telephone": tel,
            "est_lu": bool(alerte.est_lu),
            "traite": bool(alerte.traite),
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
    
    # Vérifier les permissions selon le rôle de l'expéditeur
    destinataire = db.query(DBUser).filter(DBUser.id == alerte_data.destinataire_id).first()
    if not destinataire:
        raise HTTPException(status_code=404, detail="Destinataire non trouvé")
    
    if current_user.role == "enseignant":
        # Profs peuvent envoyer aux parents de leurs étudiants et aux admins
        if destinataire.role == "parent":
            # Vérifier que l'étudiant est spécifié et appartient au prof, ou que le prof a des étudiants en commun avec ce parent
            if alerte_data.etudiant_id:
                if current_user.enseignant:
                    prof_etudiant_link = db.query(enseignant_etudiant).filter(
                        enseignant_etudiant.c.enseignant_id == current_user.enseignant.id,
                        enseignant_etudiant.c.etudiant_id == alerte_data.etudiant_id
                    ).first()
                    if not prof_etudiant_link:
                        raise HTTPException(status_code=403, detail="Vous ne pouvez pas contacter les parents d'étudiants qui ne sont pas les vôtres")
                else:
                    raise HTTPException(status_code=403, detail="Profil enseignant non trouvé")
            else:
                # Si pas d'étudiant spécifié, vérifier que le prof a au moins un étudiant en commun avec ce parent
                if current_user.enseignant and destinataire.parent:
                    common_students = db.query(enseignant_etudiant).join(
                        parent_etudiant,
                        enseignant_etudiant.c.etudiant_id == parent_etudiant.c.etudiant_id
                    ).filter(
                        enseignant_etudiant.c.enseignant_id == current_user.enseignant.id,
                        parent_etudiant.c.parent_id == destinataire.parent.id
                    ).first()
                    if not common_students:
                        raise HTTPException(status_code=403, detail="Vous n'avez pas d'étudiants en commun avec ce parent")
                else:
                    raise HTTPException(status_code=403, detail="Impossible de vérifier la relation enseignant-parent")
        elif destinataire.role not in ["admin"]:
            raise HTTPException(status_code=403, detail="Les enseignants ne peuvent contacter que les parents et les administrateurs")
            
    elif current_user.role == "parent":
        # Parents peuvent envoyer aux profs de leurs enfants et aux admins
        if destinataire.role == "enseignant":
            # Vérifier que l'étudiant appartient au parent
            if alerte_data.etudiant_id and current_user.parent:
                parent_etudiant_link = db.query(parent_etudiant).filter(
                    parent_etudiant.c.parent_id == current_user.parent.id,
                    parent_etudiant.c.etudiant_id == alerte_data.etudiant_id
                ).first()
                if not parent_etudiant_link:
                    raise HTTPException(status_code=403, detail="Vous ne pouvez contacter que les professeurs de vos enfants")
        elif destinataire.role not in ["admin"]:
            raise HTTPException(status_code=403, detail="Les parents ne peuvent contacter que les enseignants et les administrateurs")
            
    elif current_user.role == "etudiant":
        # Étudiants peuvent envoyer aux profs et admins
        if destinataire.role not in ["enseignant", "admin"]:
            raise HTTPException(status_code=403, detail="Les étudiants ne peuvent contacter que les enseignants et les administrateurs")
            
    elif current_user.role == "admin":
        # Admins peuvent envoyer à tout le monde
        pass
        
    else:
        raise HTTPException(status_code=403, detail="Rôle non autorisé")
    
    db_alerte = DBAlerte(
        expediteur_id=current_user.id,
        destinataire_id=alerte_data.destinataire_id,
        etudiant_id=alerte_data.etudiant_id,
        titre=alerte_data.titre,
        message=alerte_data.message,
        type_alerte=alerte_data.type_alerte,
        est_lu=0,
        traite=0
    )
    db.add(db_alerte)
    db.commit()
    db.refresh(db_alerte)
    
    # Enrichir la réponse pour Pydantic
    return {
        "id": db_alerte.id,
        "titre": db_alerte.titre,
        "message": db_alerte.message,
        "type_alerte": db_alerte.type_alerte,
        "date_rdv": db_alerte.date_rdv,
        "etudiant_id": db_alerte.etudiant_id,
        "destinataire_id": db_alerte.destinataire_id,
        "expediteur_id": db_alerte.expediteur_id,
        "expediteur_nom": current_user.full_name,
        "expediteur_email": current_user.email,
        "est_lu": False,
        "traite": False,
        "created_at": db_alerte.created_at
    }

@router.put("/{alerte_id}", response_model=PydanticAlerte)
async def mettre_a_jour_alerte(
    alerte_id: int,
    update: AlerteUpdate,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Met à jour le statut lu, traité ou la date de RDV d'une alerte."""
    db_alerte = db.query(DBAlerte).filter(DBAlerte.id == alerte_id).first()
    if not db_alerte:
        raise HTTPException(404, "Alerte non trouvée")
    
    # Permission de base : être l'expéditeur ou le destinataire (ou admin)
    is_sender = db_alerte.expediteur_id == current_user.id
    is_receiver = db_alerte.destinataire_id == current_user.id
    
    if not is_sender and not is_receiver and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Permission refusée")

    # Mises à jour simples
    if update.est_lu is not None:
        db_alerte.est_lu = 1 if update.est_lu else 0
    
    if update.traite is not None:
        db_alerte.traite = 1 if update.traite else 0
    
    # Mises à jour spéciales RDV
    if update.date_rdv is not None:
        # Seul le destinataire du RDV original peut fixer la date
        if is_receiver or current_user.role == "admin":
            db_alerte.date_rdv = update.date_rdv
            db_alerte.traite = 1
            
            # Créer une notification de confirmation pour l'autre partie
            dest_id = db_alerte.expediteur_id if is_receiver else db_alerte.destinataire_id
            
            confirm_alerte = DBAlerte(
                expediteur_id=current_user.id,
                destinataire_id=dest_id,
                etudiant_id=db_alerte.etudiant_id,
                titre=f"RDV confirmé - {db_alerte.titre}",
                message=f"Le rendez-vous a été planifié le {update.date_rdv.strftime('%d/%m/%Y à %H:%M')}.",
                type_alerte="RDV",
                date_rdv=update.date_rdv,
                est_lu=0,
                traite=0
            )
            db.add(confirm_alerte)
            
    db.commit()
    db.refresh(db_alerte)
    
    # Enrichir la réponse
    exp = db.query(DBUser).filter(DBUser.id == db_alerte.expediteur_id).first()
    return {
        "id": db_alerte.id,
        "titre": db_alerte.titre,
        "message": db_alerte.message,
        "type_alerte": db_alerte.type_alerte,
        "date_rdv": db_alerte.date_rdv,
        "etudiant_id": db_alerte.etudiant_id,
        "destinataire_id": db_alerte.destinataire_id,
        "expediteur_id": db_alerte.expediteur_id,
        "expediteur_nom": exp.full_name if exp else "Inconnu",
        "est_lu": bool(db_alerte.est_lu),
        "traite": bool(db_alerte.traite),
        "created_at": db_alerte.created_at
    }

@router.delete("/{alerte_id}")
async def supprimer_alerte(
    alerte_id: int,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    """Supprime (masque) une alerte pour l'utilisateur actuel."""
    db_alerte = db.query(DBAlerte).filter(DBAlerte.id == alerte_id).first()
    if not db_alerte:
        raise HTTPException(404, "Alerte non trouvée")
    
    if db_alerte.expediteur_id == current_user.id:
        db_alerte.expediteur_deleted = 1
    elif db_alerte.destinataire_id == current_user.id:
        db_alerte.destinataire_deleted = 1
    else:
        raise HTTPException(403, "Accès refusé")
        
    db.commit()
    return {"message": "Message supprimé"}
