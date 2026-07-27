import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ComplaintData, ComplaintStatus, SavedComplaintRecord } from '../types/complaint';

export interface ExtendedComplaintState extends ComplaintData {
  savedRecords: SavedComplaintRecord[];
  lastSavedRecord: SavedComplaintRecord | null;
  showSavedSuccessModal: boolean;
}

const loadSavedFromStorage = (): SavedComplaintRecord[] => {
  try {
    const saved = localStorage.getItem('aivoa_saved_complaints');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// INITIAL STATE: Strictly NULL / Blank according to pharmaceutical guidelines.
export const initialComplaintState: ExtendedComplaintState = {
  recordId: undefined,
  // Complainant Info
  complainantName: null,
  complainantType: null,
  complaintSource: null,
  contactEmail: null,
  contactPhone: null,
  organization: null,

  // Product Details
  productName: null,
  dosageForm: null,
  strengthDosage: null,
  batchNumber: null,
  manufacturingDate: null,
  expiryDate: null,
  ndcNumber: null,

  // Complaint Classification
  complaintType: null,
  complaintDate: null,
  severity: null,
  priority: null,
  affectedQuantity: null,
  unitOfMeasure: null,
  incidentDate: null,
  receiptDate: null,
  narrativeSummary: null,

  // Regulatory Assessment
  adverseEventReportable: null,
  gmpDefectCategory: null,
  rootCauseHypothesis: null,
  recommendedCAPA: null,
  riskScore: null,
  missingFields: [],

  // Metadata
  status: 'Draft',
  sourceDocumentName: null,
  extractedAt: null,
  extractionConfidence: null,
  isManualEditUnlocked: true,

  // Saved Records Management
  savedRecords: loadSavedFromStorage(),
  lastSavedRecord: null,
  showSavedSuccessModal: false,
};

export const complaintSlice = createSlice({
  name: 'complaint',
  initialState: initialComplaintState,
  reducers: {
    // Populate form fields directly from AI Extractor response
    setComplaintData: (state, action: PayloadAction<Partial<ComplaintData>>) => {
      const payload = action.payload;
      
      // Update fields if present in payload
      Object.keys(payload).forEach((key) => {
        const fieldKey = key as keyof ComplaintData;
        if (fieldKey in state && fieldKey !== 'isManualEditUnlocked') {
          // @ts-ignore
          state[fieldKey] = payload[fieldKey];
        }
      });

      // Recalculate missing regulatory fields required for FDA GMP compliance
      const missing: string[] = [];
      if (!state.productName) missing.push('Product Name');
      if (!state.batchNumber) missing.push('Batch / Lot Number');
      if (!state.expiryDate) missing.push('Expiry Date');
      if (!state.complainantName) missing.push('Complainant Name');
      if (!state.complaintType) missing.push('Complaint Classification');
      if (!state.incidentDate) missing.push('Incident Date');
      if (!state.narrativeSummary) missing.push('Complaint Narrative');

      state.missingFields = missing;
      if (state.status === 'Draft') {
        state.status = 'Extracted';
      }
    },

    // Update single field if manual edit is unlocked or programmatically dispatched
    updateField: (state, action: PayloadAction<{ field: keyof ComplaintData; value: any }>) => {
      const { field, value } = action.payload;
      if (field in state) {
        // @ts-ignore
        state[field] = value;
      }

      // Recalculate missing regulatory fields required for FDA GMP compliance
      const missing: string[] = [];
      if (!state.productName) missing.push('Product Name');
      if (!state.batchNumber) missing.push('Batch / Lot Number');
      if (!state.expiryDate) missing.push('Expiry Date');
      if (!state.complainantName) missing.push('Complainant Name');
      if (!state.complaintType) missing.push('Complaint Classification');
      if (!state.incidentDate) missing.push('Incident Date');
      if (!state.narrativeSummary) missing.push('Complaint Narrative');

      state.missingFields = missing;
    },

    // Save current complaint form as a record
    saveCurrentComplaintRecord: (state) => {
      if (!state.recordId) {
        state.recordId = `CMP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      }
      state.status = 'Under Review';

      const complaintSnapshot: ComplaintData = {
        recordId: state.recordId,
        complainantName: state.complainantName,
        complainantType: state.complainantType,
        complaintSource: state.complaintSource,
        contactEmail: state.contactEmail,
        contactPhone: state.contactPhone,
        organization: state.organization,
        productName: state.productName,
        dosageForm: state.dosageForm,
        strengthDosage: state.strengthDosage,
        batchNumber: state.batchNumber,
        manufacturingDate: state.manufacturingDate,
        expiryDate: state.expiryDate,
        ndcNumber: state.ndcNumber,
        complaintType: state.complaintType,
        complaintDate: state.complaintDate,
        severity: state.severity,
        priority: state.priority,
        affectedQuantity: state.affectedQuantity,
        unitOfMeasure: state.unitOfMeasure,
        incidentDate: state.incidentDate,
        receiptDate: state.receiptDate,
        narrativeSummary: state.narrativeSummary,
        adverseEventReportable: state.adverseEventReportable,
        gmpDefectCategory: state.gmpDefectCategory,
        rootCauseHypothesis: state.rootCauseHypothesis,
        recommendedCAPA: state.recommendedCAPA,
        riskScore: state.riskScore,
        missingFields: state.missingFields,
        status: state.status,
        sourceDocumentName: state.sourceDocumentName,
        extractedAt: state.extractedAt,
        extractionConfidence: state.extractionConfidence,
        isManualEditUnlocked: state.isManualEditUnlocked,
      };

      const record: SavedComplaintRecord = {
        id: state.recordId,
        savedAt: new Date().toLocaleString(),
        data: complaintSnapshot,
      };

      // Filter out existing record if updating
      const existingFiltered = state.savedRecords.filter((r) => r.id !== record.id);
      state.savedRecords = [record, ...existingFiltered];
      state.lastSavedRecord = record;
      state.showSavedSuccessModal = true;

      try {
        localStorage.setItem('aivoa_saved_complaints', JSON.stringify(state.savedRecords));
      } catch (err) {
        console.error('Failed to save to localStorage:', err);
      }
    },

    closeSavedSuccessModal: (state) => {
      state.showSavedSuccessModal = false;
    },

    loadSavedRecord: (state, action: PayloadAction<SavedComplaintRecord>) => {
      const data = action.payload.data;
      state.recordId = data.recordId || action.payload.id;
      state.complainantName = data.complainantName;
      state.complainantType = data.complainantType;
      state.complaintSource = data.complaintSource;
      state.contactEmail = data.contactEmail;
      state.contactPhone = data.contactPhone;
      state.organization = data.organization;
      state.productName = data.productName;
      state.dosageForm = data.dosageForm;
      state.strengthDosage = data.strengthDosage;
      state.batchNumber = data.batchNumber;
      state.manufacturingDate = data.manufacturingDate;
      state.expiryDate = data.expiryDate;
      state.ndcNumber = data.ndcNumber;
      state.complaintType = data.complaintType;
      state.complaintDate = data.complaintDate;
      state.severity = data.severity;
      state.priority = data.priority;
      state.affectedQuantity = data.affectedQuantity;
      state.unitOfMeasure = data.unitOfMeasure;
      state.incidentDate = data.incidentDate;
      state.receiptDate = data.receiptDate;
      state.narrativeSummary = data.narrativeSummary;
      state.adverseEventReportable = data.adverseEventReportable;
      state.gmpDefectCategory = data.gmpDefectCategory;
      state.rootCauseHypothesis = data.rootCauseHypothesis;
      state.recommendedCAPA = data.recommendedCAPA;
      state.riskScore = data.riskScore;
      state.missingFields = data.missingFields;
      state.status = data.status;
      state.sourceDocumentName = data.sourceDocumentName;
      state.extractedAt = data.extractedAt;
      state.extractionConfidence = data.extractionConfidence;
    },

    deleteSavedRecord: (state, action: PayloadAction<string>) => {
      state.savedRecords = state.savedRecords.filter((r) => r.id !== action.payload);
      try {
        localStorage.setItem('aivoa_saved_complaints', JSON.stringify(state.savedRecords));
      } catch (err) {
        console.error('Failed to save to localStorage:', err);
      }
    },

    // Toggle manual override lock
    toggleManualEditLock: (state) => {
      state.isManualEditUnlocked = !state.isManualEditUnlocked;
    },

    // Update status
    setComplaintStatus: (state, action: PayloadAction<ComplaintStatus>) => {
      state.status = action.payload;
    },

    // Reset complaint form back to strictly blank/null state
    resetComplaintForm: (state) => ({
      ...initialComplaintState,
      savedRecords: state.savedRecords,
    }),
  },
});

export const {
  setComplaintData,
  updateField,
  saveCurrentComplaintRecord,
  closeSavedSuccessModal,
  loadSavedRecord,
  deleteSavedRecord,
  toggleManualEditLock,
  setComplaintStatus,
  resetComplaintForm,
} = complaintSlice.actions;

export default complaintSlice.reducer;
