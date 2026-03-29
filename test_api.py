import urllib.request
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_get_etudiants():
    print("🚀 Login admin...")
    login_data = json.dumps({"email": "admin@emsi.ma", "password": "admin123"}).encode('utf-8')
    req = urllib.request.Request(f"{BASE_URL}/auth/login", data=login_data, headers={'Content-Type': 'application/json'})
    
    try:
        with urllib.request.urlopen(req) as f:
            res = json.loads(f.read().decode('utf-8'))
            token = res["access_token"]
            print("✅ Login OK. Test /etudiants/...")
            
            req2 = urllib.request.Request(f"{BASE_URL}/etudiants/", headers={'Authorization': f'Bearer {token}'})
            try:
                with urllib.request.urlopen(req2) as f2:
                    print(f"📡 Status: {f2.status}")
                    print(f"Data: {f2.read().decode('utf-8')[:100]}...")
            except urllib.error.HTTPError as e:
                print(f"💥 Status: {e.code}")
                print(f"Error: {e.read().decode('utf-8')}")
                
    except Exception as e:
        print(f"💥 ERREUR: {e}")

if __name__ == "__main__":
    test_get_etudiants()
