import React from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { updateField } from '../../store/complaintSlice';
import { ComplaintData } from '../../types/complaint';

interface FieldDisplayProps {
  label: string;
  fieldKey: keyof ComplaintData;
  type?: 'text' | 'date' | 'select' | 'textarea' | 'number';
  options?: string[];
  placeholder?: string;
  required?: boolean;
  helpText?: string;
}

export const FieldDisplay: React.FC<FieldDisplayProps> = ({
  label,
  fieldKey,
  type = 'text',
  options = [],
  placeholder = 'Type details or AI extract...',
  required = false,
  helpText,
}) => {
  const dispatch = useAppDispatch();
  const value = useAppSelector((state) => state.complaint[fieldKey]);
  const isUnlocked = useAppSelector((state) => state.complaint.isManualEditUnlocked);

  const isNullOrEmpty = value === null || value === undefined || value === '';

  const handleChange = (newValue: any) => {
    dispatch(updateField({ field: fieldKey, value: newValue === '' ? null : newValue }));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
          {label}
          {required && <span className="text-rose-500 font-bold">*</span>}
        </label>
        
        {/* Value Status Tag */}
        {isNullOrEmpty ? (
          required ? (
            <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
              Required
            </span>
          ) : (
            <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
              null
            </span>
          )
        ) : (
          <span className="text-[10px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/80">
            Filled
          </span>
        )}
      </div>

      {type === 'textarea' ? (
        <textarea
          value={isNullOrEmpty ? '' : (value as string)}
          onChange={(e) => handleChange(e.target.value)}
          disabled={!isUnlocked}
          placeholder={placeholder}
          rows={3}
          className={`w-full text-xs rounded-lg px-3 py-2 border transition-all ${
            !isUnlocked
              ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-white border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }`}
        />
      ) : type === 'select' ? (
        <select
          value={isNullOrEmpty ? '' : (value as string)}
          onChange={(e) => handleChange(e.target.value)}
          disabled={!isUnlocked}
          className={`w-full text-xs rounded-lg px-3 py-2 border transition-all ${
            !isUnlocked
              ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-white border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }`}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={isNullOrEmpty ? '' : (value as string | number)}
          onChange={(e) => handleChange(e.target.value)}
          disabled={!isUnlocked}
          placeholder={placeholder}
          className={`w-full text-xs rounded-lg px-3 py-2 border transition-all ${
            !isUnlocked
              ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-white border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          }`}
        />
      )}

      {helpText && <p className="text-[11px] text-slate-500">{helpText}</p>}
    </div>
  );
};
