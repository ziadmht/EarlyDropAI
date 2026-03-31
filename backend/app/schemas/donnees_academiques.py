from pydantic import BaseModel, Field
from typing import Optional

class DonneesAcademiquesBase(BaseModel):
    # Relaxed validation to prevent 500 errors from dirty data
    nombre_absences: int = Field(0, ge=0)
    notes_controles: float = Field(0.0, ge=0, le=100)
    notes_examens: Optional[float] = Field(None, ge=0, le=100)
    retards: int = Field(0, ge=0)
    participation_cours: int = Field(0, ge=0, le=100)
    temps_etude_estime: float = Field(0.0, ge=0)
    semestre: Optional[int] = Field(1, ge=1, le=2)
    module: Optional[str] = None

    class Config:
        from_attributes = True
