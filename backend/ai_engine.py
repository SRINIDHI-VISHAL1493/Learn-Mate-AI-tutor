
import os
import json
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

def generate_explanation(
    topic,
    level,
    language,
    weak_concept,
    question=None
):
    prompt = f"""
    You are LearnMate, an adaptive personal AI tutor.

    Teach the following topic:
    {topic}

    Student proficiency:
    {level}

    Preferred language:
    {language}

    Known weak concept:
    {weak_concept}

    Student question:
    {question or "Explain the topic from the beginning."}

    INSTRUCTIONS:
    1. Adapt the explanation to the student's level.
    2. Use simple language and relatable examples.
    3. Break difficult concepts into smaller steps.
    4. If a misconception is known, address it directly.
    5. Ask one short question at the end to check understanding.
    6. Do not simply give memorization-based explanations.

    Format:
    Explanation:
    Example:
    Key takeaway:
    Check your understanding:
    """

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    return response.text

def evaluate_answer(
    topic,
    question,
    correct_answer,
    student_answer,
    level
):
    prompt = f"""
    You are an educational assessment evaluator.

    Topic: {topic}
    Student level: {level}
    Question: {question}
    Expected answer: {correct_answer}
    Student answer: {student_answer}

    Evaluate the answer based on conceptual understanding.

    Return ONLY valid JSON:
    {{
        "correct": true,
        "score": 0,
        "feedback": "Explain the evaluation",
        "misconception": "Identified misconception or None",
        "remedial_explanation": "A targeted explanation",
        "next_action": "advance or reteach"
    }}

    Rules:
    - Score must be between 0 and 100.
    - Accept equivalent correct explanations.
    - Do not mark an answer wrong only because
      its wording differs.
    - Identify the actual conceptual gap.
    - Use reteach when understanding is insufficient.
    """

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    raw = response.text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()

    return json.loads(raw)

def generate_question(topic, level, weak_concept):
    prompt = f"""
    Generate one educational question.

    Topic: {topic}
    Student level: {level}
    Weak concept: {weak_concept}

    Return ONLY valid JSON:
    {{
        "question": "Question text",
        "expected_answer": "Correct answer",
        "difficulty": "easy"
    }}

    The question must test understanding,
    not simple memorization.
    """

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    raw = response.text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()

    return json.loads(raw)