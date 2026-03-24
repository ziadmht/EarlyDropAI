from pydantic import BaseModel
from typing import Optional, TYPE_CHECKING
from datetime import datetime

class EtudiantBase(BaseModel):
    numero_etudiant: str
    nom: str
    prenom: str
    filiere: str
    promotion: str

class EtudiantCreate(EtudiantBase):
    user_id: Optional[int] = None
    email: Optional[str] = None
    password: Optional[str] = "password123"

class EtudiantUpdate(BaseModel):
    nom: Optional[str] = None
    prenom: Optional[str] = None
    filiere: Optional[str] = None
    promotion: Optional[str] = None

class EtudiantInDB(EtudiantBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    derniere_prediction: Optional["Prediction"] = None
    derniere_donnee_academique: Optional["DonneesAcademiquesBase"] = None
    
    class Config:
        from_attributes = True

class Etudiant(EtudiantInDB):
    pass

# Import at the end to avoid circularity
from .prediction import Prediction
from .donnees_academiques import DonneesAcademiquesBase

# Re-evaluate forward references
EtudiantInDB.model_rebuild()
Etudiant.model_rebuild()
