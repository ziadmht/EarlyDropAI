from sqlalchemy.orm import Session
from ..db.models import User, Prediction, Etudiant

class ChatbotService:
    def __init__(self, db: Session, user: User):
        self.db = db
        self.user = user
        self.student = db.query(Etudiant).filter(Etudiant.user_id == user.id).first()

    def get_latest_prediction(self):
        if not self.student:
            return None
        return self.db.query(Prediction).filter(
            Prediction.etudiant_id == self.student.id
        ).order_by(Prediction.date_prediction.desc()).first()

    def get_response(self, user_message: str):
        user_message = user_message.lower()
        prediction = self.get_latest_prediction()
        
        # Risk levels: 0 (Stable), 1 (Warning), 2 (Critical)
        risk_level = prediction.niveau_risque if prediction else 0
        risk_score = prediction.probabilite_critical if prediction else 0.0

        if "bonjour" in user_message or "salut" in user_message:
            return self._greeting_response(risk_level)

        if "conseil" in user_message:
            return self._advice_response(risk_level, risk_score)

        if "solution" in user_message:
            return self._solution_response(risk_level)

        return {
            "message": "Je suis là pour t'aider à réussir. Tu peux me demander un conseil sur ta situation actuelle ou des solutions concrètes pour progresser. Que souhaites-tu faire ?",
            "intent": "help",
            "success": True
        }

    def _greeting_response(self, risk_level):
        name = self.user.full_name.split()[0]
        if risk_level == 0:
            msg = f"Bonjour {name} ! 👋 Tout semble bien se passer pour toi. Comment puis-je t'aider aujourd'hui ?"
        elif risk_level == 1:
            msg = f"Salut {name} ! Je remarque quelques points de vigilance dans ton parcours. On regarde ça ensemble ? 👋"
        else:
            msg = f"Bonjour {name}. Je suis là pour t'épauler car ta situation actuelle demande une attention particulière. On trouve une solution ? 🤝"
        
        return {"message": msg, "intent": "greeting", "success": True}

    def _advice_response(self, risk_level, risk_score):
        if risk_level == 0:
            return {
                "message": "Continue sur cette lancée ! Ta régularité est ta plus grande force. Mon conseil : commence à anticiper les prochains modules pour garder ton avance. 🚀",
                "intent": "advice",
                "success": True
            }
        elif risk_level == 1:
            return {
                "message": f"Ton score de risque est de {int(risk_score*100)}%. Pas de panique, mais c'est le moment d'ajuster le tir. Mon conseil : identifie le module qui te pose le plus de problèmes et consacre-lui 30 min de plus par jour. 📉",
                "intent": "advice",
                "success": True
            }
        else:
            return {
                "message": "Attention, la situation devient critique. Mon conseil : ne reste pas seul. Contacte tes délégués ou tes professeurs dès demain. Il est encore temps de réagir, mais chaque jour compte. ⚠️",
                "intent": "advice",
                "success": True
            }

    def _solution_response(self, risk_level):
        if risk_level == 0:
            return {
                "message": "Pour exceller encore plus, je te propose : \n1. Devenir tuteur pour aider tes camarades (excellent pour consolider tes acquis).\n2. Participer aux projets de recherche de l'école.\n3. Préparer une certification complémentaire.",
                "intent": "solution",
                "success": True
            }
        elif risk_level == 1:
            return {
                "message": "Voici des actions concrètes :\n1. Rejoins le groupe de révision de ta promotion sur Teams.\n2. Utilise la bibliothèque numérique pour les exercices d'application.\n3. Fixe-toi des micro-objectifs quotidiens pour reprendre confiance.",
                "intent": "solution",
                "success": True
            }
        else:
            return {
                "message": "Plan d'action d'urgence :\n1. Sollicite un entretien avec ton responsable de filière.\n2. Inscris-toi aux séances de tutorat intensif.\n3. Priorise les modules à fort coefficient pour limiter les dégâts.",
                "intent": "solution",
                "success": True
            }