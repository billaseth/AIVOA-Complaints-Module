import React from 'react';
import { X, CheckCircle, Trash2, ExternalLink, Download, FileText, Clock, AlertTriangle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { loadSavedRecord, deleteSavedRecord, closeSavedSuccessModal } from '../../store/complaintSlice';
import { SavedComplaintRecord } from '../../types/complaint';

interface SavedRecordsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SavedRecordsModal: React.FC<SavedRecordsModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const savedRecords = useAppSelector((state) => state.complaint.savedRecords) || [];

  if (!isOpen) return null;

  const handleLoad = (record: SavedComplaintRecord) => {
    dispatch(loadSavedRecord(record));
    onClose();
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(deleteSavedRecord(id));
  };

  const handleExportJson = (record: SavedComplaintRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const jsonStr = JSON.stringify(record, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.id}-complaint-record.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Saved Complaint Records</h2>
              <p className="text-xs text-slate-400">Total Records Saved: {savedRecords.length}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-3">
          {savedRecords.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">No Saved Records Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Fill out the complaint form or extract data using the AI Copilot, then click "Save Complaint Record" to persist it here.
                </p>
              </div>
            </div>
          ) : (
            savedRecords.map((record) => (
              <div
                key={record.id}
                onClick={() => handleLoad(record)}
                className="group border border-slate-200 hover:border-blue-400 rounded-xl p-4 bg-white hover:bg-blue-50/30 transition-all cursor-pointer shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                      {record.id}
                    </span>
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                      {record.data.status}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {record.savedAt}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 text-[11px] block">Product:</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {record.data.productName || 'Not specified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[11px] block">Complainant:</span>
                      <span className="font-semibold text-slate-800 truncate block">
                        {record.data.complainantName || 'Not specified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[11px] block">Batch / Lot #:</span>
                      <span className="font-mono font-medium text-slate-700 truncate block">
                        {record.data.batchNumber || 'Not specified'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                  <button
                    onClick={(e) => handleExportJson(record, e)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors text-xs font-medium flex items-center gap-1 cursor-pointer"
                    title="Export JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">JSON</span>
                  </button>

                  <button
                    onClick={(e) => handleDelete(record.id, e)}
                    className="p-2 rounded-lg border border-red-200 bg-red-50/50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                    title="Delete Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleLoad(record)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
