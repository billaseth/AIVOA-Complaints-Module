import React, { useRef } from 'react';
import { Upload, FileText, X, Sparkles, Send } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import {
  setRawNarrativeText,
  setUploadedDocument,
  clearUploadedDocument,
  setIsExtracting,
  setExtractionStep,
  addMessage,
  setCopilotError,
} from '../../store/copilotSlice';
import { setComplaintData } from '../../store/complaintSlice';

export const DocumentUploader: React.FC = () => {
  const dispatch = useAppDispatch();
  const rawText = useAppSelector((state) => state.copilot.rawNarrativeText);
  const uploadedDoc = useAppSelector((state) => state.copilot.uploadedDocument);
  const isExtracting = useAppSelector((state) => state.copilot.isExtracting);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        dispatch(
          setUploadedDocument({
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            type: file.type || 'text/plain',
            content: text,
          })
        );
        dispatch(setRawNarrativeText(text));
      };
      reader.readAsText(file);
    } else {
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        dispatch(
          setUploadedDocument({
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            type: file.type || 'application/pdf',
            content: base64,
          })
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const executeExtraction = async () => {
    if (!rawText.trim() && !uploadedDoc) {
      alert('Please paste a complaint narrative or upload a document first.');
      return;
    }

    try {
      dispatch(setIsExtracting(true));
      dispatch(setExtractionStep('ingesting'));

      // Step 1: Ingestion
      await new Promise((r) => setTimeout(r, 600));
      dispatch(setExtractionStep('extracting_entities'));

      // Step 2: Call Server API /api/extract-complaint
      const response = await fetch('/api/extract-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: rawText,
          documentName: uploadedDoc?.name || 'Copilot Text Input',
          documentType: uploadedDoc?.type,
          documentBase64: uploadedDoc?.type.includes('image') || uploadedDoc?.type.includes('pdf') ? uploadedDoc.content : null,
        }),
      });

      dispatch(setExtractionStep('evaluating_gmp'));
      await new Promise((r) => setTimeout(r, 500));

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to extract entities.');
      }

      const extractedPayload = result.data;

      // Dispatch directly to Redux Complaint Store!
      dispatch(setComplaintData(extractedPayload));
      dispatch(setExtractionStep('completed'));
      dispatch(setIsExtracting(false));

      // Add Copilot notification message
      dispatch(
        addMessage({
          id: `ext-${Date.now()}`,
          sender: 'assistant',
          text: `Extraction Complete! I parsed the document and updated the Redux complaint form. ${
            extractedPayload.productName ? `Extracted product: "${extractedPayload.productName}".` : ''
          } ${extractedPayload.batchNumber ? `Batch Number: "${extractedPayload.batchNumber}".` : ''}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          extractedPayload,
          confidence: extractedPayload.extractionConfidence || 95,
        })
      );
    } catch (err: any) {
      console.error('Extraction error:', err);
      dispatch(setCopilotError(err.message || 'Error occurred during entity extraction.'));
    }
  };

  // Sample Real-World Pharma Complaints (NO HARDCODED DATA inside the app state; these are test narratives to paste for verification)
  const handleLoadSampleNarrative = (sampleType: 'particle' | 'packaging' | 'adverse') => {
    let sampleText = '';
    if (sampleType === 'particle') {
      sampleText = `URGENT COMPLAINT MEMO
From: Dr. Aris Thorne, Chief Pharmacist, Mercy Health System (Email: athorne@mercyhealth.org, Tel: 555-019-8833)
Date: 2026-07-25

We received a customer complaint regarding Product: CardioFlow Infusion Solution 100mg/50mL.
Batch Number: CF-2026-09A (Expiry: 2028-03-31, Mfg Date: 2026-01-10).
Quantity affected: 45 IV bags.

Incident Summary:
During pre-administration inspection in the Intensive Care Unit on 2026-07-24, nursing staff identified visible black particulate matter floating in 3 unopened IV infusion bags. Administration was immediately halted. No patient was exposed.

Please log this product quality defect immediately and advise on sample return instructions.`;
    } else if (sampleType === 'packaging') {
      sampleText = `To: Regulatory Affairs & QA Department
From: BioMed Wholesale Distributors (Contact: Sarah Jenkins, sjenkins@biomeddist.com)
Facility: Regional Distribution Hub #4
Date of Receipt: 2026-07-26

Complaint Details:
Product: NeuroShield Capsule 50mg
Lot/Batch #: NS-9821-B
Missing values in shipment notice: Expiry date not printed on outer carton, though inner blister foil states EXP: 11/2027.
Quantity affected: 200 cartons (NDC: 45892-019-12).

Issue:
Cartons received yesterday exhibited illegible inkjet lot coding and missing expiration date on primary carton label. Potential mislabeling under GMP guidelines.`;
    } else if (sampleType === 'adverse') {
      sampleText = `ADVERSE EVENT & EFFICACY DEFECT REPORT
Reporting Source: St. Vincent General Hospital, Emergency Dept.
Reporter Name: Dr. Elena Rostova (elena.rostova@stvincent.org)
Date of Incident: 2026-07-22

Product Name: PulmoClear Inhalation Suspension 2.5mg/3mL
Batch Number: PC-4481
Affected Quantity: 1 unit

Event Narrative:
An adult male patient experienced severe broncho-spasm and hives approximately 10 minutes following inhalation of PulmoClear from batch PC-4481. Patient required emergency administration of subcutaneous epinephrine and antihistamines. Patient is now stabilized.

Please initiate an immediate adverse event reportability assessment and check batch retention samples.`;
    }

    dispatch(setRawNarrativeText(sampleText));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
            <Upload className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-sm text-slate-800">
            Document Ingestion & AI Extractor
          </h3>
        </div>

        {/* Preset Sample Buttons for Testing */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-slate-400 font-medium mr-1">Load Test Narrative:</span>
          <button
            onClick={() => handleLoadSampleNarrative('particle')}
            className="text-[10px] bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-medium px-2 py-0.5 rounded border border-slate-200 transition-colors"
          >
            IV Contamination
          </button>
          <button
            onClick={() => handleLoadSampleNarrative('packaging')}
            className="text-[10px] bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-medium px-2 py-0.5 rounded border border-slate-200 transition-colors"
          >
            Mislabeling
          </button>
          <button
            onClick={() => handleLoadSampleNarrative('adverse')}
            className="text-[10px] bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-medium px-2 py-0.5 rounded border border-slate-200 transition-colors"
          >
            Adverse Event
          </button>
        </div>
      </div>

      {/* File Dropzone */}
      <div className="space-y-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".txt,.pdf,.png,.jpg,.jpeg,.doc,.docx"
          className="hidden"
        />

        {uploadedDoc ? (
          <div className="bg-indigo-50/60 border border-indigo-200 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-indigo-600" />
              <div>
                <p className="text-xs font-semibold text-indigo-950">{uploadedDoc.name}</p>
                <p className="text-[10px] text-indigo-700/80">{uploadedDoc.size} • {uploadedDoc.type}</p>
              </div>
            </div>
            <button
              onClick={() => dispatch(clearUploadedDocument())}
              className="p-1 hover:bg-indigo-100 text-indigo-600 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50 hover:bg-indigo-50/30 rounded-xl p-4 text-center cursor-pointer transition-all"
          >
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
            <p className="text-xs font-medium text-slate-700">
              Click to upload complaint document (PDF, TXT, PNG)
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Or paste text narrative in the text box below
            </p>
          </div>
        )}
      </div>

      {/* Narrative Text Input Area */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Complaint Narrative / Email Content:
          </label>
          {rawText.length > 0 && (
            <button
              onClick={() => dispatch(setRawNarrativeText(''))}
              className="text-[10px] text-slate-400 hover:text-slate-600"
            >
              Clear Text
            </button>
          )}
        </div>

        <textarea
          value={rawText}
          onChange={(e) => dispatch(setRawNarrativeText(e.target.value))}
          placeholder="Paste raw customer email, phone call log, hospital complaint letter, or inspection notes here..."
          rows={5}
          className="w-full text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all resize-none"
        />
      </div>

      {/* Primary Trigger Action */}
      <button
        onClick={executeExtraction}
        disabled={isExtracting || (!rawText.trim() && !uploadedDoc)}
        className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 text-white transition-all shadow-sm ${
          isExtracting || (!rawText.trim() && !uploadedDoc)
            ? 'bg-slate-300 cursor-not-allowed text-slate-500'
            : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] shadow-indigo-200'
        }`}
      >
        <Sparkles className="w-4 h-4 text-indigo-200" />
        <span>{isExtracting ? 'Extracting Complaint Entities...' : 'Run AI Entity Extraction & Populate Redux'}</span>
      </button>
    </div>
  );
};
