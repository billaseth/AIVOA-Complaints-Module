import { GoogleGenAI } from '@google/genai';
import { LogComplaintOutput } from './logComplaint.js';

export interface DocumentExtractionInput {
  documentText?: string;
  documentBase64?: string;
  documentMimeType?: string;
  documentName?: string;
}

export async function executeDocumentExtractionTool(
  ai: GoogleGenAI,
  input: DocumentExtractionInput
): Promise<LogComplaintOutput> {
  if (!input.documentText && !input.documentBase64) {
    throw new Error('Either documentText or documentBase64 must be provided for document_extraction_tool.');
  }

  const systemPrompt = `You are Tool 3: Document Extraction Tool for a Pharmaceutical Complaint Management System.

Your task is to parse unstructured documents (PDF, OCR text, hospital email, call transcripts, image scans) and extract ONLY explicitly mentioned entities.

CRITICAL GROQ / GEMINI SYSTEM PROMPT RULES:
1. ABSOLUTE ZERO HALLUCINATION: NEVER INVENT OR GENERATE ANY PRODUCT NAME, BATCH NUMBER, EXPIRY DATE, MANUFACTURING DATE, STRENGTH, QUANTITY, OR CUSTOMER NAME!
2. IF A FIELD IS NOT EXPLICITLY FOUND IN THE DOCUMENT, SET ITS VALUE TO null.
3. NEVER return placeholder strings like "Unknown", "N/A", "Not specified", or fake sample data. Use null.
4. Extract verbatim narrative or clean summary into "complaint_description".
5. In "risk_assessment", perform AI risk classification inferred strictly from the extracted complaint description:
   - "severity": "Critical" | "High" | "Medium" | "Low"
   - "priority": "Immediate" | "High" | "Standard" | "Low"
   - "next_action": recommended action (e.g. "Request missing batch number and retain sample from reporter")
   - "justification": reasoning based strictly on document content
6. STRICT JSON ONLY. NO MARKDOWN wrapper. NO EXPLANATIONS. NO CODE FENCES.

EXPECTED JSON SCHEMA:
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
}`;

  const contents: any[] = [];

  if (input.documentBase64 && input.documentMimeType) {
    contents.push({
      inlineData: {
        mimeType: input.documentMimeType,
        data: input.documentBase64,
      },
    });
  }

  if (input.documentText) {
    contents.push(`Document Name: ${input.documentName || 'Uploaded File'}\nDocument Content:\n"${input.documentText}"`);
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      temperature: 0.0, // Absolute deterministic extraction
    },
  });

  const responseText = response.text || '{}';
  try {
    return JSON.parse(responseText);
  } catch (err) {
    const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  }
}
