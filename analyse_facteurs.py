import joblib
import pandas as pd

# 1. On charge ton modèle (le cerveau que tu as créé)
model = joblib.load('backend/ml_model/model_rf.pkl')

# 2. Liste des critères dans l'ordre exact du dataset
features = [
    'Absences', 
    'Notes Contrôles', 
    'Notes Examens', 
    'Retards', 
    'Participation', 
    'Temps d\'étude'
]

# 3. Récupérer l'importance de chaque critère (en %)
importances = model.feature_importances_

print("=== ANALYSE DE L'IA (POUR LE JURY) ===")
# On affiche chaque critère avec son poids dans la décision
for i in range(len(features)):
    print(f"Facteur : {features[i]} | Importance : {importances[i]*100:.2f}%")

print("\nConseil : Le facteur avec le % le plus haut est celui qui influence le plus le risque.")