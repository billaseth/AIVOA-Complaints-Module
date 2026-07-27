import { GoogleGenAI } from '@google/genai';

export interface LogComplaintInput {
  text: string;
}

export interface LogComplaintOutput {
  complaint: {
    product_name: string | null;
    strength: string | null;
    batch_number: string | null;
    manufacture_date: string | null;
    expiry_date: string | null;
    quantity: string | number | null;
    complaint_description: string;
    customer_name: string | null;
  };
  risk_assessment: {
    severity: string;
    priority: string;
    next_action: string;
    justification: string;
  };
}

export async function executeLogComplaintTool(
  ai: GoogleGenAI,
  inputText: string
): Promise<LogComplaintOutput> {
  if (!inputText || !inputText.trim()) {
    throw new Error('Input text is required for log_complaint_tool.');
  }

  const systemPrompt = `You are Tool 1: Log Complaint Tool for a Pharmaceutical Complaint Management System.

Your task is to take natural language complaint text and extract only explicitly stated entities, while performing a risk assessment based solely on the complaint description.

CRITICAL MANDATORY RULES:
1. STRICT TRUTHFULNESS: DO NOT INVENT, HALLUCINATE, OR ASSUME ANY PHARMACEUTICAL DATA!
2. Do NOT assume any product name, dosage strength, batch number, manufacture date, expiry date, quantity, or customer name.
3. If a field is NOT explicitly mentioned in the user input text, set its value to null.
4. NEVER return fake values or strings like "N/A", "Unknown", or default placeholders. Use null.
5. "complaint_description" must capture the verbatim or cleanly formatted narrative from the user.
6. In "risk_assessment", infer:
   - "severity": "Critical" | "High" | "Medium" | "Low"
   - "priority": "Immediate" | "High" | "Standard" | "Low"
   - "next_action": recommended next step (e.g. "Request product name, lot number, and photo from reporter")
   - "justification": concise reasoning based strictly on the complaint narrative
7. Return ONLY valid JSON adhering strictly to the schema below. No markdown fences.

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

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: [`User Input:\n"${inputText}"`],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      temperature: 0.1, // Low temperature for deterministic extraction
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
