
from fastapi import FastAPI

app = FastAPI(
    title="ProjectPilot AI Service",
    description="AI engine for ProjectPilot",
    version="1.0.0"
)

@app.get("/health")
def health_check():
    return {
        "success": True,
        "message": "ProjectPilot AI Service is running!",
        "service": "Python FastAPI"
    }
