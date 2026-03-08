import joblib

# 1. Charger le modèle
model = joblib.load('backend/ml_model/model_rf.pkl')

# 2. SIMULATION : Change les chiffres ici pour tester !
# [Absences, Note_Ctrl, Note_Exam, Retards, Participation, Temps_Etude]
cas_etudiant = [[25, 4, 3, 15, 1, 2]] # Ici : mauvais élève fictif

# 3. Calcul du Score 0-100
# predict_proba nous donne les chances pour [Stable, Warning, Critical]
probabilites = model.predict_proba(cas_etudiant)[0]

# On calcule le score de risque final
# (Probabilité de Warning * 50) + (Probabilité de Critical * 100)
risk_score = (probabilites[1] * 50) + (probabilites[2] * 100)

# 4. Affichage du résultat
print("=== RÉSULTAT DE LA PRÉDICTION ===")
print(f"Probabilité Stable   : {probabilites[0]*100:.1f}%")
print(f"Probabilité Warning  : {probabilites[1]*100:.1f}%")
print(f"Probabilité Critical : {probabilites[2]*100:.1f}%")
print("-" * 30)
print(f"SCORE DE RISQUE FINAL : {risk_score:.2f} / 100")