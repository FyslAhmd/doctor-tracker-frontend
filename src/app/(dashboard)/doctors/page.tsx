import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DoctorsPageClient } from '@/components/doctors/DoctorsPageClient';
import { TableSkeleton } from '@/components/shared/TableSkeleton';

export const metadata: Metadata = {
  title: 'Doctors',
};

export default function DoctorsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={6} columns={6} />}>
      <DoctorsPageClient />
    </Suspense>
  );
}
