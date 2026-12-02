import type { Metadata } from 'next';
import { DoctorDetailClient } from '@/components/doctors/DoctorDetailClient';

export const metadata: Metadata = {
  title: 'Doctor Details',
};

interface DoctorDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function DoctorDetailPage({ params }: DoctorDetailPageProps) {
  const { id } = await params;
  return <DoctorDetailClient doctorId={id} />;
}
