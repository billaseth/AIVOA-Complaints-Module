import React, { useState } from 'react';
import { FileJson, Copy, Check } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppStore';

export const JsonAuditView: React.FC = () => {
  const complaintState = useAppSelector((state) => state.complaint);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(complaintState, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-4 space-y-3 font-mono text-xs shadow-inner">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <FileJson className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-slate-200">Redux Store JSON Audit Payload</span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] px-2.5 py-1 rounded border border-slate-700 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-sans font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-sans font-medium">Copy JSON</span>
            </>
          )}
        </button>
      </div>

      <div className="max-h-[360px] overflow-y-auto p-3 bg-slate-900 rounded-lg border border-slate-800 text-[11px] leading-relaxed text-indigo-300">
        <pre>{JSON.stringify(complaintState, null, 2)}</pre>
      </div>
    </div>
  );
};
