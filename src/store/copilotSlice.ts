import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatMessage, ComplaintData } from '../types/complaint';

export interface CopilotState {
  messages: ChatMessage[];
  isExtracting: boolean;
  extractionStep: 'idle' | 'ingesting' | 'extracting_entities' | 'evaluating_gmp' | 'completed' | 'error';
  lastExtractedPayload: Partial<ComplaintData> | null;
  uploadedDocument: {
    name: string;
    size: string;
    type: string;
    content: string; // Base64 or plain text
  } | null;
  rawNarrativeText: string;
  errorMessage: string | null;
}

const initialCopilotState: CopilotState = {
  messages: [
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "Hello! 👋\n\nUpload a complaint document or describe the complaint below.\n\nI'll automatically extract the complaint details and update the Customer Complaint Form.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ],
  isExtracting: false,
  extractionStep: 'idle',
  lastExtractedPayload: null,
  uploadedDocument: null,
  rawNarrativeText: '',
  errorMessage: null,
};

export const copilotSlice = createSlice({
  name: 'copilot',
  initialState: initialCopilotState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setRawNarrativeText: (state, action: PayloadAction<string>) => {
      state.rawNarrativeText = action.payload;
    },
    setUploadedDocument: (state, action: PayloadAction<CopilotState['uploadedDocument']>) => {
      state.uploadedDocument = action.payload;
    },
    clearUploadedDocument: (state) => {
      state.uploadedDocument = null;
    },
    setIsExtracting: (state, action: PayloadAction<boolean>) => {
      state.isExtracting = action.payload;
    },
    setExtractionStep: (state, action: PayloadAction<CopilotState['extractionStep']>) => {
      state.extractionStep = action.payload;
    },
    setLastExtractedPayload: (state, action: PayloadAction<Partial<ComplaintData> | null>) => {
      state.lastExtractedPayload = action.payload;
    },
    setCopilotError: (state, action: PayloadAction<string | null>) => {
      state.errorMessage = action.payload;
      state.isExtracting = false;
      state.extractionStep = 'error';
    },
    clearChatHistory: (state) => {
      state.messages = initialCopilotState.messages;
      state.uploadedDocument = null;
      state.rawNarrativeText = '';
      state.lastExtractedPayload = null;
      state.extractionStep = 'idle';
      state.errorMessage = null;
    }
  },
});

export const {
  addMessage,
  setRawNarrativeText,
  setUploadedDocument,
  clearUploadedDocument,
  setIsExtracting,
  setExtractionStep,
  setLastExtractedPayload,
  setCopilotError,
  clearChatHistory,
} = copilotSlice.actions;

export default copilotSlice.reducer;
