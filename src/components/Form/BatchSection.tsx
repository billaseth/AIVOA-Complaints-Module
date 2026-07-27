import React from 'react';
import { Calendar, Tag } from 'lucide-react';
import { FieldDisplay } from './FieldDisplay';

export const BatchSection: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md">
          <Tag className="w-4 h-4" />
        </div>
        <div>
          <h2 className="font-semibold text-sm text-slate-800">3. Batch & Serialization Tracking</h2>
          <p className="text-[11px] text-slate-500">Critical FDA 21 CFR Part 211.198 requirements for genealogy verification</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <FieldDisplay
          label="Batch / Lot Number"
          fieldKey="batchNumber"
          placeholder="e.g. BATCH-2026-X89"
          required={true}
          helpText="Primary key for batch production record (BPR) trace"
        />

        <FieldDisplay
          label="National Drug Code (NDC) / MA Number"
          fieldKey="ndcNumber"
          placeholder="e.g. 0002-8215-01"
        />

        <FieldDisplay
          label="Manufacturing Date"
          fieldKey="manufacturingDate"
          type="date"
          placeholder="YYYY-MM-DD"
        />

        <FieldDisplay
          label="Expiry Date"
          fieldKey="expiryDate"
          type="date"
          placeholder="YYYY-MM-DD"
          required={true}
        />
      </div>
    </div>
  );
};
