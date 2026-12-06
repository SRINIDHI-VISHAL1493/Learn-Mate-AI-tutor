
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import (
    initialize_database,
    save_student,
    save_attempt,
    get_student_progress
)

from ai_engine import (
    generate_explanation,
    evaluate_answer,
    generate_question
)

app = FastAPI(title="LearnMate AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

initialize_database()

class StudentInput(BaseModel):
    name: str
    topic: str
    level: str
    language: str = "English"

class TutorInput(BaseModel):
    topic: str
    level: str
    language: str = "English"
    weak_concept: str = "None"
    question: str = ""

class EvaluationInput(BaseModel):
    student_id: int
    topic: str
    level: str
    question: str
    correct_answer: str
    student_answer: str

class QuestionInput(BaseModel):
    topic: str
    level: str
    weak_concept: str = "None"

@app.get("/")
def home():
    return {"message": "LearnMate AI is running"}

@app.post("/student")
def create_student(data: StudentInput):
    student_id = save_student(
        data.name,
        data.topic,
        data.level,
        data.language
    )

    return {"student_id": student_id}

@app.post("/tutor")
def tutor(data: TutorInput):
    try:
        answer = generate_explanation(
            data.topic,
            data.level,
            data.language,
            data.weak_concept,
            data.question
        )

        return {"response": answer}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="Tutor service unavailable"
        )

@app.post("/evaluate")
def evaluate(data: EvaluationInput):
    try:
        result = evaluate_answer(
            data.topic,
            data.question,
            data.correct_answer,
            data.student_answer,
            data.level
        )

        if not isinstance(result, dict):
            raise ValueError("Invalid AI response")

        score = max(0, min(100, int(result["score"])))

        save_attempt(
            data.student_id,
            data.topic,
            data.question,
            data.student_answer,
            score,
            result.get("misconception", "None")
        )

        return result

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not evaluate answer. Please retry."
        )

@app.post("/question")
def question(data: QuestionInput):
    try:
        return generate_question(
            data.topic,
            data.level,
            data.weak_concept
        )
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not generate question"
        )

@app.get("/progress/{student_id}")
def progress(student_id: int):
    records = get_student_progress(student_id)

    return {
        "student_id": student_id,
        "attempts": [
            {
                "topic": row[0],
                "score": row[1],
                "misconception": row[2],
                "timestamp": row[3]
            }
            for row in records
        ]
    }