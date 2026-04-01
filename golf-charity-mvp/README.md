# Golf Charity MVP

1-hour MVP using React + Vite, Flask, and Supabase.

## Structure

- `frontend/` React app
- `backend/` Flask API
- `supabase/` SQL scripts

## Quick start

### Frontend

1. `cd frontend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. `npm run dev`

### Backend

1. `cd backend`
2. `python -m venv .venv`
3. `.venv\Scripts\activate`
4. `pip install -r requirements.txt`
5. Copy `.env.example` to `.env`
6. `python run.py`

## Notes

- This is an MVP scaffold focused on speed.
- Use `supabase/schema.sql` then `supabase/seed.sql`.
