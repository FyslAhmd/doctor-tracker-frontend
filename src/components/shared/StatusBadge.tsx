import { cn } from '@/lib/utils';
import type { PatientCondition, PatientGender } from '@/types/api';

const CONDITION_STYLES: Record<PatientCondition, { label: string; className: string }> = {
  diabetes: {
    label: 'Diabetes',
    className: 'bg-[#fff9ed] text-[#b78b16] dark:bg-amber-500/15 dark:text-amber-300',
  },
  hypertension: {
    label: 'Hypertension',
    className: 'bg-[#fce9e3] text-[#a35344] dark:bg-rose-500/15 dark:text-rose-300',
  },
  cardiac: {
    label: 'Cardiac',
    className: 'bg-[#fef2f2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-300',
  },
  asthma: {
    label: 'Asthma',
    className: 'bg-[#e9f3f2] text-[#2f7d7e] dark:bg-teal-500/15 dark:text-teal-300',
  },
  fracture: {
    label: 'Fracture',
    className: 'bg-[#fff7ed] text-[#c26321] dark:bg-orange-500/15 dark:text-orange-300',
  },
  infection: {
    label: 'Infection',
    className: 'bg-[#edf7ef] text-[#358a44] dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  cancer: {
    label: 'Cancer',
    className: 'bg-[#f5f3ff] text-[#6d4cb5] dark:bg-purple-500/15 dark:text-purple-300',
  },
  other: {
    label: 'Other',
    className: 'bg-[#f4f8f6] text-[#607d8b] dark:bg-slate-500/15 dark:text-slate-300',
  },
};

export function ConditionBadge({
  condition,
  className,
}: {
  condition: PatientCondition;
  className?: string;
}) {
  const config = CONDITION_STYLES[condition] ?? CONDITION_STYLES.other;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 font-manrope text-xs font-semibold leading-4',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

const GENDER_LABELS: Record<PatientGender, string> = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
};

export function GenderLabel({ gender }: { gender: PatientGender }) {
  return <span className="capitalize">{GENDER_LABELS[gender] ?? gender}</span>;
}
