import React from 'react';
import { AlertCircle, FileText } from 'lucide-react';
import { FieldDisplay } from './FieldDisplay';

export const ClassificationSection: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <div className="p-1.5 bg-amber-50 text-amber-600 rounded-md">
          <AlertCircle className="w-4 h-4" />
        </div>
        <h2 className="font-semibold text-sm text-slate-800">4. Complaint Classification & Defect Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <FieldDisplay
          label="Complaint Classification Type"
          fieldKey="complaintType"
          type="select"
          options={[
            'Product Quality',
            'Adverse Event',
            'Packaging & Labeling',
            'Falsified / Counterfeit Suspect',
            'Stability / Storage Defect',
            'Efficacy Defect / Subtherapeutic',
            'Contamination / Foreign Particle',
          ]}
          placeholder="Select Classification..."
          required={true}
        />

        <FieldDisplay
          label="Severity Rating"
          fieldKey="severity"
          type="select"
          options={['Critical', 'Major', 'Minor']}
          placeholder="Select Severity..."
          required={true}
        />

        <FieldDisplay
          label="Affected Quantity"
          fieldKey="affectedQuantity"
          type="text"
          placeholder="e.g. 1500 units"
        />

        <FieldDisplay
          label="Unit of Measure"
          fieldKey="unitOfMeasure"
          placeholder="e.g. Blister packs, Vials, Cartons"
        />

        <FieldDisplay
          label="Incident Date"
          fieldKey="incidentDate"
          type="date"
          required={true}
        />

        <FieldDisplay
          label="Receipt Date at Facility"
          fieldKey="receiptDate"
          type="date"
        />

        <div className="md:col-span-2">
          <FieldDisplay
            label="Customer Complaint Narrative Summary"
            fieldKey="narrativeSummary"
            type="textarea"
            placeholder="Extracted complaint narrative will appear here..."
            required={true}
          />
        </div>
      </div>
    </div>
  );
};
