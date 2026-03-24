import requests

# Test de connexion admin pour voir l'erreur
BASE_URL = "http://127.0.0.1:8000/api"

def test_get_etudiants():
    print("🚀 Test de connexion admin...")
    login_data = {"email": "admin@emsi.ma", "password": "admin123"}
    try:
        r = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if r.status_code != 200:
            print(f"❌ Login échoué: {r.status_code} {r.text}")
            return
        
        token = r.json()["access_token"]
        print("✅ Login réussi. Test de l'endpoint /etudiants/...")
        
        headers = {"Authorization": f"Bearer {token}"}
        r2 = requests.get(f"{BASE_URL}/etudiants/", headers=headers)
        
        print(f"📡 Status Code: {r2.status_code}")
        if r2.status_code == 500:
            print("💥 ERREUR 500 DÉTECTÉE !")
            print(f"Détails: {r2.text}")
        else:
            print(f"Réponse: {r2.text[:200]}...")
            
    except Exception as e:
        print(f"💥 ERREUR: {e}")

if __name__ == "__main__":
    test_get_etudiants()
