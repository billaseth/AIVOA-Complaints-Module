import React from 'react';
import { Pill } from 'lucide-react';
import { FieldDisplay } from './FieldDisplay';

export const ProductSection: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
          <Pill className="w-4 h-4" />
        </div>
        <h2 className="font-semibold text-sm text-slate-800">2. Product Identification</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="md:col-span-2">
          <FieldDisplay
            label="Product Name"
            fieldKey="productName"
            placeholder="Awaiting AI extraction from document..."
            required={true}
            helpText="Must match registered drug master file or trade name."
          />
        </div>

        <FieldDisplay
          label="Dosage Form"
          fieldKey="dosageForm"
          type="select"
          options={[
            'Tablet',
            'Capsule',
            'Injectable',
            'Ointment / Cream',
            'Oral Liquid / Solution',
            'Inhaler / Aerosol',
            'Ophthalmic / Drops',
          ]}
          placeholder="Select Dosage Form..."
        />

        <FieldDisplay
          label="Strength / Dosage"
          fieldKey="strengthDosage"
          placeholder="e.g. 500mg, 10mg/mL"
        />
      </div>
    </div>
  );
};
