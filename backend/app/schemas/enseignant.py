from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class EnseignantBase(BaseModel):
    nom: Optional[str] = None
    prenom: Optional[str] = None
    matiere: Optional[str] = None
    telephone: Optional[str] = None

class EnseignantCreate(EnseignantBase):
    user_id: int

class EnseignantUpdate(EnseignantBase):
    pass

class Enseignant(EnseignantBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Schéma pour la saisie par le professeur
class SaisieDonneesEnseignant(BaseModel):
    etudiant_id: int
    semestre: int = 1
    nombre_absences: int  # Saisie en Heures
    retards: int          # Saisie en Nombre de fois
    notes_controles: float # Saisie sur 20
    participation_cours: int # 1 à 5 étoiles
    temps_etude_estime: float = 2.0 # Valeur par défaut
    module: str
