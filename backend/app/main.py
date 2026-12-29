from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import supabase
from app.routers import events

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

app.include_router(
    events.router,
    prefix="/events",
    tags=["Events"]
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
        supabase.table("profiles").select("*").limit(1).execute()

        return {
            "status": "success",
            "message": "Supabase connection successful"
        }

    except Exception:
        return {
            "status": "error",
            "message": "Could not connect to the database."
        }
