import sqlite3
import os

db_path = "backend/earlydrop.db"
if os.path.exists(db_path):
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("PRAGMA table_info(alertes)")
        columns = [row[1] for row in cursor.fetchall()]
        if "date_rdv" not in columns:
            cursor.execute("ALTER TABLE alertes ADD COLUMN date_rdv DATETIME;")
            conn.commit()
            print("Colonne 'date_rdv' ajoutée avec succès dans backend/earlydrop.db !")
        else:
            print("La colonne 'date_rdv' existe déjà dans backend/earlydrop.db.")
        conn.close()
    except Exception as e:
        print(f"Erreur lors de la mise à jour : {e}")
else:
    print(f"Base de données '{db_path}' introuvable.")
