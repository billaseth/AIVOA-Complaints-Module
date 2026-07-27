"""
Tool 1: Log Complaint Tool (FastAPI / Pydantic / LangGraph ready)
Pharma Customer Complaint Management System
"""

from typing import Optional, Union
from pydantic import BaseModel, Field
import json
import os

class ComplaintDataSchema(BaseModel):
    product_name: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned drug or product name. MUST be null if missing."
    )
    strength: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned dosage strength. MUST be null if missing."
    )
    batch_number: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned batch/lot number. MUST be null if missing."
    )
    manufacture_date: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned manufacturing date (YYYY-MM-DD). MUST be null if missing."
    )
    expiry_date: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned expiry date (YYYY-MM-DD). MUST be null if missing."
    )
    quantity: Optional[Union[int, float, str]] = Field(
        default=None, 
        description="Explicitly mentioned quantity affected. MUST be null if missing."
    )
    complaint_description: str = Field(
        ..., 
        description="Natural language summary or verbatim text of the complaint."
    )
    customer_name: Optional[str] = Field(
        default=None, 
        description="Explicitly mentioned customer or reporter name. MUST be null if missing."
    )

class RiskAssessmentSchema(BaseModel):
    severity: str = Field(
        ..., 
        description="Inferred severity level (e.g. Critical, High, Medium, Low) based strictly on complaint description."
    )
    priority: str = Field(
        ..., 
        description="Inferred priority level (e.g. Immediate, High, Standard, Low)."
    )
    next_action: str = Field(
        ..., 
        description="Recommended next operational or QA step (e.g., request batch number/photo)."
    )
    justification: str = Field(
        ..., 
        description="Reasoning for risk assessment based strictly on complaint description."
    )

class LogComplaintResponse(BaseModel):
    complaint: ComplaintDataSchema
    risk_assessment: RiskAssessmentSchema


LOG_COMPLAINT_SYSTEM_PROMPT = """
You are Tool 1: Log Complaint Tool for a Pharmaceutical Complaint Management System.

Your task is to parse natural language complaint input and extract ONLY explicitly stated information into a structured JSON record.

CRITICAL MANDATORY RULES:
1. STRICT TRUTHFULNESS: DO NOT INVENT, HALLUCINATE, OR ASSUME ANY PHARMACEUTICAL DATA!
2. Do NOT assume any product name, dosage strength, batch number, manufacture date, expiry date, quantity, or customer name.
3. If a field is NOT explicitly mentioned in the input text, you MUST set its value to null.
4. NEVER return placeholder strings like "Unknown", "N/A", "Not specified", or fake values. Use null.
5. "complaint_description" must accurately reflect the natural language input provided by the user.
6. In "risk_assessment", infer:
   - "severity": "Critical" | "High" | "Medium" | "Low"
   - "priority": "Immediate" | "High" | "Standard" | "Low"
   - "next_action": clear next step (e.g. "Request product name, batch number, and image from reporter")
   - "justification": concise reasoning based strictly on the complaint narrative
7. Return ONLY valid JSON matching the specified schema.

JSON SCHEMA:
{
  "complaint": {
    "product_name": null,
    "strength": null,
    "batch_number": null,
    "manufacture_date": null,
    "expiry_date": null,
    "quantity": null,
    "complaint_description": "",
    "customer_name": null
  },
  "risk_assessment": {
    "severity": "",
    "priority": "",
    "next_action": "",
    "justification": ""
  }
}
"""

def log_complaint_tool(input_text: str, llm_client=None) -> LogComplaintResponse:
    """
    Python implementation of Tool 1: Log Complaint Tool
    Compatible with LangGraph agent nodes and Groq / Gemma2 / Gemini LLM callers.
    """
    if not input_text or not input_text.strip():
        raise ValueError("Input text cannot be empty.")

    # Fallback or LLM invocation logic
    # In production with LangGraph / Groq / Gemini, pass system prompt + input_text
    # Example structured output or JSON mode
    pass
