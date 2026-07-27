"""
LangGraph StateGraph Implementation for Pharma Complaint Management System
Nodes:
  Start -> Intent Detection -> [Conditional Routing]
    ├── Complaint Logging (Tool 1)
    ├── Complaint Editing (Tool 2)
    └── Document Extraction (Tool 3)
  -> Risk Assessment -> Response Formatter -> End
"""

from typing import TypedDict, Optional, Dict, Any, List
from langgraph.graph import StateGraph, END

# Import tools
from tools.log_complaint import log_complaint_tool
from tools.edit_complaint import edit_complaint_tool
from tools.extract_document import extract_document_tool
from tools.risk_assessment import risk_assessment_node

class PharmaGraphState(TypedDict):
    input_text: Optional[str]
    document_content: Optional[str]
    current_complaint_state: Optional[Dict[str, Any]]
    
    intent: Optional[str]
    extracted_complaint: Optional[Dict[str, Any]]
    risk_assessment: Optional[Dict[str, Any]]
    workflow_history: List[str]

def intent_detection_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 1: Intent Detection"""
    history = state.get("workflow_history", [])
    history.append("Node: Intent Detection")
    
    if state.get("document_content"):
        intent = "DOCUMENT_EXTRACTION"
    elif state.get("current_complaint_state") and state.get("input_text"):
        intent = "EDIT_COMPLAINT"
    else:
        intent = "LOG_COMPLAINT"
        
    state["intent"] = intent
    state["workflow_history"] = history
    return state

def route_intent(state: PharmaGraphState) -> str:
    """Conditional Edge Router"""
    return state.get("intent", "LOG_COMPLAINT")

def log_complaint_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 2A: Complaint Logging Tool 1"""
    history = state.get("workflow_history", [])
    history.append("Node: Tool 1 (Log Complaint)")
    
    res = log_complaint_tool(state["input_text"])
    state["extracted_complaint"] = res.model_dump()
    state["workflow_history"] = history
    return state

def edit_complaint_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 2B: Complaint Editing Tool 2"""
    history = state.get("workflow_history", [])
    history.append("Node: Tool 2 (Edit Complaint)")
    
    res = edit_complaint_tool(
        current_complaint=state["current_complaint_state"],
        user_update=state["input_text"]
    )
    state["extracted_complaint"] = res.model_dump()
    state["workflow_history"] = history
    return state

def extract_document_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 2C: Document Extraction Tool 3"""
    history = state.get("workflow_history", [])
    history.append("Node: Tool 3 (Document Extraction)")
    
    res = extract_document_tool(state["document_content"])
    state["extracted_complaint"] = res.model_dump()
    state["workflow_history"] = history
    return state

def run_risk_assessment_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 3: AI Risk Assessment"""
    history = state.get("workflow_history", [])
    history.append("Node: AI Risk Assessment Engine")
    
    risk_res = risk_assessment_node(state["extracted_complaint"])
    state["risk_assessment"] = risk_res.model_dump()
    state["workflow_history"] = history
    return state

def response_formatter_node(state: PharmaGraphState) -> PharmaGraphState:
    """Node 4: Response Formatter"""
    history = state.get("workflow_history", [])
    history.append("Node: Response Formatter")
    history.append("END")
    state["workflow_history"] = history
    return state

def build_pharma_complaint_graph():
    """Constructs and compiles the production LangGraph workflow"""
    workflow = StateGraph(PharmaGraphState)

    # Add Nodes
    workflow.add_node("intent_detection", intent_detection_node)
    workflow.add_node("log_complaint", log_complaint_node)
    workflow.add_node("edit_complaint", edit_complaint_node)
    workflow.add_node("extract_document", extract_document_node)
    workflow.add_node("risk_assessment", run_risk_assessment_node)
    workflow.add_node("response_formatter", response_formatter_node)

    # Set Entry Point
    workflow.set_entry_point("intent_detection")

    # Add Conditional Edges
    workflow.add_conditional_edges(
        "intent_detection",
        route_intent,
        {
            "LOG_COMPLAINT": "log_complaint",
            "EDIT_COMPLAINT": "edit_complaint",
            "DOCUMENT_EXTRACTION": "extract_document",
        }
    )

    # Wire Edges to Risk Assessment -> Formatter -> END
    workflow.add_edge("log_complaint", "risk_assessment")
    workflow.add_edge("edit_complaint", "risk_assessment")
    workflow.add_edge("extract_document", "risk_assessment")
    workflow.add_edge("risk_assessment", "response_formatter")
    workflow.add_edge("response_formatter", END)

    return workflow.compile()
