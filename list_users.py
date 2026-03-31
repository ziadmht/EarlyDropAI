import sqlite3
import os

db_path = 'backend/earlydrop.db'
if not os.path.exists(db_path):
    print(f"Error: {db_path} not found.")
else:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT email, full_name, role FROM users LIMIT 10;")
    users = cursor.fetchall()
    print("Users found:", users)
    conn.close()
