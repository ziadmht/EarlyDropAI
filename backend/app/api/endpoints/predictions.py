from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ...db.base import get_db
from ...db.models import Etudiant, Prediction
from ...schemas.prediction import Prediction as PredictionSchema, PredictionRequest
from ...services.prediction_service import prediction_service
from ..deps import get_current_active_user

router = APIRouter(prefix="/predictions", tags=["Prédictions"])

@router.post("/", response_model=PredictionSchema)
async def predict(
    request: PredictionRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Effectue une prédiction à partir de données fournies"""
    
    # Vérifier si l'étudiant existe (si spécifié)
    if request.etudiant_id:
        etudiant = db.query(Etudiant).filter(Etudiant.id == request.etudiant_id).first()
        if not etudiant:
            raise HTTPException(404, "Étudiant non trouvé")
    
    try:
        # Faire la prédiction
        resultat = prediction_service.predict(request.donnees.dict())
    except Exception as e:
        raise HTTPException(500, f"Erreur de prédiction: {str(e)}")
    
    # Sauvegarder dans l'historique seulement si etudiant_id est fourni
    if request.etudiant_id:
        db_pred = Prediction(
            etudiant_id=request.etudiant_id,
            niveau_risque=resultat["niveau_risque"],
            probabilite_stable=resultat["probabilites"]["stable"],
            probabilite_warning=resultat["probabilites"]["warning"],
            probabilite_critical=resultat["probabilites"]["critical"],
            facteurs_importants=resultat["facteurs_importants"],
            version_modele="v1"
        )
        db.add(db_pred)
        db.commit()
        db.refresh(db_pred)
        
        # Retourner un dictionnaire avec created_at
        return {
            "id": db_pred.id,
            "etudiant_id": db_pred.etudiant_id,
            "niveau_risque": db_pred.niveau_risque,
            "probabilite_stable": db_pred.probabilite_stable,
            "probabilite_warning": db_pred.probabilite_warning,
            "probabilite_critical": db_pred.probabilite_critical,
            "facteurs_importants": db_pred.facteurs_importants,
            "version_modele": db_pred.version_modele,
            "date_prediction": db_pred.date_prediction.isoformat() if db_pred.date_prediction else datetime.now().isoformat(),
            "created_at": db_pred.created_at.isoformat() if db_pred.created_at else datetime.now().isoformat()
        }
    else:
        # Retourner la prédiction sans sauvegarder
        now = datetime.now()
        return {
            "id": 0,
            "etudiant_id": None,
            "niveau_risque": resultat["niveau_risque"],
            "probabilite_stable": resultat["probabilites"]["stable"],
            "probabilite_warning": resultat["probabilites"]["warning"],
            "probabilite_critical": resultat["probabilites"]["critical"],
            "facteurs_importants": resultat["facteurs_importants"],
            "version_modele": "v1",
            "date_prediction": now.isoformat(),
            "created_at": now.isoformat()
        }

@router.get("/etudiant/{etudiant_id}/latest", response_model=PredictionSchema)
async def get_latest_prediction(
    etudiant_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Récupère la dernière prédiction d'un étudiant avec feedback"""
    prediction = db.query(Prediction).filter(
        Prediction.etudiant_id == etudiant_id
    ).order_by(Prediction.date_prediction.desc()).first()

    if not prediction:
        raise HTTPException(404, "Aucune prédiction trouvée pour cet étudiant")

    # Générer le feedback si des données académiques sont liées
    feedback = []
    if prediction.donnees_academiques:
        donnees = prediction.donnees_academiques
        features = {
            "nombre_absences": donnees.nombre_absences,
            "notes_controles": donnees.notes_controles,
            "notes_examens": donnees.notes_examens or 12.0,
            "retards": donnees.retards,
            "participation_cours": donnees.participation_cours,
            "temps_etude_estime": donnees.temps_etude_estime
        }
        feedback = prediction_service.generate_feedback(features)

    # Retourner un dictionnaire avec created_at et feedback
    return {
        "id": prediction.id,
        "etudiant_id": prediction.etudiant_id,
        "niveau_risque": prediction.niveau_risque,
        "probabilite_stable": prediction.probabilite_stable,
        "probabilite_warning": prediction.probabilite_warning,
        "probabilite_critical": prediction.probabilite_critical,
        "facteurs_importants": prediction.facteurs_importants,
        "version_modele": prediction.version_modele,
        "date_prediction": prediction.date_prediction,
        "created_at": prediction.created_at,
        "feedback_messages": feedback
    }

@router.get("/etudiant/{etudiant_id}/historique", response_model=List[PredictionSchema])
async def get_prediction_history(
    etudiant_id: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """Récupère l'historique des prédictions d'un étudiant avec feedback"""
    predictions = db.query(Prediction).filter(
        Prediction.etudiant_id == etudiant_id
    ).order_by(Prediction.date_prediction.desc()).offset(skip).limit(limit).all()

    # Retourner une liste de dictionnaires
    result = []
    for pred in predictions:
        feedback = []
        if pred.donnees_academiques:
            donnees = pred.donnees_academiques
            features = {
                "nombre_absences": donnees.nombre_absences,
                "notes_controles": donnees.notes_controles,
                "notes_examens": donnees.notes_examens or 12.0,
                "retards": donnees.retards,
                "participation_cours": donnees.participation_cours,
                "temps_etude_estime": donnees.temps_etude_estime
            }
            feedback = prediction_service.generate_feedback(features)

        result.append({
            "id": pred.id,
            "etudiant_id": pred.etudiant_id,
            "niveau_risque": pred.niveau_risque,
            "probabilite_stable": pred.probabilite_stable,
            "probabilite_warning": pred.probabilite_warning,
            "probabilite_critical": pred.probabilite_critical,
            "facteurs_importants": pred.facteurs_importants,
            "version_modele": pred.version_modele,
            "date_prediction": pred.date_prediction,
            "created_at": pred.created_at,
            "feedback_messages": feedback
        })

    return result