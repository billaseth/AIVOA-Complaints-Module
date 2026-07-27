export type ComplainantType = 
  | 'Healthcare Professional'
  | 'Patient'
  | 'Distributor'
  | 'Pharmacy'
  | 'Hospital'
  | 'Regulatory Body'
  | null;

export type DosageForm = 
  | 'Tablet'
  | 'Capsule'
  | 'Injectable'
  | 'Ointment / Cream'
  | 'Oral Liquid / Solution'
  | 'Inhaler / Aerosol'
  | 'Ophthalmic / Drops'
  | null;

export type ComplaintType = 
  | 'Product Quality'
  | 'Adverse Event'
  | 'Packaging & Labeling'
  | 'Falsified / Counterfeit Suspect'
  | 'Stability / Storage Defect'
  | 'Efficacy Defect / Subtherapeutic'
  | 'Contamination / Foreign Particle'
  | null;

export type SeverityLevel = 'Critical' | 'Major' | 'Minor' | null;

export type ComplaintStatus = 'Draft' | 'Extracted' | 'Under Review' | 'Escalated to CAPA' | 'Closed';

export interface ComplainantInfo {
  complainantName: string | null;
  complainantType: ComplainantType;
  complaintSource: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  organization: string | null;
}

export interface ProductDetails {
  productName: string | null;
  dosageForm: DosageForm;
  strengthDosage: string | null;
  batchNumber: string | null;
  manufacturingDate: string | null;
  expiryDate: string | null;
  ndcNumber: string | null;
}

export interface ComplaintClassification {
  complaintType: ComplaintType;
  complaintDate: string | null;
  severity: SeverityLevel;
  priority: string | null;
  affectedQuantity: string | number | null;
  unitOfMeasure: string | null;
  incidentDate: string | null;
  receiptDate: string | null;
  narrativeSummary: string | null;
}

export interface RegulatoryAssessment {
  adverseEventReportable: boolean | null;
  gmpDefectCategory: string | null;
  rootCauseHypothesis: string | null;
  recommendedCAPA: string[] | null;
  riskScore: number | null;
  missingFields: string[];
}

export interface ComplaintData extends ComplainantInfo, ProductDetails, ComplaintClassification, RegulatoryAssessment {
  recordId?: string;
  status: ComplaintStatus;
  sourceDocumentName: string | null;
  extractedAt: string | null;
  extractionConfidence: number | null; // 0 to 100
  isManualEditUnlocked: boolean;
}

export interface SavedComplaintRecord {
  id: string;
  savedAt: string;
  data: ComplaintData;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
  extractedPayload?: Partial<ComplaintData>;
  suggestedActions?: string[];
  confidence?: number;
}
