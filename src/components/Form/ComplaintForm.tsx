import React, { useState } from 'react';
import { RotateCcw, Save, Lock, Unlock, Edit3, FolderOpen, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { resetComplaintForm, saveCurrentComplaintRecord, toggleManualEditLock } from '../../store/complaintSlice';
import { ComplainantSection } from './ComplainantSection';
import { ProductSection } from './ProductSection';
import { BatchSection } from './BatchSection';
import { ClassificationSection } from './ClassificationSection';
import { RegulatoryAssessmentSection } from './RegulatoryAssessmentSection';
import { SavedRecordsModal } from './SavedRecordsModal';
import { SavedSuccessModal } from './SavedSuccessModal';

export const ComplaintForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const complaint = useAppSelector((state) => state.complaint);
  const savedRecords = useAppSelector((state) => state.complaint.savedRecords) || [];

  const [isSavedRecordsOpen, setIsSavedRecordsOpen] = useState(false);
  const [emptySaveWarning, setEmptySaveWarning] = useState(false);

  // Checks if any meaningful data is present in the form
  const isFormPopulated = Boolean(
    complaint.productName ||
      complaint.complainantName ||
      complaint.batchNumber ||
      complaint.narrativeSummary ||
      complaint.complaintSource ||
      complaint.dosageForm ||
      complaint.complaintType ||
      complaint.severity ||
      complaint.incidentDate
  );

  const handleReset = () => {
    setEmptySaveWarning(false);
    dispatch(resetComplaintForm());
  };

  const handleSave = () => {
    if (!isFormPopulated) {
      setEmptySaveWarning(true);
      setTimeout(() => setEmptySaveWarning(false), 4000);
      return;
    }
    setEmptySaveWarning(false);
    dispatch(saveCurrentComplaintRecord());
  };

  const handleToggleLock = () => {
    dispatch(toggleManualEditLock());
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 border-r border-slate-200 overflow-hidden font-sans relative">
      
      {/* Top Header */}
      <div className="p-4 md:p-5 bg-white border-b border-slate-200 shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              Customer Complaint Form
            </h1>
            {complaint.recordId && (
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                {complaint.recordId}
              </span>
            )}
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                complaint.status === 'Draft'
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : complaint.status === 'Extracted'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              • {complaint.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Fill details manually or upload a document to auto-populate via AI Copilot
          </p>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2">
          {/* Saved Records Button */}
          <button
            onClick={() => setIsSavedRecordsOpen(true)}
            type="button"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
            title="View saved complaint records"
          >
            <FolderOpen className="w-3.5 h-3.5 text-slate-500" />
            <span>Records ({savedRecords.length})</span>
          </button>

          {/* Manual Edit Unlock Toggle */}
          <button
            onClick={handleToggleLock}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all shadow-2xs border cursor-pointer ${
              complaint.isManualEditUnlocked
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
            title={complaint.isManualEditUnlocked ? 'Manual Edit Enabled (Click to Lock)' : 'Manual Edit Locked (Click to Unlock)'}
          >
            {complaint.isManualEditUnlocked ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden md:inline">Edit Enabled</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden md:inline">Edit Locked</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Interactive Form Body */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
        
        {/* User Tip Banner */}
        <div className="bg-blue-50/80 border border-blue-200/90 rounded-xl p-3 flex items-center gap-3 text-xs text-blue-900">
          <Edit3 className="w-4 h-4 text-blue-600 shrink-0" />
          <p className="leading-snug">
            <span className="font-semibold">Direct Manual Entry Enabled:</span> Click any input field below to enter or adjust details directly. You can also upload a document or chat with the AI Copilot on the right.
          </p>
        </div>

        {/* Empty Save Warning Banner */}
        {emptySaveWarning && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-center gap-3 text-xs text-amber-900 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="font-medium">
              Form is blank! Please enter at least one field (or extract document details) before saving a complaint record.
            </p>
          </div>
        )}

        {/* SECTION 1: ORIGIN & CUSTOMER DETAILS */}
        <ComplainantSection />

        {/* SECTION 2: PRODUCT IDENTIFICATION */}
        <ProductSection />

        {/* SECTION 3: BATCH & SERIALIZATION */}
        <BatchSection />

        {/* SECTION 4: COMPLAINT CLASSIFICATION */}
        <ClassificationSection />

        {/* SECTION 5: AI REGULATORY & CAPA ASSESSMENT */}
        <RegulatoryAssessmentSection />

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between bg-white p-4 rounded-xl shadow-xs">
          <button
            onClick={handleReset}
            type="button"
            className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Form</span>
          </button>

          <button
            onClick={handleSave}
            type="button"
            className="px-5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Complaint Record</span>
          </button>
        </div>

      </div>

      {/* Saved Records Drawer Modal */}
      <SavedRecordsModal
        isOpen={isSavedRecordsOpen}
        onClose={() => setIsSavedRecordsOpen(false)}
      />

      {/* Save Confirmation Modal */}
      <SavedSuccessModal
        onOpenSavedRecords={() => setIsSavedRecordsOpen(true)}
      />

    </div>
  );
};

