import joblib
import numpy as np
from pathlib import Path
from ..core.feedback import generate_feedback_messages

class PredictionService:
    def __init__(self):
        self.model = None
        self.features_order = [
            'nombre_absences',
            'notes_controles', 
            'notes_examens',
            'retards',
            'participation_cours',
            'temps_etude_estime'
        ]
        self.model_path = Path("ml_model/model_rf.pkl")
        self.load_model()
    
    def load_model(self):
        """Charge le modèle ML"""
        if self.model_path.exists():
            self.model = joblib.load(self.model_path)
            print(f"✅ Modèle chargé depuis {self.model_path}")
            
            # Récupérer l'importance des features si disponible
            if hasattr(self.model, 'feature_importances_'):
                self.feature_importance = dict(zip(
                    self.features_order,
                    self.model.feature_importances_.tolist()
                ))
                print("✅ Importance des features disponible")
        else:
            print(f"❌ Modèle non trouvé dans {self.model_path}")
            self.model = None
    
    def predict(self, features: dict):
        """
        Prédit le niveau de risque à partir des features
        features doit contenir toutes les clés de features_order
        """
        if not self.model:
            raise Exception("Modèle non chargé")
        
        # Préparer les données dans l'ordre attendu
        X = np.array([[features[f] for f in self.features_order]])
        
        # Prédiction
        niveau = int(self.model.predict(X)[0])
        
        # Probabilités
        probas = None
        if hasattr(self.model, 'predict_proba'):
            probas = self.model.predict_proba(X)[0].tolist()
        
        return {
            "niveau_risque": niveau,
            "probabilites": {
                "stable": probas[0] if probas else None,
                "warning": probas[1] if probas else None,
                "critical": probas[2] if probas else None
            },
            "facteurs_importants": getattr(self, 'feature_importance', None),
            "feedback_messages": self.generate_feedback(features)
        }

    def generate_feedback(self, features: dict) -> list:
        return generate_feedback_messages(features)

# Instance unique
prediction_service = PredictionService()
