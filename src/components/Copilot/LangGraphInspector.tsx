import React, { useState } from 'react';
import { GitFork, Play, CheckCircle2, AlertTriangle, ArrowRight, Sparkles, Layers, ShieldAlert, Cpu } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { setComplaintData } from '../../store/complaintSlice';

export const LangGraphInspector: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentComplaintStore = useAppSelector((state) => state.complaint);

  const [inputText, setInputText] = useState('I received damaged medicine.');
  const [includeExistingContext, setIncludeExistingContext] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [orchestratorResult, setOrchestratorResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunOrchestrator = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setOrchestratorResult(null);

    try {
      const payload: any = {
        inputText: inputText,
      };

      if (includeExistingContext && currentComplaintStore.narrativeSummary) {
        payload.currentComplaintState = {
          complaint: {
            product_name: currentComplaintStore.productName,
            strength: currentComplaintStore.strengthDosage,
            batch_number: currentComplaintStore.batchNumber,
            manufacture_date: currentComplaintStore.manufacturingDate,
            expiry_date: currentComplaintStore.expiryDate,
            quantity: currentComplaintStore.affectedQuantity,
            complaint_description: currentComplaintStore.narrativeSummary,
            customer_name: currentComplaintStore.complainantName,
          },
          risk_assessment: {
            severity: currentComplaintStore.severity,
            priority: 'High',
            next_action: currentComplaintStore.rootCauseHypothesis || '',
            justification: currentComplaintStore.gmpDefectCategory || '',
          },
        };
      }

      const res = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Orchestrator execution failed');
      }

      setOrchestratorResult(data);

      // Automatically update Redux Store
      if (data.complaint && data.risk_assessment) {
        const c = data.complaint;
        const r = data.risk_assessment;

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
            severity: r.severity === 'Critical' ? 'Critical' : r.severity === 'Major' || r.severity === 'High' ? 'Major' : 'Minor',
            gmpDefectCategory: r.reasoning || r.justification || '',
            rootCauseHypothesis: r.recommended_action || r.next_action || '',
          })
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error running LangGraph orchestrator');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-900 text-indigo-300 rounded-md">
            <GitFork className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              Master LangGraph Orchestrator Engine
            </h3>
            <p className="text-[11px] text-slate-500">
              StateGraph: Start → Intent Detection → [Tools 1/2/3] → Risk Assessment → Redux Store
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-semibold">
          POST /api/orchestrate
        </span>
      </div>

      {/* Visual Pipeline Topology Graph Diagram */}
      <div className="bg-slate-900 rounded-lg p-3 text-white space-y-2 border border-slate-800">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span>Active LangGraph Workflow Topology:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">Start</span>
          <span className="text-slate-500">→</span>
          <span className="bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800 font-bold">
            Intent Detection
          </span>
          <span className="text-slate-500">→</span>
          <div className="flex gap-1 bg-slate-950 p-1 rounded border border-slate-800">
            <span className="bg-blue-900/60 text-blue-200 px-1.5 py-0.5 rounded text-[10px]">Tool 1 Log</span>
            <span className="bg-emerald-900/60 text-emerald-200 px-1.5 py-0.5 rounded text-[10px]">Tool 2 Edit</span>
            <span className="bg-amber-900/60 text-amber-200 px-1.5 py-0.5 rounded text-[10px]">Tool 3 Extract</span>
          </div>
          <span className="text-slate-500">→</span>
          <span className="bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800 font-bold">
            AI Risk Assessment
          </span>
          <span className="text-slate-500">→</span>
          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">Response Formatter</span>
          <span className="text-slate-500">→</span>
          <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800 font-bold">
            End (Redux Form Sync)
          </span>
        </div>
      </div>

      {/* Input Controls */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Natural Language Input:
          </label>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={includeExistingContext}
                onChange={(e) => setIncludeExistingContext(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Attach Existing Redux Form State</span>
            </label>
          </div>
        </div>

        <div className="flex gap-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={2}
            placeholder="Type input for LangGraph pipeline..."
            className="flex-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
          />
          <button
            onClick={handleRunOrchestrator}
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
                <span>Run LangGraph</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Display */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-2.5 rounded-lg text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Execution Results */}
      {orchestratorResult && (
        <div className="space-y-3">
          {/* Execution History Steps */}
          <div className="bg-slate-900 rounded-lg p-3 text-xs font-mono text-slate-300 space-y-1.5 border border-slate-800">
            <div className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">
              Workflow Execution Steps:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {orchestratorResult.workflow_history?.map((step: string, idx: number) => (
                <span
                  key={idx}
                  className="bg-slate-800 border border-slate-700 text-slate-200 px-2 py-0.5 rounded text-[10px]"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>

          {/* Combined JSON Output */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-3 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-300 border-b border-slate-800 pb-2">
              <span className="font-semibold text-indigo-400 text-[11px] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                LangGraph Pipeline Final Response
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 font-sans font-medium">
                Auto-Synchronized to Redux Store
              </span>
            </div>

            <pre className="text-emerald-300 text-[11px] leading-relaxed max-h-[280px] overflow-y-auto p-1 scrollbar-none">
              {JSON.stringify(orchestratorResult, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
