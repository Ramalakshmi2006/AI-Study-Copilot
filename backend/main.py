from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database.database import engine
from app.models.base import Base
from app.models.user import User

from app.api.user_api import router as user_router
from app.api.chat_api import router as chat_router
from app.api.rag_api import router as rag_router
from app.api.study_tools_api import router as study_router


# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Study Copilot")


# =========================
# CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# Routers
# =========================
app.include_router(user_router)
app.include_router(chat_router)
app.include_router(rag_router)
app.include_router(study_router)


# =========================
# Frontend
# =========================
app.mount(
    "/frontend",
    StaticFiles(directory="frontend"),
    name="frontend"
)


# =========================
# Root
# =========================
@app.get("/")
def root():
    return {
        "message": "AI Study Copilot Backend Running"
    }