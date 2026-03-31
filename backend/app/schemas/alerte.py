from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class AlerteBase(BaseModel):
    titre: str
    message: str
    type_alerte: str  # "CRITICAL", "RDV", "INFO"
    date_rdv: Optional[datetime] = None
    etudiant_id: Optional[int] = None
    destinataire_id: int

class AlerteCreate(AlerteBase):
    pass

class AlerteUpdate(BaseModel):
    est_lu: Optional[bool] = None
    traite: Optional[bool] = None
    date_rdv: Optional[datetime] = None

class Alerte(AlerteBase):
    id: int
    expediteur_id: int
    expediteur_nom: Optional[str] = None
    expediteur_email: Optional[str] = None
    expediteur_telephone: Optional[str] = None
    est_lu: bool
    traite: bool
    date_rdv: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True
