from pydantic import BaseModel
from typing import Optional, Dict, List, Any
from datetime import datetime
from .donnees_academiques import DonneesAcademiquesBase

class PredictionBase(BaseModel):
    niveau_risque: int
    probabilite_stable: Optional[float] = None
    probabilite_warning: Optional[float] = None
    probabilite_critical: Optional[float] = None
    facteurs_importants: Optional[Dict[str, Any]] = None
    version_modele: Optional[str] = None
    feedback_messages: Optional[List[str]] = None

class PredictionCreate(PredictionBase):
    etudiant_id: Optional[int] = None
    donnees_academiques_id: Optional[int] = None

class PredictionInDB(PredictionBase):
    id: int
    etudiant_id: Optional[int] = None
    donnees_academiques_id: Optional[int] = None
    date_prediction: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class Prediction(PredictionInDB):
    pass

class PredictionRequest(BaseModel):
    donnees: DonneesAcademiquesBase
    etudiant_id: Optional[int] = None