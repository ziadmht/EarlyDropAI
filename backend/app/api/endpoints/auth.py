from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta
from ...db.base import get_db
from ...db.models import User as DBUser, Etudiant, Parent, Enseignant
from ...schemas.auth import LoginRequest, LoginResponse
from ...schemas.user import UserCreate, User as PydanticUser
from ...core.security import verify_password, create_access_token, get_password_hash
from ...core.config import settings
from ..deps import get_current_active_user, get_current_admin

router = APIRouter(prefix="/auth", tags=["Authentification"])

@router.post("/register", response_model=PydanticUser)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    print("="*50)
    print("🚀 DÉBUT DE L'INSCRIPTION")
    print(f"📧 Email reçu: {user_data.email}")
    print(f"👤 Nom: {user_data.full_name}")
    print(f"🎭 Rôle: {user_data.role}")
    
    try:
        print("🔍 Vérification de l'email...")
        existing = db.query(DBUser).filter(DBUser.email == user_data.email).first()
        if existing:
            print("❌ Email déjà utilisé")
            raise HTTPException(400, "Email déjà utilisé")
        print("✅ Email disponible")
        
        print("🔐 Hachage du mot de passe...")
        hashed = get_password_hash(user_data.password)
        print(f"✅ Mot de passe haché: {hashed[:30]}...")
        
        print("👤 Création de l'utilisateur...")
        db_user = DBUser(
            email=user_data.email,
            hashed_password=hashed,
            full_name=user_data.full_name,
            role=user_data.role,
            is_active=1
        )
        
        db.add(db_user)
        db.flush()
        
        # Création du profil spécifique selon le rôle
        if user_data.role == "etudiant":
            print(f"🎓 Création profil Étudiant pour ID {db_user.id}")
            nouveau_etudiant = Etudiant(
                user_id=db_user.id,
                numero_etudiant=f"E{db_user.id:04d}",
                prenom=user_data.full_name.split()[0],
                nom=user_data.full_name.split()[-1] if len(user_data.full_name.split()) > 1 else "",
                filiere="À définir",
                promotion="À définir"
            )
            db.add(nouveau_etudiant)
        elif user_data.role == "parent":
            print(f"👨‍👩‍👧 Création profil Parent pour ID {db_user.id}")
            nouveau_parent = Parent(
                user_id=db_user.id,
                prenom=user_data.full_name.split()[0],
                nom=user_data.full_name.split()[-1] if len(user_data.full_name.split()) > 1 else ""
            )
            db.add(nouveau_parent)
        elif user_data.role == "enseignant":
            print(f"👨‍🏫 Création profil Enseignant pour ID {db_user.id}")
            nouveau_enseignant = Enseignant(
                user_id=db_user.id,
                prenom=user_data.full_name.split()[0],
                nom=user_data.full_name.split()[-1] if len(user_data.full_name.split()) > 1 else "",
                matiere="À définir"
            )
            db.add(nouveau_enseignant)
            
        db.commit()
        db.refresh(db_user)
        print(f"✅ Utilisateur {user_data.role} créé avec ID: {db_user.id}")
        
        print("🎉 INSCRIPTION RÉUSSIE !")
        print("="*50)
        return db_user
        
    except HTTPException as he:
        print(f"⚠️ Erreur HTTP: {he.detail}")
        print("="*50)
        raise he
    except Exception as e:
        print(f"💥 ERREUR INATTENDUE: {str(e)}")
        print("="*50)
        raise HTTPException(500, f"Erreur interne: {str(e)}")

@router.post("/login", response_model=LoginResponse)
async def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    print("="*50)
    print("🚀 DÉBUT DE LA CONNEXION")
    print(f"📧 Email: {login_data.email}")
    
    try:
        user = db.query(DBUser).filter(DBUser.email == login_data.email).first()
        if not user:
            print("❌ Utilisateur non trouvé")
            raise HTTPException(401, "Email ou mot de passe incorrect")
        print(f"✅ Utilisateur trouvé: {user.full_name}")
        
        if not verify_password(login_data.password, user.hashed_password):
            print("❌ Mot de passe incorrect")
            raise HTTPException(401, "Email ou mot de passe incorrect")
        print("✅ Mot de passe valide")
        
        if not user.is_active:
            print("❌ Compte désactivé")
            raise HTTPException(400, "Compte désactivé")
        
        token = create_access_token(
            data={"sub": user.email, "role": user.role},
            expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )
        print(f"✅ Token créé: {token[:30]}...")
        
        print("🎉 CONNEXION RÉUSSIE !")
        print("="*50)
        
        return LoginResponse(
            access_token=token,
            token_type="bearer",
            role=user.role,
            full_name=user.full_name,
            email=user.email
        )
        
    except HTTPException as he:
        print(f"⚠️ Erreur HTTP: {he.detail}")
        print("="*50)
        raise he
    except Exception as e:
        print(f"💥 ERREUR INATTENDUE: {str(e)}")
        print("="*50)
        raise HTTPException(500, f"Erreur interne: {str(e)}")

@router.post("/reset-password")
async def reset_password(
    data: dict,
    db: Session = Depends(get_db),
    admin: DBUser = Depends(get_current_admin)
):
    """Permet à l'admin de changer le mot de passe de n'importe quel utilisateur."""
    user = db.query(DBUser).filter(DBUser.id == data.get("user_id")).first()
    if not user:
        raise HTTPException(404, "Utilisateur non trouvé")

    user.hashed_password = get_password_hash(data.get("new_password"))
    db.commit()
    return {"message": f"Mot de passe de {user.full_name} mis à jour avec succès"}

@router.get("/me", response_model=PydanticUser)
async def read_users_me(current_user: DBUser = Depends(get_current_active_user)):
    print("="*50)
    print("🚀 PROFIL UTILISATEUR")
    print(f"👤 Utilisateur: {current_user.full_name}")
    print(f"📧 Email: {current_user.email}")
    print(f"🎭 Rôle: {current_user.role}")
    print("="*50)
    return current_user

@router.get("/test")
async def test():
    return {"message": "API fonctionne", "status": "ok"}