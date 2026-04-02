# backend/app/db/models.py
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .base import Base

# Table de liaison pour la relation Many-to-Many entre Parents et Étudiants
parent_etudiant = Table(
    "parent_etudiant",
    Base.metadata,
    Column("parent_id", Integer, ForeignKey("parents.id", ondelete="CASCADE"), primary_key=True),
    Column("etudiant_id", Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), primary_key=True),
    Column("created_at", DateTime(timezone=True), server_default=func.now())
)

# Table de liaison pour la relation Many-to-Many entre Enseignants et Étudiants (Liste de classe)
enseignant_etudiant = Table(
    "enseignant_etudiant",
    Base.metadata,
    Column("enseignant_id", Integer, ForeignKey("enseignants.id", ondelete="CASCADE"), primary_key=True),
    Column("etudiant_id", Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), primary_key=True),
    Column("created_at", DateTime(timezone=True), server_default=func.now())
)

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # "admin", "enseignant", "etudiant", "parent"
    is_active = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relations
    etudiant = relationship("Etudiant", back_populates="user", uselist=False)
    parent = relationship("Parent", back_populates="user", uselist=False)
    enseignant = relationship("Enseignant", back_populates="user", uselist=False)

class Enseignant(Base):
    __tablename__ = "enseignants"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    nom = Column(String, nullable=True)
    prenom = Column(String, nullable=True)
    matiere = Column(String, nullable=True)
    telephone = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relations
    user = relationship("User", back_populates="enseignant")
    etudiants = relationship("Etudiant", secondary=enseignant_etudiant, back_populates="enseignants")

class Parent(Base):
    __tablename__ = "parents"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    nom = Column(String, nullable=True)
    prenom = Column(String, nullable=True)
    telephone = Column(String, nullable=True)
    adresse = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relations
    user = relationship("User", back_populates="parent")
    enfants = relationship("Etudiant", secondary=parent_etudiant, back_populates="parents")

class Etudiant(Base):
    __tablename__ = "etudiants"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    numero_etudiant = Column(String, unique=True, index=True, nullable=False)
    nom = Column(String, nullable=False)
    prenom = Column(String, nullable=False)
    filiere = Column(String, nullable=False)
    promotion = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relations
    user = relationship("User", back_populates="etudiant")
    parents = relationship("Parent", secondary=parent_etudiant, back_populates="enfants")
    enseignants = relationship("Enseignant", secondary=enseignant_etudiant, back_populates="etudiants")
    donnees_academiques = relationship("DonneesAcademiques", back_populates="etudiant", cascade="all, delete-orphan", order_by="desc(DonneesAcademiques.id)")
    predictions = relationship("Prediction", back_populates="etudiant", cascade="all, delete-orphan", order_by="desc(Prediction.date_prediction)")
    alertes = relationship("Alerte", cascade="all, delete-orphan")
    recommandations = relationship("Recommandation", cascade="all, delete-orphan")

    @property
    def derniere_prediction(self):
        return self.predictions[0] if self.predictions else None

    @property
    def derniere_donnee_academique(self):
        return self.donnees_academiques[0] if self.donnees_academiques else None

class DonneesAcademiques(Base):
    __tablename__ = "donnees_academiques"
    
    id = Column(Integer, primary_key=True, index=True)
    etudiant_id = Column(Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), nullable=False)
    date_saisie = Column(DateTime(timezone=True), server_default=func.now())
    semestre = Column(Integer, nullable=False)  # 1 ou 2
    
    # Variables du cahier des charges (section 5)
    nombre_absences = Column(Integer, nullable=False)
    notes_controles = Column(Float, nullable=False)
    notes_examens = Column(Float, nullable=True)
    retards = Column(Integer, nullable=False, default=0)
    participation_cours = Column(Integer, nullable=False)  # 1-5
    temps_etude_estime = Column(Float, nullable=False)
    module = Column(String, nullable=True)
    
    # Relations
    etudiant = relationship("Etudiant", back_populates="donnees_academiques")

class Prediction(Base):
    __tablename__ = "predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    etudiant_id = Column(Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), nullable=False)
    donnees_academiques_id = Column(Integer, ForeignKey("donnees_academiques.id", ondelete="SET NULL"), nullable=True)
    date_prediction = Column(DateTime(timezone=True), server_default=func.now())
    
    # 👇 NOUVEAU CHAMP AJOUTÉ (conforme au cahier des charges)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    niveau_risque = Column(Integer, nullable=False)  # 0: Stable, 1: Warning, 2: Critical
    probabilite_stable = Column(Float, nullable=True)
    probabilite_warning = Column(Float, nullable=True)
    probabilite_critical = Column(Float, nullable=True)
    facteurs_importants = Column(JSON, nullable=True)
    version_modele = Column(String, nullable=True)
    
    # Relations
    etudiant = relationship("Etudiant", back_populates="predictions")
    donnees_academiques = relationship("DonneesAcademiques")

    @property
    def feedback_messages(self):
        from ..core.feedback import generate_feedback_messages
        if not self.donnees_academiques:
            return ["On croit en toi ! Utilise ces indicateurs pour progresser et sécuriser ton année."]
        
        features = {
            "nombre_absences": self.donnees_academiques.nombre_absences,
            "notes_controles": self.donnees_academiques.notes_controles,
            "participation_cours": self.donnees_academiques.participation_cours,
            "retards": self.donnees_academiques.retards
        }
        return generate_feedback_messages(features)

class Alerte(Base):
    __tablename__ = "alertes"
    
    id = Column(Integer, primary_key=True, index=True)
    expediteur_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    destinataire_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    etudiant_id = Column(Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), nullable=True)
    titre = Column(String)
    message = Column(String)
    type_alerte = Column(String)  # "CRITICAL", "RDV", "INFO", "MESSAGE"
    date_rdv = Column(DateTime(timezone=True), nullable=True) # Nouveau champ
    est_lu = Column(Integer, default=0)
    traite = Column(Integer, default=0) # 0: En cours, 1: Terminé
    expediteur_deleted = Column(Integer, default=0)
    destinataire_deleted = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Recommandation(Base):
    __tablename__ = "recommandations"
    
    id = Column(Integer, primary_key=True, index=True)
    etudiant_id = Column(Integer, ForeignKey("etudiants.id", ondelete="CASCADE"), nullable=False)
    prediction_id = Column(Integer, ForeignKey("predictions.id", ondelete="CASCADE"), nullable=False)
    titre = Column(String, nullable=False)
    description = Column(String, nullable=False)
    type_recommandation = Column(String, nullable=False)  # "tutorat", "rattrapage", "entretien"
    est_appliquee = Column(Integer, default=0)
    date_application = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())