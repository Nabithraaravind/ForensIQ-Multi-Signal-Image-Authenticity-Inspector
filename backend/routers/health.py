from fastapi import APIRouter
from models import HealthResponse
from services.llm import pick_provider

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(status="online", version="2.0.0", provider=pick_provider())
