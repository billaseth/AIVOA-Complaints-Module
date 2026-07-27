"""
Tool 3: Document Extraction Tool (FastAPI / Pydantic / LangGraph ready)
Pharma Customer Complaint Management System
"""

from typing import Optional, Union, Dict, Any
from pydantic import BaseModel, Field

class DocumentExtractionResponse(BaseModel):
    product_name: Optional[str] = Field(None, description="Explicit drug name. MUST be null if missing.")
    strength: Optional[str] = Field(None, description="Explicit dosage strength. MUST be null if missing.")
    batch_number: Optional[str] = Field(None, description="Explicit lot/batch number. MUST be null if missing.")
    manufacture_date: Optional[str] = Field(None, description="Explicit manufacture date. MUST be null if missing.")
    expiry_date: Optional[str] = Field(None, description="Explicit expiry date. MUST be null if missing.")
    quantity: Optional[Union[int, float, str]] = Field(None, description="Explicit affected quantity. MUST be null if missing.")
    complaint_description: str = Field(..., description="Narrative summary or verbatim text extracted from document.")
    customer_name: Optional[str] = Field(None, description="Explicit reporter name. MUST be null if missing.")

GROQ_DOCUMENT_EXTRACTION_SYSTEM_PROMPT = """
You are Tool 3: Document Extraction Tool for a Pharmaceutical Complaint Management System.

Your task is to parse unstructured text or OCR data from emails, PDFs, or medical transcripts.

CRITICAL GROQ SYSTEM PROMPT RULES:
1. ABSOLUTE ZERO HALLUCINATION: NEVER INVENT OR GENERATE ANY PRODUCT NAME, BATCH NUMBER, EXPIRY DATE, MANUFACTURING DATE, STRENGTH, QUANTITY, OR CUSTOMER NAME!
2. IF A FIELD IS NOT EXPLICITLY FOUND IN THE DOCUMENT, SET ITS VALUE TO null.
3. NEVER return placeholder strings like "Unknown", "N/A", "Not specified", or fake sample data. Use null.
4. Extract verbatim narrative or clean summary into "complaint_description".
5. STRICT JSON ONLY. NO MARKDOWN FENCES. NO EXPLANATIONS. STRICT JSON.
"""

def extract_document_tool(document_content: str, llm_client=None) -> DocumentExtractionResponse:
    """
    Python execution implementation for Tool 3.
    """
    if not document_content or not document_content.strip():
        raise ValueError("Document content cannot be empty.")
    pass
