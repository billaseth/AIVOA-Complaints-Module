import React, { useState } from 'react';
import { Edit3, Play, CheckCircle2, AlertTriangle, ArrowRight, Copy, Check, Sparkles, RefreshCw } from 'lucide-react';
import { useAppDispatch } from '../../hooks/useAppStore';
import { setComplaintData } from '../../store/complaintSlice';

const INITIAL_COMPLAINT_SAMPLE = {
  complaint: {
    product_name: null,
    strength: null,
    batch_number: null,
    manufacture_date: null,
    expiry_date: null,
    quantity: null,
    complaint_description: 'I received damaged medicine.',
    customer_name: null,
  },
  risk_assessment: {
    severity: 'Medium',
    priority: 'Standard',
    next_action: 'Request product name, batch number, and image from reporter',
    justification: 'Physical damage reported without specific product identification.',
  },
};

export const EditComplaintTester: React.FC = () => {
  const dispatch = useAppDispatch();

  const [currentJsonStr, setCurrentJsonStr] = useState<string>(
    JSON.stringify(INITIAL_COMPLAINT_SAMPLE, null, 2)
  );
  const [userUpdate, setUserUpdate] = useState<string>('Sorry, batch number is ABC123.');
  const [isLoading, setIsLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRunTool2 = async (customUpdate?: string) => {
    const updateText = customUpdate !== undefined ? customUpdate : userUpdate;
    if (!updateText.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setJsonResponse(null);

    try {
      let parsedCurrent;
      try {
        parsedCurrent = JSON.parse(currentJsonStr);
      } catch (e) {
        throw new Error('Invalid Current Complaint JSON format in the input box.');
      }

      const res = await fetch('/api/edit-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentComplaint: parsedCurrent,
          userUpdate: updateText,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Tool 2 execution failed');
      }

      setJsonResponse(data);
      // Automatically update the current state text box to enable chained testing
      setCurrentJsonStr(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setErrorMsg(err.message || 'Error executing Tool 2');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSample = () => {
    setCurrentJsonStr(JSON.stringify(INITIAL_COMPLAINT_SAMPLE, null, 2));
    setUserUpdate('Sorry, batch number is ABC123.');
    setJsonResponse(null);
    setErrorMsg(null);
  };

  const handleSyncToRedux = () => {
    if (!jsonResponse || !jsonResponse.complaint) return;

    const c = jsonResponse.complaint;
    const r = jsonResponse.risk_assessment;

    dispatch(
      setComplaintData({
        productName: c.product_name,
        strengthDosage: c.strength,
        batchNumber: c.batch_number,
        manufacturingDate: c.manufacture_date,
        expiryDate: c.expiry_date,
        affectedQuantity: c.quantity,
        narrativeSummary: c.complaint_description,
        complainantName: c.customer_name,
        severity: r.severity === 'Critical' ? 'Critical' : r.severity === 'High' ? 'Major' : 'Minor',
        gmpDefectCategory: r.justification,
        rootCauseHypothesis: r.next_action,
      })
    );

    alert('Successfully synchronized updated complaint state into Redux Store!');
  };

  const handleCopy = () => {
    if (!jsonResponse) return;
    navigator.clipboard.writeText(JSON.stringify(jsonResponse, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      {/* Tool Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-slate-900 text-indigo-400 rounded-md">
            <Edit3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              Tool 2: Edit Complaint Tool
            </h3>
            <p className="text-[11px] text-slate-500">
              State-Preserving Field Updater (Modifies mentioned fields • Preserves existing data)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetSample}
            className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Sample</span>
          </button>
          <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-semibold">
            POST /api/edit-complaint
          </span>
        </div>
      </div>

      {/* Inputs: Current Complaint JSON + User Update Text */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Left: Current State JSON */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
            <span>Current Complaint State (JSON):</span>
            <span className="text-[10px] text-slate-400">Editable Context</span>
          </label>
          <textarea
            value={currentJsonStr}
            onChange={(e) => setCurrentJsonStr(e.target.value)}
            rows={6}
            className="w-full text-[11px] font-mono bg-slate-950 text-emerald-400 border border-slate-800 rounded-lg p-2.5 leading-relaxed focus:ring-2 focus:ring-indigo-500 resize-none scrollbar-none"
          />
        </div>

        {/* Right: User Update Input */}
        <div className="space-y-2 flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                User Update Input:
              </label>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setUserUpdate('Sorry, batch number is ABC123.');
                  }}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded"
                >
                  "batch ABC123"
                </button>
                <button
                  onClick={() => {
                    setUserUpdate('The product is Paracetamol 500mg tablets, quantity 3 boxes.');
                  }}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded"
                >
                  "product & qty"
                </button>
              </div>
            </div>

            <textarea
              value={userUpdate}
              onChange={(e) => setUserUpdate(e.target.value)}
              rows={4}
              placeholder='e.g. "Sorry, batch number is ABC123."'
              className="w-full text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
            />
          </div>

          <button
            onClick={() => handleRunTool2()}
            disabled={isLoading || !userUpdate.trim()}
            className={`w-full py-2.5 rounded-lg font-semibold text-xs text-white flex items-center justify-center gap-1.5 shadow-sm transition-all ${
              isLoading || !userUpdate.trim()
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
            }`}
          >
            {isLoading ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Tool 2 (Apply State Update)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-2.5 rounded-lg text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tool JSON Output Display */}
      {jsonResponse && (
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-3 space-y-2.5 text-xs font-mono">
          <div className="flex items-center justify-between text-slate-300 border-b border-slate-800 pb-2">
            <span className="font-semibold text-indigo-400 text-[11px] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Tool 2 Updated Complaint JSON
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1 transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleSyncToRedux}
                className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-0.5 rounded font-sans font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Apply to Redux Form</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <pre className="text-emerald-300 text-[11px] leading-relaxed max-h-[260px] overflow-y-auto p-1 scrollbar-none">
            {JSON.stringify(jsonResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
