import { GoogleGenAI } from '@google/genai';

export interface FullRiskAssessmentOutput {
  severity: 'Critical' | 'Major' | 'Minor' | string;
  priority: 'Immediate' | 'High' | 'Standard' | 'Low' | string;
  business_impact: string;
  recommended_action: string;
  escalation: string;
  confidence_score: number;
  reasoning: string;
}

export async function executeRiskAssessmentNode(
  ai: GoogleGenAI,
  complaintData: any
): Promise<FullRiskAssessmentOutput> {
  const systemPrompt = `You are the AI Risk Assessment Classifier Node for a Pharmaceutical Complaint Management System.

Your ONLY task is to classify risk based STRICTLY on the provided complaint description and metadata.

CRITICAL GROQ / GEMINI RULES:
1. NEVER INVENT OR FABRICATE ANY PHARMACEUTICAL COMPLAINT INFORMATION OR DATA.
2. DO NOT GENERATE PRODUCT NAMES, BATCH NUMBERS, OR DATES. ONLY CLASSIFY RISK.
3. NEVER USE HARDCODED PHARMACEUTICAL EXAMPLES.
4. Risk must be inferred strictly from the actual complaint description.
5. STRICT JSON ONLY. NO MARKDOWN FENCES. NO EXPLANATIONS. STRICT JSON.

OUTPUT SCHEMA:
{
  "severity": "Critical" | "Major" | "Minor",
  "priority": "Immediate" | "High" | "Standard" | "Low",
  "business_impact": "Detailed explanation of potential regulatory, financial, patient-safety, or supply-chain impact",
  "recommended_action": "Clear operational next steps (e.g., quarantine lot, request sample, initiate QA investigation)",
  "escalation": "Target department or authority for escalation (e.g., Regulatory Affairs, Quality Assurance Recall Board, Field Action Team)",
  "confidence_score": 0.95,
  "reasoning": "Concise justification based strictly on the complaint narrative"
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: [`Complaint Data for Risk Assessment:\n${JSON.stringify(complaintData, null, 2)}`],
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
