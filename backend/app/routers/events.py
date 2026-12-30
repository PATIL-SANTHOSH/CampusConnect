from datetime import datetime
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field
from supabase import create_client

from app.database import SUPABASE_KEY, SUPABASE_URL, admin_supabase, supabase

router = APIRouter()


class EventCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    category: Optional[str] = None
    venue: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    application_deadline: Optional[datetime] = None


def require_admin(authorization: str | None):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Authentication required.")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required.")

    try:
        auth_response = supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Session is invalid or expired.")

    if not auth_response or not auth_response.user:
        raise HTTPException(status_code=401, detail="Session is invalid or expired.")
    if admin_supabase is None:
        raise HTTPException(status_code=503, detail="Server authentication is not configured.")

    try:
        profile = (
            admin_supabase.table("profiles").select("role")
            .eq("id", auth_response.user.id).limit(1).execute()
        )
    except Exception:
        raise HTTPException(status_code=503, detail="Unable to verify your account.")

    if not profile.data or profile.data[0].get("role") != "admin":
        raise HTTPException(status_code=403, detail="Administrator access required.")
    return auth_response.user


@router.get("/admin/list")
def get_admin_events(authorization: str | None = Header(default=None)):
    """Return all events to authenticated administrators."""
    require_admin(authorization)
    try:
        response = (
            admin_supabase.table("events").select("*")
            .order("created_at", desc=True).execute()
        )
        return {"status": "success", "total_events": len(response.data), "events": response.data}
    except Exception as e:
        print("GET ADMIN EVENTS ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to fetch events from the database.")


@router.patch("/{event_id}/publish")
def publish_event(event_id: UUID, authorization: str | None = Header(default=None)):
    """Publish a draft event. Only administrators may publish events."""
    require_admin(authorization)
    try:
        existing = (
            admin_supabase.table("events").select("id,status")
            .eq("id", str(event_id)).limit(1).execute()
        )
        if not existing.data:
            raise HTTPException(status_code=404, detail="Event not found.")
        if existing.data[0].get("status") == "cancelled":
            raise HTTPException(status_code=422, detail="A cancelled event cannot be published.")
        response = (
            admin_supabase.table("events").update({"status": "published"})
            .eq("id", str(event_id)).execute()
        )
        if not response.data:
            raise HTTPException(status_code=500, detail="The event could not be published.")
        return {"status": "success", "message": "Event published successfully.", "event": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("PUBLISH EVENT ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to publish the event. Please try again.")


@router.post("/")
def create_event(event: EventCreate, authorization: str | None = Header(default=None)):
    """Create a draft event. Only administrators may create events."""
    user = require_admin(authorization)
    if event.end_date and event.start_date and event.end_date < event.start_date:
        raise HTTPException(status_code=422, detail="End date cannot be earlier than start date.")

    payload = event.model_dump(exclude_none=True)
    payload["title"] = payload["title"].strip()
    if not payload["title"]:
        raise HTTPException(status_code=422, detail="Event name is required.")
    payload["created_by"] = user.id
    payload["status"] = "draft"

    try:
        response = admin_supabase.table("events").insert(payload).execute()
        if not response.data:
            raise HTTPException(status_code=500, detail="The event could not be saved.")
        return {"status": "success", "message": "Event saved as draft.", "event": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("CREATE EVENT ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to create the event. Please check the event details and try again.")


def get_authenticated_events_client(authorization: str | None):
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Authentication required.")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required.")
    try:
        auth_response = supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Session is invalid or expired.")
    if not auth_response or not auth_response.user:
        raise HTTPException(status_code=401, detail="Session is invalid or expired.")

    # Use a request-scoped client so user JWTs are not shared between requests.
    user_client = create_client(SUPABASE_URL, SUPABASE_KEY)
    user_client.postgrest.auth(token)
    return user_client


@router.get("/")
def get_events(authorization: str | None = Header(default=None)):
    """Fetch published events using the authenticated user's RLS permissions."""
    user_client = get_authenticated_events_client(authorization)
    try:
        response = (
            user_client.table("events").select("*")
            .eq("status", "published")
            .order("created_at", desc=True).execute()
        )
        return {"status": "success", "total_events": len(response.data), "events": response.data}
    except Exception as e:
        print("GET EVENTS ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to fetch events from the database.")


@router.get("/public")
def get_public_events():
    """Return published event details for the public CampusConnect landing page."""
    if admin_supabase is None:
        raise HTTPException(status_code=503, detail="Event service is not configured.")
    try:
        response = (
            admin_supabase.table("events")
            .select("id,title,description,category,venue,start_date,end_date,application_deadline,status,created_at")
            .eq("status", "published")
            .order("created_at", desc=True)
            .execute()
        )
        return {"status": "success", "total_events": len(response.data), "events": response.data}
    except Exception as e:
        print("GET PUBLIC EVENTS ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to fetch published events.")

@router.get("/{event_id}")
def get_event(event_id: UUID, authorization: str | None = Header(default=None)):
    """Fetch one published event using the authenticated user's RLS permissions."""
    user_client = get_authenticated_events_client(authorization)
    try:
        response = (
            user_client.table("events").select("*")
            .eq("id", str(event_id)).eq("status", "published").limit(1).execute()
        )
        if not response.data:
            raise HTTPException(status_code=404, detail="Event not found.")
        return {"status": "success", "event": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("GET EVENT ERROR:", type(e).__name__, str(e), flush=True)
        raise HTTPException(status_code=500, detail="Unable to fetch the event from the database.")
