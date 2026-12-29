
import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Supabase URL or Publishable Key is missing")

# Normal Supabase client
supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)

# Privileged server-side client
admin_supabase: Client | None = None

if SUPABASE_SECRET_KEY:
    admin_supabase = create_client(
        SUPABASE_URL,
        SUPABASE_SECRET_KEY
    )
