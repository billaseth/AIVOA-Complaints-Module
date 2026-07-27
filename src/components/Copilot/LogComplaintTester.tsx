import React, { useState } from 'react';
import { Terminal, Play, CheckCircle2, AlertTriangle, ArrowRight, Copy, Check, Sparkles } from 'lucide-react';
import { useAppDispatch } from '../../hooks/useAppStore';
import { setComplaintData } from '../../store/complaintSlice';

export const LogComplaintTester: React.FC = () => {
  const dispatch = useAppDispatch();

  const [inputText, setInputText] = useState('I received damaged medicine.');
  const [isLoading, setIsLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRunTool = async (customText?: string) => {
    const textToSubmit = customText !== undefined ? customText : inputText;
    if (!textToSubmit.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setJsonResponse(null);

    try {
      const res = await fetch('/api/log-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSubmit }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Tool execution failed');
      }

      setJsonResponse(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error executing Tool 1');
    } finally {
      setIsLoading(false);
    }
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

    alert('Successfully mapped Tool 1 extracted complaint payload into Redux Store!');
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
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              Tool 1: Log Complaint Tool
            </h3>
            <p className="text-[11px] text-slate-500">
              Natural Language Entity Extractor (Strict Truthfulness • No Hallucinated Values)
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded font-semibold">
          POST /api/log-complaint
        </span>
      </div>

      {/* Input Field & Preset Buttons */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Natural Language Input:
          </label>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Try Example:</span>
            <button
              onClick={() => {
                setInputText('I received damaged medicine.');
                handleRunTool('I received damaged medicine.');
              }}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded transition-colors"
            >
              "damaged medicine"
            </button>
            <button
              onClick={() => {
                const sample = 'Doctor Smith reported broken seals on Batch B-9021 for Amoxicillin 500mg.';
                setInputText(sample);
                handleRunTool(sample);
              }}
              className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded transition-colors"
            >
              "Dr Smith - Batch B-9021"
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={2}
            placeholder="Type complaint text (e.g., 'I received damaged medicine.')"
            className="flex-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
          />
          <button
            onClick={() => handleRunTool()}
            disabled={isLoading || !inputText.trim()}
            className={`px-4 rounded-lg font-semibold text-xs text-white flex items-center justify-center gap-1.5 shadow-sm transition-all ${
              isLoading || !inputText.trim()
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
            }`}
          >
            {isLoading ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Tool 1</span>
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
              Tool 1 JSON Response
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

          <pre className="text-indigo-300 text-[11px] leading-relaxed max-h-[260px] overflow-y-auto p-1 scrollbar-none">
            {JSON.stringify(jsonResponse, null, 2)}
          </pre>
        </div>
      )}

    </div>
  );
};
