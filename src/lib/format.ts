export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getPersonInitials(name: string): string {
  const cleaned = name
    .replace(/^dr\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (cleaned.length === 0) return '??';
  if (cleaned.length === 1) return (cleaned[0]?.slice(0, 2) ?? '??').toUpperCase();
  return `${cleaned[0]?.[0] ?? ''}${cleaned[1]?.[0] ?? ''}`.toUpperCase();
}
