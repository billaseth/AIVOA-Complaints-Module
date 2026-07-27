import React from 'react';
import { User, Building2, Mail, Phone } from 'lucide-react';
import { FieldDisplay } from './FieldDisplay';

export const ComplainantSection: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
          <User className="w-4 h-4" />
        </div>
        <h2 className="font-semibold text-sm text-slate-800">1. Complainant & Contact Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <FieldDisplay
          label="Complaint Source"
          fieldKey="complaintSource"
          type="select"
          options={['Email', 'Phone Call', 'Customer Portal', 'Regulatory Notice', 'Sales Representative', 'Quality Audit']}
          placeholder="Select Source..."
        />

        <FieldDisplay
          label="Complainant Name"
          fieldKey="complainantName"
          placeholder="e.g. Dr. John Smith"
          required={true}
        />

        <FieldDisplay
          label="Complainant Type"
          fieldKey="complainantType"
          type="select"
          options={[
            'Healthcare Professional',
            'Patient',
            'Distributor',
            'Pharmacy',
            'Hospital',
            'Regulatory Body',
          ]}
          placeholder="Select Complainant Type..."
        />

        <FieldDisplay
          label="Contact Email"
          fieldKey="contactEmail"
          type="text"
          placeholder="e.g. contact@hospital.org"
        />

        <FieldDisplay
          label="Contact Phone"
          fieldKey="contactPhone"
          type="text"
          placeholder="e.g. +1 (555) 019-2834"
        />

        <div className="md:col-span-2">
          <FieldDisplay
            label="Organization / Healthcare Facility"
            fieldKey="organization"
            placeholder="e.g. St. Jude Regional Hospital"
          />
        </div>
      </div>
    </div>
  );
};
