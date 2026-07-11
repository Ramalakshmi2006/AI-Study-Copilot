from fastapi import APIRouter, UploadFile, File
import os

from app.rag.pdf_loader import load_pdf
from app.rag.chunker import chunk_text
from app.rag.vector_store import store_chunks

router = APIRouter()

@router.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    os.makedirs("uploads", exist_ok=True)

    file_path = f"uploads/{file.filename}"

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    text = load_pdf(file_path)

    chunks = chunk_text(text)

    store_chunks(chunks)

    return {
        "message": "PDF uploaded and stored successfully"
    }