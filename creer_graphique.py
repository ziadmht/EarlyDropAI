import matplotlib.pyplot as plt
import joblib

model = joblib.load('backend/ml_model/model_rf.pkl')
features = ['Absences', 'Notes Ctrl', 'Notes Exam', 'Retards', 'Participation', 'Etude']
importances = model.feature_importances_

plt.figure(figsize=(10, 6))
plt.barh(features, importances, color='skyblue')
plt.xlabel('Importance (%)')
plt.title('Quels facteurs influencent le risque d\'échec ?')
plt.savefig('importance_facteurs.png') # Sauvegarde l'image
print("Le graphique a été enregistré sous le nom 'importance_facteurs.png'")