import sys
import os

# Chemin absolu de ce script
script_dir = os.path.dirname(os.path.abspath(__file__))

# Si on est à la racine, 'backend' est un sous-dossier
# Si on est déjà dans 'backend', le parent contient 'backend'
if os.path.exists(os.path.join(script_dir, 'backend')):
    sys.path.append(os.path.join(script_dir, 'backend'))
else:
    sys.path.append(script_dir)

from app.db.base import SessionLocal
from app.db.models import User, Enseignant, Etudiant
from app.core.security import get_password_hash

def create_teacher():
    db = SessionLocal()
    try:
        # 1. Créer l'utilisateur Enseignant
        email = "prof@emsi.ma"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                email=email,
                hashed_password=get_password_hash("prof123"),
                full_name="Professeur Ahmed",
                role="enseignant",
                is_active=1
            )
            db.add(user)
            db.flush()
            print(f"✅ Utilisateur {email} créé")
        
        # 2. Créer le profil Enseignant
        enseignant = db.query(Enseignant).filter(Enseignant.user_id == user.id).first()
        if not enseignant:
            enseignant = Enseignant(
                user_id=user.id,
                nom="Ahmed",
                prenom="Professeur",
                matiere="Informatique / IA"
            )
            db.add(enseignant)
            db.flush()
            print("✅ Profil Enseignant créé")
        
        # 3. Lui affecter les 10 premiers étudiants
        etudiants = db.query(Etudiant).limit(10).all()
        enseignant.etudiants = etudiants
        db.commit()
        print(f"✅ {len(etudiants)} étudiants affectés au Professeur Ahmed")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_teacher()
