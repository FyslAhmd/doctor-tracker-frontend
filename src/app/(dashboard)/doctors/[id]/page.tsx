interface DoctorDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function DoctorDetailPage({ params }: DoctorDetailPageProps) {
  const { id } = await params;

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Doctor Details</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Doctor profile and patient list for ID <code>{id}</code> will be implemented in Phase 8.
      </p>
    </main>
  );
}
