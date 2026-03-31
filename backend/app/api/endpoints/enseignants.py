from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...db.base import get_db
from ...db.models import User as DBUser, Enseignant as DBEnseignant, Etudiant as DBEtudiant, DonneesAcademiques, Prediction
from ...schemas.enseignant import Enseignant as PydanticEnseignant, SaisieDonneesEnseignant
from ...schemas.etudiant import Etudiant as PydanticEtudiant
from ..deps import get_current_enseignant, get_current_active_user, get_current_admin
from ...services.prediction_service import prediction_service

from ...core.security import get_password_hash

router = APIRouter(prefix="/enseignants", tags=["Enseignants"])

@router.get("/", response_model=List[PydanticEnseignant])
async def lire_tous_enseignants(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    return db.query(DBEnseignant).all()

@router.post("/", status_code=status.HTTP_201_CREATED)
async def creer_enseignant(
    data: dict, # email, nom, prenom, matiere, telephone, password
    db: Session = Depends(get_db),
    admin: DBUser = Depends(get_current_admin)
):
    # Créer le User
    hashed = get_password_hash(data.get("password", "password123"))
    db_user = DBUser(
        email=data["email"],
        hashed_password=hashed,
        full_name=f"{data['nom']} {data['prenom']}",
        role="enseignant"
    )
    db.add(db_user)
    db.flush()
    
    # Créer le profil Enseignant
    db_prof = DBEnseignant(
        user_id=db_user.id,
        nom=data["nom"],
        prenom=data["prenom"],
        matiere=data["matiere"],
        telephone=data.get("telephone")
    )
    db.add(db_prof)
    db.commit()
    return {"message": "Professeur créé avec succès"}

@router.delete("/{id}")
async def supprimer_enseignant(
    id: int,
    db: Session = Depends(get_db),
    admin: DBUser = Depends(get_current_admin)
):
    prof = db.query(DBEnseignant).filter(DBEnseignant.id == id).first()
    if prof:
        db.delete(prof.user)
        db.delete(prof)
        db.commit()
    return {"message": "Supprimé"}

@router.get("/me", response_model=PydanticEnseignant)
async def lire_mon_profil(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_active_user)
):
    enseignant = db.query(DBEnseignant).filter(DBEnseignant.user_id == current_user.id).first()
    if not enseignant:
        raise HTTPException(status_code=404, detail="Profil enseignant non trouvé")
    return enseignant

@router.get("/mes-etudiants", response_model=List[PydanticEtudiant])
async def lire_mes_etudiants(
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_enseignant)
):
    enseignant = db.query(DBEnseignant).filter(DBEnseignant.user_id == current_user.id).first()
    if not enseignant:
        raise HTTPException(status_code=404, detail="Profil enseignant non trouvé")
    return enseignant.etudiants

@router.post("/saisie-donnees", status_code=status.HTTP_201_CREATED)
async def saisir_donnees(
    data: SaisieDonneesEnseignant,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_enseignant)
):
    # 1. Enregistrer la donnée académique
    nouvelle_donnee = DonneesAcademiques(
        etudiant_id=data.etudiant_id,
        semestre=data.semestre,
        nombre_absences=data.nombre_absences,
        notes_controles=data.notes_controles,
        retards=data.retards,
        participation_cours=data.participation_cours,
        temps_etude_estime=data.temps_etude_estime,
        module=data.module
    )
    db.add(nouvelle_donnee)
    db.flush()

    # 2. Déclencher l'IA (Prédiction) immédiatement
    try:
        # On prépare les features pour l'IA (en s'assurant de la cohérence avec le modèle RF)
        # Note: Dans le CSV d'origine, les notes sont souvent des ratios (ex: 0.7)
        # Mais ici on garde les valeurs réelles saisies pour la table DB.
        # Le service de prédiction doit gérer l'échelle si nécessaire.
        
        features = {
            "nombre_absences": data.nombre_absences,
            "notes_controles": data.notes_controles,
            "notes_examens": 12.0, # Valeur neutre si non fournie
            "retards": data.retards,
            "participation_cours": data.participation_cours,
            "temps_etude_estime": data.temps_etude_estime
        }
        
        resultat = prediction_service.predict(features)
        
        nouvelle_prediction = Prediction(
            etudiant_id=data.etudiant_id,
            donnees_academiques_id=nouvelle_donnee.id,
            niveau_risque=resultat["niveau_risque"],
            probabilite_stable=resultat["probabilites"]["stable"],
            probabilite_warning=resultat["probabilites"]["warning"],
            probabilite_critical=resultat["probabilites"]["critical"],
            facteurs_importants=resultat["facteurs_importants"],
            version_modele="v1"
        )
        db.add(nouvelle_prediction)
        db.commit()
        
        return {
            "status": "success",
            "message": "Données et prédiction enregistrées",
            "risque": resultat["niveau_risque"]
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction: {str(e)}")

@router.get("/etudiant/{etudiant_id}/parent-contact")
async def obtenir_contact_parent(
    etudiant_id: int,
    db: Session = Depends(get_db),
    current_user: DBUser = Depends(get_current_enseignant)
):
    etudiant = db.query(DBEtudiant).filter(DBEtudiant.id == etudiant_id).first()
    if not etudiant:
        raise HTTPException(status_code=404, detail="Étudiant non trouvé")
    
    parents = etudiant.parents
    if not parents:
        return {"message": "Aucun parent associé", "parents": []}
    
    return {
        "etudiant": f"{etudiant.nom} {etudiant.prenom}",
        "parents": [
            {
                "id": p.id,
                "user_id": p.user_id,
                "nom_complet": f"{p.nom} {p.prenom}",
                "email": p.user.email if p.user else "N/A",
                "telephone": p.telephone
            } for p in parents
        ]
    }
