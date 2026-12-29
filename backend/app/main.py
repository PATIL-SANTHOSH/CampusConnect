from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import supabase

app = FastAPI(
    title="CampusConnect API",
    description="Backend API for CampusConnect",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to CampusConnect API",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/test-db")
def test_database():
    try:
        response = supabase.table("profiles").select("*").limit(1).execute()

        return {
            "status": "success",
            "message": "Supabase connection successful"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
        
        

