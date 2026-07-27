import { GoogleGenAI } from '@google/genai';
import { LogComplaintOutput } from './logComplaint.js';

export interface EditComplaintInput {
  currentComplaint: LogComplaintOutput;
  userUpdate: string;
}

export async function executeEditComplaintTool(
  ai: GoogleGenAI,
  currentComplaint: LogComplaintOutput,
  userUpdate: string
): Promise<LogComplaintOutput> {
  if (!userUpdate || !userUpdate.trim()) {
    throw new Error('User update text is required for edit_complaint_tool.');
  }

  const systemPrompt = `You are Tool 2: Edit Complaint Tool for a Pharmaceutical Complaint Management System.

Your task is to update an existing complaint record using new natural language input provided by the user.

CRITICAL MANDATORY RULES:
1. PRESERVE EXISTING DATA: Do NOT overwrite or clear existing field values unless explicitly requested by the user.
2. ONLY MODIFY MENTIONED FIELDS: Extract new information from "User Update" and update corresponding fields.
3. PRESERVE UNMENTIONED FIELDS: Keep all existing non-null values intact if they are not mentioned in the update.
4. STRICT TRUTHFULNESS: DO NOT INVENT, HALLUCINATE, OR ASSUME ANY PHARMACEUTICAL DATA!
5. If a field was previously null and is not mentioned in the new update, it MUST remain null.
6. Update "risk_assessment" (severity, priority, next_action, justification) based on the combined information. If required missing info (e.g., batch number or product name) was supplied, update "next_action" accordingly (e.g., transition from requesting batch info to initiating batch investigation).
7. Return ONLY valid JSON with the exact same structure as input.

INPUT CURRENT COMPLAINT:
${JSON.stringify(currentComplaint, null, 2)}

EXPECTED OUTPUT FORMAT:
{
  "complaint": {
    "product_name": string | null,
    "strength": string | null,
    "batch_number": string | null,
    "manufacture_date": string | null,
    "expiry_date": string | null,
    "quantity": string | number | null,
    "complaint_description": string,
    "customer_name": string | null
  },
  "risk_assessment": {
    "severity": string,
    "priority": string,
    "next_action": string,
    "justification": string
  }
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: [`User Update:\n"${userUpdate}"`],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      temperature: 0.1,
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
