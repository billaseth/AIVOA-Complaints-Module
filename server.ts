import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: '.env.example' });
}
import { createServer as createViteServer } from 'vite';
import { executeLogComplaintTool } from './server/tools/logComplaint.js';
import { executeEditComplaintTool } from './server/tools/editComplaint.js';
import { executeDocumentExtractionTool } from './server/tools/extractDocument.js';
import { runPharmaComplaintLangGraph } from './server/langgraph/graph.js';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Lazy initializer for Gemini client to prevent startup crashes if GEMINI_API_KEY is not set initially
function getGeminiClient(): GoogleGenAI {
  let apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    throw new Error('Gemini API key is missing or not configured. Please set a valid GEMINI_API_KEY in the Settings menu.');
  }
  apiKey = apiKey.replace(/^['"]|['"]$/g, '').trim();
  return new GoogleGenAI({ apiKey });
}

function formatApiError(error: any): string {
  const msg = typeof error === 'string' ? error : error?.message || JSON.stringify(error || '');
  if (
    msg.includes('API key not valid') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('GEMINI_API_KEY') ||
    msg.includes('INVALID_ARGUMENT')
  ) {
    return 'Gemini API key is invalid or not configured. Please ensure a valid API key is set in the application Settings menu.';
  }
  return msg;
}

// Tool 1: Log Complaint Tool API Endpoint
app.post('/api/log-complaint', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        error: 'Missing required field: "text" in request body.',
      });
    }

    const ai = getGeminiClient();
    const result = await executeLogComplaintTool(ai, text);

    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/log-complaint:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// Tool 2: Edit Complaint Tool API Endpoint
app.post('/api/edit-complaint', async (req, res) => {
  try {
    const { currentComplaint, userUpdate } = req.body;

    if (!userUpdate) {
      return res.status(400).json({
        error: 'Missing required field: "userUpdate" in request body.',
      });
    }

    if (!currentComplaint) {
      return res.status(400).json({
        error: 'Missing required field: "currentComplaint" in request body.',
      });
    }

    const ai = getGeminiClient();
    const result = await executeEditComplaintTool(ai, currentComplaint, userUpdate);

    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/edit-complaint:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// Tool 3: Document Extraction Tool API Endpoint
app.post('/api/extract-document', async (req, res) => {
  try {
    const { documentText, documentBase64, documentMimeType, documentName } = req.body;

    if (!documentText && !documentBase64) {
      return res.status(400).json({
        error: 'Missing required document text or base64 file.',
      });
    }

    const ai = getGeminiClient();
    const result = await executeDocumentExtractionTool(ai, {
      documentText,
      documentBase64,
      documentMimeType,
      documentName,
    });

    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/extract-document:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// Master LangGraph Workflow Orchestrator API Endpoint
app.post('/api/orchestrate', async (req, res) => {
  try {
    const { inputText, documentInput, currentComplaintState } = req.body;

    const ai = getGeminiClient();
    const result = await runPharmaComplaintLangGraph(ai, {
      inputText,
      documentInput,
      currentComplaintState,
    });

    return res.json(result);
  } catch (error: any) {
    console.error('Error in /api/orchestrate:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// 1. API Route: AI Complaint Extraction Endpoint
app.post('/api/extract-complaint', async (req, res) => {
  try {
    const { documentText, documentName, documentType, documentBase64 } = req.body;

    if (!documentText && !documentBase64) {
      return res.status(400).json({
        error: 'Missing text content or document file for complaint extraction.',
      });
    }

    const ai = getGeminiClient();

    const systemPrompt = `You are a Lead Quality Assurance & Regulatory Auditor in Pharmaceutical Manufacturing (FDA 21 CFR Part 211, EU GMP Chapter 8).
Your job is to analyze incoming customer complaint emails, phone logs, incident transcripts, or quality deviation reports, and extract precise complaint entities into a structured JSON record.

CRITICAL MANDATORY RULES:
1. STRICT TRUTHFULNESS: DO NOT INVENT, HALLUCINATE, OR ASSUME ANY PHARMACEUTICAL DATA!
2. If a field (e.g. batch number, product name, manufacturing date, expiry date, quantity, complainant name) is NOT explicitly stated in the source document, you MUST set its value to null.
3. NEVER return placeholder values like "N/A", "Unknown", or fake numbers. Use null.
4. If a field is present, format dates clearly as YYYY-MM-DD when possible.
5. Provide a realistic QA assessment for 'adverseEventReportable' (boolean), 'gmpDefectCategory', 'rootCauseHypothesis', and 'recommendedCAPA' based strictly on the extracted complaint details.
6. Return ONLY valid JSON adhering to the specified schema. No markdown wrapping.

REQUIRED JSON SCHEMA OUTPUT:
{
  "complainantName": string | null,
  "complainantType": "Healthcare Professional" | "Patient" | "Distributor" | "Pharmacy" | "Hospital" | "Regulatory Body" | null,
  "contactEmail": string | null,
  "contactPhone": string | null,
  "organization": string | null,

  "productName": string | null,
  "dosageForm": "Tablet" | "Capsule" | "Injectable" | "Ointment / Cream" | "Oral Liquid / Solution" | "Inhaler / Aerosol" | "Ophthalmic / Drops" | null,
  "strengthDosage": string | null,
  "batchNumber": string | null,
  "manufacturingDate": string | null,
  "expiryDate": string | null,
  "ndcNumber": string | null,

  "complaintType": "Product Quality" | "Adverse Event" | "Packaging & Labeling" | "Falsified / Counterfeit Suspect" | "Stability / Storage Defect" | "Efficacy Defect / Subtherapeutic" | "Contamination / Foreign Particle" | null,
  "severity": "Critical" | "Major" | "Minor" | null,
  "affectedQuantity": string | number | null,
  "unitOfMeasure": string | null,
  "incidentDate": string | null,
  "receiptDate": string | null,
  "narrativeSummary": string | null,

  "adverseEventReportable": boolean | null,
  "gmpDefectCategory": string | null,
  "rootCauseHypothesis": string | null,
  "recommendedCAPA": string[] | null,
  "riskScore": number | null,
  "extractionConfidence": number
}`;

    const contents: any[] = [];

    if (documentBase64 && documentType) {
      // Include image or inline binary document
      const mimeType = documentType.includes('pdf') ? 'application/pdf' : documentType.includes('png') ? 'image/png' : 'image/jpeg';
      contents.push({
        inlineData: {
          mimeType,
          data: documentBase64,
        }
      });
    }

    const userMessage = documentText
      ? `Source Document (${documentName || 'User Provided Complaint Input'}):\n\n${documentText}`
      : `Analyze the attached complaint document (${documentName || 'Uploaded File'}) and extract all entities.`;

    contents.push(userMessage);

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        temperature: 0.1, // Low temperature for high extraction fidelity
      },
    });

    const responseText = response.text || '{}';
    let extractedData = {};
    try {
      extractedData = JSON.parse(responseText);
    } catch (parseErr) {
      console.error('Failed to parse Gemini JSON output:', responseText);
      // Strip markdown code fences if present
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      extractedData = JSON.parse(cleaned);
    }

    return res.json({
      success: true,
      data: extractedData,
      extractedAt: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('Error in /api/extract-complaint:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// 2. API Route: AI Copilot Interactive Chat Endpoint
app.post('/api/copilot-chat', async (req, res) => {
  try {
    const { message, complaintContext, chatHistory } = req.body;

    const ai = getGeminiClient();

    const systemPrompt = `You are the AI Quality & Regulatory Copilot for a Pharmaceutical Manufacturing Complaint Management System.
Your task is to assist Quality Assurance (QA) managers.
You can answer QA and GMP compliance questions, OR process instructions from the user to update or correct fields in the customer complaint form.

Current Redux Complaint Form State:
${JSON.stringify(complaintContext || {}, null, 2)}

REQUIRED JSON RESPONSE FORMAT:
Return ONLY a valid JSON object with:
{
  "reply": "Your conversational response explaining what you did or answering the query.",
  "updatedFields": object containing any fields that should be updated in the complaint form, or null if no form fields changed.
}

If the user asks to change, update, or correct any complaint field (e.g., "Change product name to Paracetamol", "Set severity to Critical", "Update batch number to B-9012", "Change quantity to 500 kg"), include those key-value pairs inside "updatedFields".

Allowed keys inside "updatedFields":
- complainantName
- complainantType
- complaintSource
- contactEmail
- contactPhone
- organization
- productName
- dosageForm
- strengthDosage
- batchNumber
- manufacturingDate
- expiryDate
- ndcNumber
- complaintType
- complaintDate
- severity
- priority
- affectedQuantity
- unitOfMeasure
- incidentDate
- narrativeSummary
- gmpDefectCategory
- rootCauseHypothesis

Return ONLY valid JSON. No markdown backticks.`;

    const contents: any[] = [];
    if (Array.isArray(chatHistory)) {
      chatHistory.slice(-6).forEach((msg: any) => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const responseText = response.text || '{}';
    let parsed: any = {};
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    return res.json({
      success: true,
      reply: parsed.reply || responseText,
      updatedFields: parsed.updatedFields || null,
    });

  } catch (error: any) {
    console.error('Error in /api/copilot-chat:', error);
    return res.status(500).json({
      error: formatApiError(error),
    });
  }
});

// Vite Middleware for development mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pharma Complaint System Server running on http://localhost:${PORT}`);
  });
}

startServer();
