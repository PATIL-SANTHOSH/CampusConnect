from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database import admin_supabase, supabase

router = APIRouter()


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


@router.post("/login")
def login(credentials: LoginRequest):
    """Authenticate an account and return its CampusConnect role."""
    try:
        auth_response = supabase.auth.sign_in_with_password(
            {
                "email": credentials.email.strip(),
                "password": credentials.password,
            }
        )
    except Exception as e:
        # Never log credentials or authentication tokens.
        print("LOGIN ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(
            status_code=401,
            detail="Unable to log in. Check your credentials and account status.",
        )

    if not auth_response.session or not auth_response.user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    # Read the role using the server-side key so profile RLS does not block
    # this trusted backend lookup. The secret key must never reach the frontend.
    if admin_supabase is None:
        raise HTTPException(
            status_code=503,
            detail="Server authentication is not configured. Contact the administrator.",
        )

    try:
        profile_response = (
            admin_supabase
            .table("profiles")
            .select("role")
            .eq("id", auth_response.user.id)
            .limit(1)
            .execute()
        )
    except Exception as e:
        print("PROFILE LOOKUP ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(
            status_code=503,
            detail="Unable to verify the CampusConnect user profile.",
        )

    if not profile_response.data:
        raise HTTPException(
            status_code=403,
            detail="No CampusConnect profile is assigned to this account.",
        )

    role = profile_response.data[0].get("role")
    allowed_roles = {"admin", "event_manager", "student"}

    if role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="This account does not have a valid CampusConnect role.",
        )

    return {
        "status": "success",
        "message": "Login successful",
        "access_token": auth_response.session.access_token,
        "refresh_token": auth_response.session.refresh_token,
        "token_type": "bearer",
        "expires_in": auth_response.session.expires_in,
        "user": {
            "id": auth_response.user.id,
            "email": auth_response.user.email,
            "role": role,
        },
    }
