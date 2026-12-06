# LearnMate AI — Teach. Adapt. Verify.

An adaptive AI personal tutor that identifies where a student is struggling, adapts explanations to their proficiency level and preferred language, detects conceptual misconceptions, and verifies genuine understanding.

---

## Problem Statement

Most digital learning platforms and generic AI chatbots treat every learner identically:
- **No initial calibration:** They start everyone at the same point without diagnosing prerequisite gaps.
- **Shallow feedback:** Wrong answers are marked incorrect without identifying the underlying misconception.
- **Language & level barriers:** Complex jargon and single-language explanations leave beginners behind.
- **Activity ≠ Mastery:** Tracking lesson completion or time spent measures screen time, not actual comprehension.

---

## Solution & Core Features

LearnMate AI connects five core capabilities into one continuous adaptive learning workflow:

1. **Student Onboarding & Login (`Login.jsx`):**
   - Register a new learner profile (`POST /student`) with name, focus topic, initial proficiency (`Beginner`, `Intermediate`, `Advanced`), and preferred language (`English`, `Tamil`, `Hindi`).
   - Returning learners can sign in with their Student ID (`GET /progress/{student_id}`) or pick a saved local profile.
2. **Smart Diagnostic Assessment (`Diagnostic.jsx`):**
   - **5-Question Check** for core tracks (*Binary Search*, *Python Fundamentals*, *DBMS & SQL*) to calibrate proficiency (`0–39%` Beginner, `40–69%` Intermediate, `70–100%` Advanced) and flag weak concepts.
   - **AI Open-Ended Mode** using `/question` and `/evaluate` for any custom topic.
3. **Personalized AI Tutor (`Tutor.jsx`):**
   - Explains concepts step by step using relatable analogies adapted to the student's proficiency, language (`English`, `Tamil`, `Hindi`), and active weak concept.
4. **Adaptive Practice & Misconception Detection (`Quiz.jsx`):**
   - Evaluates open-ended answers for conceptual understanding (`0–100%`), identifies specific misconceptions, provides targeted remedial explanations, and recommends `reteach` (generating a fresh question on the same gap) or `advance`.
5. **Proof of Learning & Analytics (`Analytics.jsx`, `Dashboard.jsx`, `Progress.jsx`):**
   - Computes combined mastery using **`M = 0.4D + 0.6P`** (Diagnostic score $D$ and Practice average $P$).
   - Grants **Mastered** status only when all four criteria are met:
     - Mastery score $\ge 80\%$
     - At least 3 practice questions attempted
     - At least 2 passing answers ($\ge 70\%$)
     - No unresolved misconception on the latest attempt
   - Visualizes score progression and topic performance with Recharts.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Recharts, Lucide React, Axios
- **Backend:** Python, FastAPI, Uvicorn, Pydantic, python-dotenv
- **AI:** Google Gemini API via `google-genai` (`gemini-3.5-flash-lite`)
- **Database:** SQLite (`students` and `attempts` tables)

---

## Project Structure

```text
learnmate-ai/
├── backend/
│   ├── main.py              # FastAPI app & REST endpoints
│   ├── ai_engine.py         # Gemini prompt & evaluation logic
│   ├── database.py          # SQLite schema & persistence helpers
│   ├── requirements.txt
│   └── .env                 # GEMINI_API_KEY (not committed)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Diagnostic.jsx
│   │   │   ├── Tutor.jsx
│   │   │   ├── Quiz.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Progress.jsx
│   │   ├── utils/learning.js
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
├── LearnMate_AI_Pitch_Deck.pptx
└── README.md
```

---

## Local Setup

### 1. Backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the backend server on `http://127.0.0.1:8000`:

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `POST` | `/student` | Create a student profile (`name`, `topic`, `level`, `language`) |
| `POST` | `/tutor` | Generate an adaptive explanation |
| `POST` | `/question` | Generate an adaptive practice question |
| `POST` | `/evaluate` | Evaluate student answer, detect misconception, and save attempt |
| `GET` | `/progress/{student_id}` | Fetch saved attempt history for a student |

---

## Pitch Deck

- [LearnMate_AI_Pitch_Deck.pptx](./LearnMate_AI_Pitch_Deck.pptx) — 6-slide presentation covering the problem, solution, architecture, misconception loop, Proof of Learning, and live demo flow.

---

## Contributors

- **Naren S K** — [GitHub (@NarenSK)](https://github.com/NarenSK)
- **Srinidhi Vishal Chejarla** — [GitHub (@SRINIDHI-VISHAL1493)](https://github.com/SRINIDHI-VISHAL1493)

