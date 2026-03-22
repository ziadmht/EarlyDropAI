import sqlite3
conn = sqlite3.connect('backend/earlydrop.db')
cursor = conn.cursor()
cursor.execute("SELECT id, email, role FROM users")
users = cursor.fetchall()
print("\n--- Utilisateurs dans la base de données ---")
for user in users:
    print(f"ID: {user[0]} | Email: {user[1]} | Rôle: {user[2]}")
conn.close()
