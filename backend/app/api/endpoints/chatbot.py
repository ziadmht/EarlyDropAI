from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.app.core.security import decode_token
from ...db.base import get_db
from ...db.models import User
from ...services.chatbot_service import ChatbotService

security = HTTPBearer()
router = APIRouter()


@router.post("/chatbot/ask")
def ask_chatbot(
    request: dict,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    # 1. Récupérer le token
    token = credentials.credentials

    # 2. Décoder le token
    payload = decode_token(token)

    if not payload:
        return {"error": "Token invalide"}

    # 3. Récupérer email
    email = payload.get("sub")

    # 4. Trouver l'utilisateur
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return {"error": "Utilisateur non trouvé"}

    # 5. Appeler le chatbot
    service = ChatbotService(db, user)
    return service.get_response(request["message"])