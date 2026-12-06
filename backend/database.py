
import sqlite3

DB_NAME = "learnmate.db"

def get_connection():
    return sqlite3.connect(DB_NAME)

def initialize_database():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        topic TEXT,
        level TEXT,
        language TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        topic TEXT,
        question TEXT,
        student_answer TEXT,
        score INTEGER,
        misconception TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()

def save_student(name, topic, level, language):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO students (name, topic, level, language)
    VALUES (?, ?, ?, ?)
    """, (name, topic, level, language))

    student_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return student_id

def save_attempt(
    student_id,
    topic,
    question,
    answer,
    score,
    misconception
):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO attempts
    (student_id, topic, question, student_answer,
     score, misconception)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (
        student_id,
        topic,
        question,
        answer,
        score,
        misconception
    ))

    conn.commit()
    conn.close()

def get_student_progress(student_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT topic, score, misconception, timestamp
    FROM attempts
    WHERE student_id = ?
    ORDER BY timestamp DESC
    """, (student_id,))

    records = cursor.fetchall()
    conn.close()

    return records