import React from 'react';
import { CheckCircle2, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppStore';

export const ExtractionPipelineProgress: React.FC = () => {
  const isExtracting = useAppSelector((state) => state.copilot.isExtracting);
  const step = useAppSelector((state) => state.copilot.extractionStep);
  const error = useAppSelector((state) => state.copilot.errorMessage);

  if (!isExtracting && step === 'idle') return null;

  const steps = [
    { id: 'ingesting', label: '1. Ingesting Document / Text' },
    { id: 'extracting_entities', label: '2. Gemini Entity Extraction' },
    { id: 'evaluating_gmp', label: '3. FDA 21 CFR 211 Risk Evaluation' },
    { id: 'completed', label: '4. Redux Store Dispatch' },
  ];

  const getStepStatus = (stepId: string) => {
    if (step === 'error') return 'error';
    if (step === 'completed') return 'completed';
    
    const order = ['ingesting', 'extracting_entities', 'evaluating_gmp', 'completed'];
    const currentIndex = order.indexOf(step);
    const stepIndex = order.indexOf(stepId);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 p-4 space-y-3 shadow-md">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h4 className="text-xs font-semibold text-slate-200">
            LangGraph / AI Agent Workflow Execution
          </h4>
        </div>
        {step === 'completed' && (
          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded font-medium">
            Workflow Finished
          </span>
        )}
      </div>

      {error ? (
        <div className="bg-rose-950/80 border border-rose-800 p-2.5 rounded-lg flex items-center gap-2 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {steps.map((s) => {
            const status = getStepStatus(s.id);
            return (
              <div
                key={s.id}
                className={`flex items-center gap-2 p-2 rounded-lg border text-xs transition-colors ${
                  status === 'completed'
                    ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                    : status === 'active'
                    ? 'bg-indigo-950/60 border-indigo-700 text-indigo-200 animate-pulse'
                    : 'bg-slate-800/40 border-slate-800 text-slate-500'
                }`}
              >
                {status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : status === 'active' ? (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                )}
                <span className="font-medium text-[11px] truncate">{s.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
