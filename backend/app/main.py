from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .db.base import engine, Base
from .api.endpoints import auth, etudiants, predictions, parents, enseignants, alertes

# Création des tables dans la base de données
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
)

# Configuration du Middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex="http://.*", # Autorise toutes les origines HTTP (plus flexible pour le dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclusion des routes
app.include_router(auth.router, prefix="/api", tags=["Authentication"])
app.include_router(etudiants.router, prefix="/api", tags=["Étudiants"])
app.include_router(predictions.router, prefix="/api", tags=["Prédictions"])
app.include_router(parents.router, prefix="/api", tags=["Parents"])
app.include_router(enseignants.router, prefix="/api", tags=["Enseignants"])
app.include_router(alertes.router, prefix="/api", tags=["Alertes"])

@app.get("/")
async def root():
    return {
        "message": "🎓 EarlyDrop AI API",
        "version": settings.VERSION,
        "status": "opérationnelle"
    }

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "database": "connected",
        "environment": settings.ENVIRONMENT
    }