from fastapi import APIRouter, Depends, HTTPException

import store
from models import ExplainRequest, ExplainResponse
from routers.auth import get_current_user
from services.explain_rules import rule_based_explanation

router = APIRouter()


@router.post("/explain", response_model=ExplainResponse)
def explain(req: ExplainRequest, user: dict = Depends(get_current_user)):
    if req.sha256:
        cached = store.get(req.sha256)
        if cached:
            return ExplainResponse(explanation=cached.get("explanation", ""))
        raise HTTPException(404, "Analysis not found")

    if req.findings:
        text = "\n".join(req.findings)
        return ExplainResponse(explanation=text)

    raise HTTPException(400, "Provide sha256 or findings")
