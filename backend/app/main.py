from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database import supabase
from app.routers import auth, events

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
    auth.router,
    prefix="/auth",
    tags=["Authentication"]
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
        result = supabase.table("events").select("id").limit(1).execute()

        return {
            "status": "success",
            "message": "Supabase connection successful",
            "table": "events",
            "rows_returned": len(result.data)
        }

    except Exception as e:
        # Print the underlying error in the backend terminal for diagnosis.
        print("SUPABASE ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(
            status_code=503,
            detail="Database request failed. Check the backend terminal."
        )
