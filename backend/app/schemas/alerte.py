from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class AlerteBase(BaseModel):
    titre: str
    message: str
    type_alerte: str  # "CRITICAL", "RDV", "INFO"
    etudiant_id: Optional[int] = None
    destinataire_id: int

class AlerteCreate(AlerteBase):
    pass

class AlerteUpdate(BaseModel):
    est_lu: bool

class Alerte(AlerteBase):
    id: int
    expediteur_id: int
    expediteur_nom: Optional[str] = None
    expediteur_email: Optional[str] = None
    expediteur_telephone: Optional[str] = None
    est_lu: bool
    created_at: datetime

    class Config:
        from_attributes = True
