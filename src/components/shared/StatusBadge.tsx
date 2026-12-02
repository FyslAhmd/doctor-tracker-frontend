import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PatientCondition, PatientGender } from '@/types/api';

const CONDITION_STYLES: Record<PatientCondition, { label: string; className: string }> = {
  diabetes: {
    label: 'Diabetes',
    className: 'bg-amber-500/15 text-amber-700 border-amber-500/25 dark:text-amber-300',
  },
  hypertension: {
    label: 'Hypertension',
    className: 'bg-rose-500/15 text-rose-700 border-rose-500/25 dark:text-rose-300',
  },
  cardiac: {
    label: 'Cardiac',
    className: 'bg-red-500/15 text-red-700 border-red-500/25 dark:text-red-300',
  },
  asthma: {
    label: 'Asthma',
    className: 'bg-sky-500/15 text-sky-700 border-sky-500/25 dark:text-sky-300',
  },
  fracture: {
    label: 'Fracture',
    className: 'bg-orange-500/15 text-orange-700 border-orange-500/25 dark:text-orange-300',
  },
  infection: {
    label: 'Infection',
    className: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:text-emerald-300',
  },
  cancer: {
    label: 'Cancer',
    className: 'bg-purple-500/15 text-purple-700 border-purple-500/25 dark:text-purple-300',
  },
  other: {
    label: 'Other',
    className: 'bg-slate-500/15 text-slate-700 border-slate-500/25 dark:text-slate-300',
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
    <Badge variant="outline" className={cn('font-medium', config.className, className)}>
      {config.label}
    </Badge>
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
