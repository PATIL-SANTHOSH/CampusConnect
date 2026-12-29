from fastapi import APIRouter, HTTPException

from app.database import supabase

router = APIRouter()


@router.get("/")
def get_events():
    """Fetch all events from the Supabase events table."""
    try:
        response = (
            supabase
            .table("events")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total_events": len(response.data),
            "events": response.data,
        }

    except Exception as e:
        print("GET EVENTS ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch events from the database.",
        )


@router.get("/{event_id}")
def get_event(event_id: str):
    """Fetch one event by its ID from Supabase."""
    try:
        response = (
            supabase
            .table("events")
            .select("*")
            .eq("id", event_id)
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Event not found.",
            )

        return {
            "status": "success",
            "event": response.data[0],
        }

    except HTTPException:
        raise
    except Exception as e:
        print("GET EVENT ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch the event from the database.",
        )
