import { GoogleGenAI } from '@google/genai';
import { executeLogComplaintTool, LogComplaintOutput } from '../tools/logComplaint.js';
import { executeEditComplaintTool } from '../tools/editComplaint.js';
import { executeDocumentExtractionTool, DocumentExtractionInput } from '../tools/extractDocument.js';
import { executeRiskAssessmentNode, FullRiskAssessmentOutput } from '../tools/riskAssessment.js';

export type IntentType = 'LOG_COMPLAINT' | 'EDIT_COMPLAINT' | 'DOCUMENT_EXTRACTION' | 'UNKNOWN';

export interface GraphState {
  // Inputs
  inputText?: string;
  documentInput?: DocumentExtractionInput;
  currentComplaintState?: LogComplaintOutput;
  
  // Pipeline Intermediate States
  detectedIntent?: IntentType;
  extractedComplaintPayload?: LogComplaintOutput;
  riskAssessmentResult?: FullRiskAssessmentOutput;
  
  // Final Response
  finalOutput?: {
    intent: IntentType;
    complaint: LogComplaintOutput['complaint'];
    risk_assessment: FullRiskAssessmentOutput;
    workflow_history: string[];
  };
}

/**
 * LangGraph Node 1: Intent Detection Node
 */
export async function intentDetectionNode(
  ai: GoogleGenAI,
  state: GraphState
): Promise<IntentType> {
  if (state.documentInput?.documentBase64 || state.documentInput?.documentText) {
    return 'DOCUMENT_EXTRACTION';
  }

  if (state.currentComplaintState && state.inputText) {
    // Check if input looks like an edit/update or a brand new complaint log
    const prompt = `Classify the user intent:
1. LOG_COMPLAINT: User is filing a brand new complaint from scratch.
2. EDIT_COMPLAINT: User is updating, correcting, or providing additional fields (like batch number, product name, expiry) for an existing complaint.

User Text: "${state.inputText}"
Existing State Present: Yes

Return JSON: {"intent": "LOG_COMPLAINT" | "EDIT_COMPLAINT"}`;

    const res = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [prompt],
      config: { responseMimeType: 'application/json', temperature: 0.0 },
    });

    try {
      const parsed = JSON.parse(res.text || '{}');
      return parsed.intent === 'EDIT_COMPLAINT' ? 'EDIT_COMPLAINT' : 'LOG_COMPLAINT';
    } catch {
      return 'EDIT_COMPLAINT';
    }
  }

  return 'LOG_COMPLAINT';
}

/**
 * Complete Executable LangGraph Pipeline
 */
export async function runPharmaComplaintLangGraph(
  ai: GoogleGenAI,
  initialState: GraphState
): Promise<GraphState['finalOutput']> {
  const history: string[] = ['START'];
  const state: GraphState = { ...initialState };

  // 1. Intent Detection Node
  const intent = await intentDetectionNode(ai, state);
  state.detectedIntent = intent;
  history.push(`INTENT_DETECTION -> ${intent}`);

  // 2. Conditional Routing & Tool Execution Nodes
  if (intent === 'DOCUMENT_EXTRACTION') {
    history.push('NODE: Document Extraction Tool (Tool 3)');
    state.extractedComplaintPayload = await executeDocumentExtractionTool(
      ai,
      state.documentInput || { documentText: state.inputText }
    );
  } else if (intent === 'EDIT_COMPLAINT' && state.currentComplaintState) {
    history.push('NODE: Edit Complaint Tool (Tool 2)');
    state.extractedComplaintPayload = await executeEditComplaintTool(
      ai,
      state.currentComplaintState,
      state.inputText || ''
    );
  } else {
    history.push('NODE: Log Complaint Tool (Tool 1)');
    state.extractedComplaintPayload = await executeLogComplaintTool(
      ai,
      state.inputText || ''
    );
  }

  // 3. AI Risk Assessment Node
  history.push('NODE: Risk Assessment Engine');
  state.riskAssessmentResult = await executeRiskAssessmentNode(
    ai,
    state.extractedComplaintPayload?.complaint
  );

  // 4. Response Formatter Node
  history.push('NODE: Response Formatter');
  history.push('END');

  return {
    intent: state.detectedIntent,
    complaint: state.extractedComplaintPayload!.complaint,
    risk_assessment: state.riskAssessmentResult!,
    workflow_history: history,
  };
}
