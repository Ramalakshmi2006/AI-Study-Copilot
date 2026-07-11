from fastapi import APIRouter
from app.services.gemini_service import ask_gemini
from app.rag.vector_store import search_chunks

router = APIRouter()

@router.get("/chat")
def chat(question: str):

    try:
        context = search_chunks(question)

        prompt = f"""
        Study Material:
        {context}

        Question:
        {question}

        Answer only from the study material.
        """

        answer = ask_gemini(prompt)

        return {
            "question": question,
            "answer": answer
        }

    except Exception as e:
        return {
            "error": str(e)
        }