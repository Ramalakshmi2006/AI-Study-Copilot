from fastapi import APIRouter

from app.rag.vector_store import search_chunks
from app.services.gemini_service import ask_gemini
import json

router = APIRouter()

@router.get("/generate-quiz")
def generate_quiz():

    context = search_chunks(
        "important concepts"
    )

    prompt = f"""
    Study Material:
    {context}

    Create 5 multiple choice questions.

    Return ONLY valid JSON.

    Format:

    [
      {{
        "question":"...",
        "options":["A","B","C","D"],
        "answer":"...",
        "explanation":"..."
      }}
    ]
    """

    quiz = ask_gemini(prompt)

    print("QUIZ RESPONSE:")
    print(quiz)

    quiz = quiz.replace("```json", "")
    quiz = quiz.replace("```", "")
    quiz = quiz.strip()

    try:

        quiz = quiz.replace("```json", "")
        quiz = quiz.replace("```", "")
        quiz = quiz.strip()

        return json.loads(quiz)

    except Exception:

        return {
            "error":
            "Gemini quota exceeded. Please wait 1 minute and try again."
        }

@router.get("/summary")
def generate_summary():

    try:

        context = search_chunks("summary")

        prompt = f"""
        Study Material:

        {context}

        Create a clean study summary.
        Use bullet points.
        """

        answer = ask_gemini(prompt)

        return {
            "summary": answer
        }

    except Exception as e:

        return {
            "error": str(e)
        }
        
@router.get("/flashcards")
def generate_flashcards():

    try:

        context = search_chunks("important concepts")

        prompt = f"""
        Study Material:

        {context}

        Create 10 flashcards.

        Format:

        Q: Question

        A: Answer
        """

        answer = ask_gemini(prompt)

        return {
            "flashcards": answer
        }

    except Exception as e:

        return {
            "error": str(e)
        }
@router.get("/notes")
def generate_notes():

    try:

        context = search_chunks(
            "important concepts"
        )

        prompt = f"""
        Study Material:

        {context}

        Create structured study notes.

        Include:

        1. Definition
        2. Key Concepts
        3. Advantages
        4. Disadvantages
        5. Important Exam Points
        6. Quick Revision Notes

        Make it easy for students.
        """

        answer = ask_gemini(prompt)

        return {
            "notes": answer
        }

    except Exception as e:

        return {
            "error": str(e)
        }