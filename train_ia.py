import pandas as pd
import os                               # Pour créer les dossiers automatiquement
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib                           # Pour sauvegarder le modèle final

# --- ETAPE 1 : Chargement ---
# Assure-toi que ton fichier est bien dans le dossier 'data/'
df = pd.read_csv('data/dataset_emsi_1000.csv')

# --- ETAPE 2 : Préparation ---
# On définit ce que l'IA regarde (X) et ce qu'elle doit deviner (y)
X = df[['nombre_absences', 'notes_controles', 'notes_examens', 'retards', 'participation_cours', 'temps_etude_estime']]
y = df['risque']

# On divise : 80% pour apprendre, 20% pour vérifier la précision
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# --- ETAPE 3 : Entraînement ---
# On utilise Random Forest comme demandé dans le cahier des charges
model = RandomForestClassifier(n_estimators=100, random_state=42)
print("L'IA est en train d'apprendre des 1000 exemples...")
model.fit(X_train, y_train)

# --- ETAPE 4 : Vérification ---
y_pred = model.predict(X_test)
precision = accuracy_score(y_test, y_pred)
print(f"Précision terminée ! Le modèle a raison dans {precision * 100:.2f}% des cas.")

# --- ETAPE 5 : Sauvegarde (Le livrable final) ---
# On crée le chemin demandé : backend/ml_model/
dossier_final = "backend/ml_model"
if not os.path.exists(dossier_final):
    os.makedirs(dossier_final)

# On enregistre le modèle sous le nom 'model_rf.pkl'
joblib.dump(model, os.path.join(dossier_final, 'model_rf.pkl'))

print(f"C'est gagné ! Le fichier est prêt ici : {dossier_final}/model_rf.pkl")