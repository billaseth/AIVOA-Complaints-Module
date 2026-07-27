import React from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { useAppDispatch } from '../hooks/useAppStore';
import { resetComplaintForm } from '../store/complaintSlice';
import { clearChatHistory } from '../store/copilotSlice';

export const Header: React.FC = () => {
  const dispatch = useAppDispatch();

  const handleReset = () => {
    dispatch(resetComplaintForm());
    dispatch(clearChatHistory());
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        
        {/* Brand & System Title */}
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white">
              AIVOA Complaints Module
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Customer Complaint Management & AI Intake
            </p>
          </div>
        </div>

        {/* Action Button: Reset */}
        <button
          onClick={handleReset}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reset</span>
        </button>

      </div>
    </header>
  );
};


