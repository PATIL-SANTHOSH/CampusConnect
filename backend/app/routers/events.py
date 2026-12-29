from fastapi import APIRouter

router = APIRouter()


@router.get("/")
def get_events():
    """Return a temporary list of sample events."""
    return {
        "message": "All events",
        "events": [
            {"id": 1, "name": "Tech Fest"},
            {"id": 2, "name": "Cultural Night"},
            {"id": 3, "name": "Sports Meet"},
        ],
    }


@router.get("/{event_id}")
def get_event(event_id: int):
    """Return a placeholder response for one event."""
    return {
        "message": "Event details",
        "event_id": event_id,
    }
