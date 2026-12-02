import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PatientsPageClient } from '@/components/patients/PatientsPageClient';
import { TableSkeleton } from '@/components/shared/TableSkeleton';

export const metadata: Metadata = {
  title: 'Patients',
};

export default function PatientsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} columns={6} />}>
      <PatientsPageClient />
    </Suspense>
  );
}
