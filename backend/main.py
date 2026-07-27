"""
FastAPI Server Entry Point for Pharma Customer Complaint Management System
Connects: Frontend -> Redux -> FastAPI -> LangGraph -> Groq/Gemini -> Response
"""

from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any

from graph import build_pharma_complaint_graph, PharmaGraphState
from tools.log_complaint import log_complaint_tool
from tools.edit_complaint import edit_complaint_tool
from tools.extract_document import extract_document_tool

app = FastAPI(
    title="Pharma Customer Complaint Management API",
    description="Production-Ready LangGraph Orchestrated Agentic Pipeline for Pharmacovigilance and QA",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class OrchestrationRequest(BaseModel):
    input_text: Optional[str] = None
    document_content: Optional[str] = None
    current_complaint_state: Optional[Dict[str, Any]] = None

@app.get("/health")
def health_check():
    return {"status": "ok", "system": "Pharma Complaint Management Engine"}

@app.post("/api/v1/orchestrate")
async def orchestrate_complaint_flow(req: OrchestrationRequest):
    """
    Master Orchestration Endpoint running the full LangGraph graph.
    """
    try:
        graph = build_pharma_complaint_graph()
        initial_state: PharmaGraphState = {
            "input_text": req.input_text,
            "document_content": req.document_content,
            "current_complaint_state": req.current_complaint_state,
            "intent": None,
            "extracted_complaint": None,
            "risk_assessment": None,
            "workflow_history": ["START"]
        }
        
        final_state = graph.invoke(initial_state)
        
        return {
            "intent": final_state["intent"],
            "complaint": final_state["extracted_complaint"],
            "risk_assessment": final_state["risk_assessment"],
            "workflow_history": final_state["workflow_history"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
