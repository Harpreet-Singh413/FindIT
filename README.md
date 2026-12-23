# Job and internship finder

## Backend (terminal 1)
    cd backend
    python -m venv venv
    source venv/bin/activate      # Windows: venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env          # Windows: copy .env.example .env  (then add your keys)
    uvicorn main:app --reload

## Frontend (terminal 2, needs Node.js 18+)
    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

Do not commit `.env`. Run locally only: the API has no login or rate limit.
