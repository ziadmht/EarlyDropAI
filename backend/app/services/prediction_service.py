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
        # Utiliser un chemin absolu pour le modèle
        base_dir = Path(__file__).parent.parent.parent
        self.model_path = base_dir / "ml_model" / "model_rf.pkl"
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
        
        # Prédiction brute du modèle
        raw_niveau = int(self.model.predict(X)[0])
        
        # Probabilités brutes
        probas = [0.0, 0.0, 0.0]
        if hasattr(self.model, 'predict_proba'):
            probas = self.model.predict_proba(X)[0].tolist()
        
        # --- RÈGLE MÉTIER (SOUPLESSE) ---
        # Si la note est correcte (> 10), on adoucit le risque
        note_moyenne = (features.get('notes_controles', 0) + features.get('notes_examens', 10)) / 2
        
        final_niveau = raw_niveau
        final_probas = probas.copy()
        
        if note_moyenne >= 10:
            # On ne peut pas être en risque "Critique" (2) avec une moyenne > 10
            if final_niveau == 2:
                final_niveau = 1 # On passe en "Attention" seulement
            
            # On booste un peu la probabilité de stabilité si la note est correcte
            # Pour éviter le 100% de risque affiché au Dashboard
            if final_probas[0] < 0.3:
                diff = 0.3 - final_probas[0]
                final_probas[0] = 0.3
                # On retire l'excédent de la probabilité critique
                final_probas[2] = max(0, final_probas[2] - diff)
        
        return {
            "niveau_risque": final_niveau,
            "probabilites": {
                "stable": final_probas[0],
                "warning": final_probas[1],
                "critical": final_probas[2]
            },
            "facteurs_importants": getattr(self, 'feature_importance', None),
            "feedback_messages": self.generate_feedback(features)
        }

    def generate_feedback(self, features: dict) -> list:
        return generate_feedback_messages(features)

# Instance unique
prediction_service = PredictionService()
