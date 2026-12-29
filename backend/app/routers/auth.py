from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database import supabase

router = APIRouter()


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


@router.post("/login")
def login(credentials: LoginRequest):
    """Authenticate an existing CampusConnect account with Supabase Auth."""
    try:
        response = supabase.auth.sign_in_with_password(
            {
                "email": credentials.email.strip(),
                "password": credentials.password,
            }
        )

        if not response.session or not response.user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password.",
            )

        return {
            "status": "success",
            "message": "Login successful",
            "access_token": response.session.access_token,
            "refresh_token": response.session.refresh_token,
            "token_type": "bearer",
            "expires_in": response.session.expires_in,
            "user": {
                "id": response.user.id,
                "email": response.user.email,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        # Do not log credentials or tokens.
        print("LOGIN ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(
            status_code=401,
            detail="Unable to log in. Check your credentials and account status.",
        )
