import React from 'react';
import { Check } from 'lucide-react';
import type { VisitTypeId } from '../types';
import {
  AgeParts,
  VISIT_TYPE_OPTIONS,
  getVisitTypeLabels,
  sanitizeNumericInput,
} from '../lib/patientInfo';

interface AgePartsInputsProps {
  value: AgeParts;
  onChange: (value: AgeParts) => void;
  variant?: 'paper' | 'boxed';
}

const AGE_FIELDS: {
  key: keyof AgeParts;
  label: string;
  placeholder: string;
}[] = [
  { key: 'day', label: 'يوم', placeholder: 'مثال: 15' },
  { key: 'month', label: 'شهر', placeholder: 'مثال: 6' },
  { key: 'year', label: 'سنة', placeholder: 'مثال: 34' },
];

/**
 * Age input split into day / month / year, suitable for newborns,
 * infants, children, and adults.
 */
export const AgePartsInputs: React.FC<AgePartsInputsProps> = ({
  value,
  onChange,
  variant = 'boxed',
}) => {
  const inputClass =
    variant === 'paper'
      ? 'w-full px-2 py-1.5 border-b-2 border-stone-400 focus:border-stone-900 focus:outline-none text-sm font-mono font-bold text-center bg-stone-50/50'
      : 'w-full px-2.5 py-2 border border-stone-300 rounded-lg text-sm font-mono font-bold text-center text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white bg-stone-50/50';

  return (
    <div className="grid grid-cols-3 gap-2" dir="rtl">
      {AGE_FIELDS.map((field) => (
        <label key={field.key} className="block min-w-0">
          <span className="block text-[11px] font-bold text-stone-600 mb-1 text-center">
            {field.label}
          </span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={value[field.key]}
            onChange={(e) =>
              onChange({
                ...value,
                [field.key]: sanitizeNumericInput(e.target.value),
              })
            }
            placeholder={field.placeholder}
            aria-label={`العمر بال${field.label}`}
            dir="ltr"
            className={inputClass}
          />
        </label>
      ))}
    </div>
  );
};

interface VisitTypeSelectorProps {
  value: VisitTypeId[];
  onChange: (value: VisitTypeId[]) => void;
  title?: string;
  hint?: string;
}

/**
 * Multi-select visit type chips: كشف / إعادة / أول مرة / إيكو / استشارة.
 */
export const VisitTypeSelector: React.FC<VisitTypeSelectorProps> = ({
  value,
  onChange,
  title = 'نوع الزيارة :',
  hint = 'يمكن اختيار أكثر من نوع معًا',
}) => {
  const toggle = (id: VisitTypeId) => {
    onChange(
      value.includes(id)
        ? value.filter((item) => item !== id)
        : [...value, id]
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-sm text-stone-900 font-serif">
          {title}
        </span>
        {hint && <span className="text-[11px] text-stone-500">{hint}</span>}
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="نوع الزيارة"
      >
        {VISIT_TYPE_OPTIONS.map((option) => {
          const selected = value.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(option.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                selected
                  ? 'bg-teal-700 border-teal-800 text-white shadow-xs'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-teal-50 hover:border-teal-400'
              }`}
            >
              <span
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  selected
                    ? 'bg-white/20 border-white/70'
                    : 'bg-stone-50 border-stone-400'
                }`}
              >
                {selected && <Check className="w-3 h-3" />}
              </span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface VisitTypeBadgesProps {
  value: unknown;
  className?: string;
  variant?: 'soft' | 'print';
}

/**
 * Compact read-only display of selected visit types.
 */
export const VisitTypeBadges: React.FC<VisitTypeBadgesProps> = ({
  value,
  className = '',
  variant = 'soft',
}) => {
  const labels = getVisitTypeLabels(value);
  if (labels.length === 0) return null;

  return (
    <span className={`inline-flex flex-wrap items-center gap-1 ${className}`}>
      {labels.map((label) => (
        <span
          key={label}
          className={
            variant === 'print'
              ? 'inline-block px-2 py-0.5 rounded border border-stone-400 text-[11px] font-bold text-stone-800'
              : 'inline-block px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold'
          }
        >
          {label}
        </span>
      ))}
    </span>
  );
};