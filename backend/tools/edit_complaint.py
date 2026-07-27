"""
Tool 2: Edit Complaint Tool (FastAPI / Pydantic / LangGraph ready)
Pharma Customer Complaint Management System
"""

from typing import Optional, Union, Dict, Any
from pydantic import BaseModel, Field
import json

class ComplaintDataSchema(BaseModel):
    product_name: Optional[str] = None
    strength: Optional[str] = None
    batch_number: Optional[str] = None
    manufacture_date: Optional[str] = None
    expiry_date: Optional[str] = None
    quantity: Optional[Union[int, float, str]] = None
    complaint_description: str
    customer_name: Optional[str] = None

class RiskAssessmentSchema(BaseModel):
    severity: str
    priority: str
    next_action: str
    justification: str

class EditComplaintPayload(BaseModel):
    current_complaint: Dict[str, Any]
    user_update: str

class EditComplaintResponse(BaseModel):
    complaint: ComplaintDataSchema
    risk_assessment: RiskAssessmentSchema


EDIT_COMPLAINT_SYSTEM_PROMPT = """
You are Tool 2: Edit Complaint Tool for a Pharmaceutical Complaint Management System.

Your task is to merge user updates into an existing complaint record.

CRITICAL MANDATORY RULES:
1. PRESERVE EXISTING DATA: Do NOT overwrite or clear existing field values unless explicitly requested by the user.
2. ONLY MODIFY MENTIONED FIELDS: Extract new information from the user update and update corresponding fields.
3. PRESERVE UNMENTIONED FIELDS: Keep all existing non-null values intact if they are not mentioned in the update.
4. STRICT TRUTHFULNESS: DO NOT INVENT, HALLUCINATE, OR ASSUME ANY PHARMACEUTICAL DATA!
5. If a field was previously null and is not mentioned in the new update, it MUST remain null.
6. Re-evaluate "risk_assessment" (severity, priority, next_action, justification) based on the updated complete state.
7. Return ONLY valid JSON adhering strictly to the schema.
"""

def edit_complaint_tool(current_complaint: dict, user_update: str, llm_client=None) -> EditComplaintResponse:
    """
    Python implementation of Tool 2: Edit Complaint Tool.
    Takes `current_complaint` dict and `user_update` string.
    """
    if not user_update or not user_update.strip():
        raise ValueError("User update string cannot be empty.")
        
    # Standard implementation pattern for LangGraph or direct LLM execution
    pass
