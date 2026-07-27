import React from 'react';
import { CheckCircle2, FileText, X, FolderOpen, ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { closeSavedSuccessModal } from '../../store/complaintSlice';

interface SavedSuccessModalProps {
  onOpenSavedRecords: () => void;
}

export const SavedSuccessModal: React.FC<SavedSuccessModalProps> = ({ onOpenSavedRecords }) => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.complaint.showSavedSuccessModal);
  const lastRecord = useAppSelector((state) => state.complaint.lastSavedRecord);

  if (!isOpen || !lastRecord) return null;

  const handleClose = () => {
    dispatch(closeSavedSuccessModal());
  };

  const handleViewRecords = () => {
    dispatch(closeSavedSuccessModal());
    onOpenSavedRecords();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Banner */}
        <div className="p-6 bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-center relative">
          <button
            onClick={handleClose}
            className="absolute right-3 top-3 p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>

          <h3 className="text-lg font-bold tracking-tight text-white">Complaint Record Saved!</h3>
          <p className="text-xs text-emerald-100 mt-1">
            The record has been stored and assigned for quality review.
          </p>
        </div>

        {/* Record Details Summary */}
        <div className="p-5 space-y-4 bg-white">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-semibold text-slate-500">Record ID</span>
              <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-slate-200 text-blue-700">
                {lastRecord.id}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Product</span>
                <span className="font-semibold text-slate-800 truncate block">
                  {lastRecord.data.productName || 'Unspecified'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Complainant</span>
                <span className="font-semibold text-slate-800 truncate block">
                  {lastRecord.data.complainantName || 'Unspecified'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Batch Number</span>
                <span className="font-mono font-medium text-slate-700 truncate block">
                  {lastRecord.data.batchNumber || 'Unspecified'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Status</span>
                <span className="font-semibold text-emerald-600 block">
                  {lastRecord.data.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleViewRecords}
              type="button"
              className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-slate-500" />
              <span>All Saved Records</span>
            </button>

            <button
              onClick={handleClose}
              type="button"
              className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <span>Continue Editing</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
