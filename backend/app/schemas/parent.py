# backend/app/schemas/parent.py
from pydantic import BaseModel
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

# Forward reference for circular dependencies
if TYPE_CHECKING:
    from .etudiant import Etudiant

class ParentBase(BaseModel):
    nom: Optional[str] = None
    prenom: Optional[str] = None
    telephone: Optional[str] = None
    adresse: Optional[str] = None

class ParentCreate(ParentBase):
    user_id: int

class ParentUpdate(ParentBase):
    pass

class ParentInDB(ParentBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class Parent(ParentInDB):
    # Les enfants ne sont inclus que si nécessaire
    enfants: Optional[List["Etudiant"]] = []

# Support des références circulaires si nécessaire
from .etudiant import Etudiant
Parent.model_rebuild()
