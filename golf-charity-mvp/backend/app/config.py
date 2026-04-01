import os


class Config:
    SUPABASE_URL = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")
    ADMIN_KEY = os.getenv("ADMIN_KEY", "dev-admin")
    STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
