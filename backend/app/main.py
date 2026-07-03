from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="RuralAI Teacher API",
    description="Backend API for ML predictions, study planning, quizzes, and AI tutoring.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from .api import tutor as tutor_router

app.include_router(tutor_router.router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {
        "name": "RuralAI Teacher API",
        "status": "healthy",
        "phase": "1-project-setup",
    }
