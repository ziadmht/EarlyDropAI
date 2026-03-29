# 📝 Documentation des changements - Projet EarlyDrop AI
**Auteur :** Ton Nom
**Date :** 14 Mars 2026

## 🚀 Résumé pour l'équipe
L'intégration Front-End / Back-End est terminée. Le projet est maintenant 100% fonctionnel avec des données EMSI réalistes et une prédiction IA active.

---

## 📂 Fichiers Backend Modifiés
Voici la liste exacte des fichiers que j'ai touchés. Ziad, tu peux te baser là-dessus pour synchroniser ton code.

### 1. Base de données & Modèles (`backend/app/db/`)
*   **`models.py`** :
    *   `promotion` est maintenant un `String` (pour supporter "1AP", "3IIR").
    *   Ajout de `@property derniere_prediction` et `derniere_donnee_academique` pour l'API.

### 2. Schemas (`backend/app/schemas/`)
*   **`etudiant.py`** : Ajout des champs `derniere_prediction` et `derniere_donnee_academique` pour l'affichage Front.
*   **`donnees_academiques.py`** : Validation assouplie (0-100) pour accepter toutes les données brutes.

### 3. API & Configuration (`backend/app/api/`)
*   **`main.py`** : Ajout des ports `8080` et `8081` dans le CORS.
*   **`endpoints/etudiants.py`** : Limite d'affichage passée de 100 à 1000 étudiants.
*   **`deps.py`** : Ajout de logs pour debugger l'authentification.

### 4. Import & Data (`backend/scripts/`)
*   **`import_data.py`** :
    *   Génération de noms marocains (Youssef, Fatima...).
    *   Logique EMSI (1AP, 2AP, 3IIR, Info AI/Cyber).
    *   **NOUVEAU :** Les notes stockées en base sont converties sur 20 (affichage joli), mais l'IA utilise toujours les données brutes du CSV pour calculer le risque (précision maximale).

---

## 🛠️ Comment lancer le projet (Guide Complet)

### Prérequis
*   Python 3.9 (Obligatoire pour `scikit-learn` et `passlib`).
*   Node.js (v18+ recommandé).

### 1. Installation Backend
```bash
cd backend
# Créer un environnement virtuel Python 3.9
python -m venv venv3.9
# Activer l'environnement
.\venv3.9\Scripts\activate
# Installer les dépendances
pip install -r requirements.txt
```

### 2. Lancer le Backend
```bash
# Dans le dossier backend/ avec venv activé
python run.py
```
*L'API sera sur `http://127.0.0.1:8000`.*

### 3. Lancer le Frontend
```bash
cd frontend
npm install
npm run dev
```
*Le site sera sur `http://localhost:8081`.*

---

## 🔑 Accès Démo
*   **Email :** `admin@emsi.ma`
*   **Mot de passe :** `admin123`
