import React from 'react';
import { ShieldAlert, CheckCircle, AlertTriangle, Lightbulb, ListChecks } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppStore';

export const RegulatoryAssessmentSection: React.FC = () => {
  const complaint = useAppSelector((state) => state.complaint);

  const missingFields = complaint.missingFields;
  const isReportable = complaint.adverseEventReportable;

  return (
    <div className="bg-slate-900 text-white rounded-xl border border-slate-800 shadow-md p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-md border border-indigo-500/30">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-slate-100">5. AI Regulatory & CAPA Assessment</h2>
            <p className="text-[11px] text-slate-400">FDA 21 CFR 211.198 / ICH Q10 Quality Risk Management</p>
          </div>
        </div>

        {/* Risk Score Pill */}
        {complaint.riskScore !== null && (
          <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-md text-xs">
            <span className="text-slate-400">Risk Score:</span>
            <span className={`font-bold ${
              complaint.riskScore >= 70 ? 'text-rose-400' : complaint.riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {complaint.riskScore} / 100
            </span>
          </div>
        )}
      </div>

      {/* Missing Required Fields Alert Banner */}
      {missingFields.length > 0 && (
        <div className="bg-amber-950/70 border border-amber-700/80 rounded-lg p-3 space-y-1">
          <div className="flex items-center gap-2 text-amber-300 font-medium text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>FDA GMP Compliance Notice: Missing Mandatory Fields</span>
          </div>
          <p className="text-[11px] text-amber-200/80 leading-relaxed pl-6">
            To finalize investigation filing under 21 CFR Part 211.198, the following fields are required but currently <code className="bg-amber-900/60 px-1 py-0.5 rounded text-amber-100 font-mono">null</code>:
          </p>
          <div className="flex flex-wrap gap-1.5 pl-6 pt-1">
            {missingFields.map((field) => (
              <span key={field} className="bg-amber-900/80 border border-amber-600/60 text-amber-200 text-[10px] font-medium px-2 py-0.5 rounded">
                • {field}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Grid of Regulatory Assessments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        
        {/* FDA Adverse Event Reportability */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-lg p-3 space-y-1.5">
          <span className="text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">
            FDA Adverse Event Reportability
          </span>
          <div className="flex items-center gap-2">
            {isReportable === true ? (
              <div className="flex items-center gap-1.5 text-rose-400 font-semibold text-xs bg-rose-950/60 border border-rose-800/80 px-2.5 py-1 rounded">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>MANDATORY 15-DAY FDA REPORTABLE</span>
              </div>
            ) : isReportable === false ? (
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1 rounded">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Non-Reportable Standard Complaint</span>
              </div>
            ) : (
              <span className="text-xs text-slate-500 italic bg-slate-900/60 border border-slate-800 px-2 py-1 rounded font-mono">
                [Pending AI Evaluation]
              </span>
            )}
          </div>
        </div>

        {/* GMP Defect Category */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-lg p-3 space-y-1.5">
          <span className="text-[11px] uppercase font-semibold tracking-wider text-slate-400 block">
            GMP Defect Classification
          </span>
          <p className="text-xs font-medium text-slate-200">
            {complaint.gmpDefectCategory || (
              <span className="text-slate-500 italic font-mono">[null / awaiting extraction]</span>
            )}
          </p>
        </div>

        {/* Root Cause Hypothesis */}
        <div className="md:col-span-2 bg-slate-800/80 border border-slate-700/80 rounded-lg p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>AI Root Cause Hypothesis</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {complaint.rootCauseHypothesis || (
              <span className="text-slate-500 italic font-mono">
                [No root cause hypothesis generated yet. Provide narrative to trigger Copilot analysis.]
              </span>
            )}
          </p>
        </div>

        {/* Recommended CAPA Steps */}
        <div className="md:col-span-2 bg-slate-800/80 border border-slate-700/80 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <ListChecks className="w-3.5 h-3.5 text-indigo-400" />
            <span>Recommended Corrective & Preventive Actions (CAPA)</span>
          </div>

          {complaint.recommendedCAPA && complaint.recommendedCAPA.length > 0 ? (
            <ul className="space-y-1.5 pl-1">
              {complaint.recommendedCAPA.map((capa, idx) => (
                <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-900/60 p-2 rounded border border-slate-800">
                  <span className="font-bold text-indigo-400 text-[11px] shrink-0">Step {idx + 1}:</span>
                  <span>{capa}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic font-mono">
              [No CAPA recommendations generated yet]
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
