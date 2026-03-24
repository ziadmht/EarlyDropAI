import urllib.request
import json

BASE_URL = "http://127.0.0.1:8000/api"

def make_request(url, method="GET", data=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    
    encoded_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=encoded_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as f:
            return json.loads(f.read().decode('utf-8')), f.status
    except urllib.error.HTTPError as e:
        return json.loads(e.read().decode('utf-8')), e.code

def test_multi_login_and_reset_ziad():
    test_users = [
        ("etudiant1@emsi.ma", "etudiant123"),
        ("etudiant2@emsi.ma", "etudiant123"),
        ("yassine@emsi.ma", "password123")
    ]

    print("--- 1. TESTS DE CONNEXION ÉTUDIANTS ---")
    for email, password in test_users:
        res, code = make_request(f"{BASE_URL}/auth/login", "POST", {"email": email, "password": password})
        if code == 200:
            print(f"✅ Connexion réussie pour: {email}")
        else:
            print(f"❌ Échec connexion pour {email}: {res}")

    print("\n--- 2. CONNEXION ADMIN POUR RESET ---")
    res, code = make_request(f"{BASE_URL}/auth/login", "POST", {"email": "admin@emsi.ma", "password": "admin123"})
    if code != 200:
        print(f"❌ Échec login admin")
        return
    admin_token = res["access_token"]
    print("✅ Admin connecté")

    print("\n--- 3. RESET PASSWORD POUR ZIAD (ID 758) ---")
    new_pass = "ziad2026"
    res, code = make_request(f"{BASE_URL}/auth/reset-password", "POST", 
                             {"user_id": 758, "new_password": new_pass}, 
                             token=admin_token)
    if code == 200:
        print(f"✅ Mot de passe de Ziad mis à jour vers: {new_pass}")
    else:
        print(f"❌ Échec reset Ziad: {res}")

    print("\n--- 4. VÉRIFICATION CONNEXION ZIAD ---")
    res, code = make_request(f"{BASE_URL}/auth/login", "POST", 
                             {"email": "ziad@emsi.ma", "password": new_pass})
    if code == 200:
        print("✅ Ziad est maintenant connecté avec son nouveau mot de passe !")
    else:
        print(f"❌ Échec connexion Ziad avec nouveau pass: {res}")

if __name__ == "__main__":
    test_multi_login_and_reset_ziad()
