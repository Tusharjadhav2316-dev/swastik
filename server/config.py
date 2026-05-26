
import os
import base64
import json
import firebase_admin
from firebase_admin import credentials, firestore
from dotenv import load_dotenv

# Load .env.local from the root directory
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env.local"))

def init_firebase():
    if not firebase_admin._apps:
        try:
            # Try Base64 first
            sa_b64 = os.getenv("FIREBASE_SERVICE_ACCOUNT_B64")
            if sa_b64:
                sa_json = json.loads(base64.b64decode(sa_b64).decode('utf-8'))
                cred = credentials.Certificate(sa_json)
            else:
                # Fallback to individual fields
                client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
                private_key = os.getenv("FIREBASE_PRIVATE_KEY")
                project_id = os.getenv("NEXT_PUBLIC_FIREBASE_PROJECT_ID")
                
                if not client_email or not private_key:
                    print("Firebase credentials not found in environment.")
                    return None
                
                # Fix private key formatting
                fixed_key = private_key.replace("\\n", "\n").replace('"', '')
                
                sa_json = {
                    "type": "service_account",
                    "project_id": project_id,
                    "private_key": fixed_key,
                    "client_email": client_email,
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
                cred = credentials.Certificate(sa_json)
            
            firebase_admin.initialize_app(cred)
            print("SWASTIK Python: Firebase Admin initialized.")
        except Exception as e:
            print(f"SWASTIK Python: Firebase Init Failure: {e}")
            return None
    return firestore.client()

db = init_firebase()

# API Keys
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
NEWSAPI_KEY = os.getenv("NEWSAPI_KEY")
FINNHUB_KEY = os.getenv("FINNHUB_KEY")
OPENWEATHER_KEY = os.getenv("OPENWEATHER_KEY")
