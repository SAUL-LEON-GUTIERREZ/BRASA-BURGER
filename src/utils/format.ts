export function formatPEN(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `S/ ${safe.toFixed(2)}`;
}

export function formatDateTimePE(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatElapsedTimer(isoDate: string, nowMs: number): string {
  const createdMs = new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getElapsedMinutes(isoDate: string, nowMs: number): number {
  const createdMs = new Date(isoDate).getTime();
  return Math.max(0, Math.floor((nowMs - createdMs) / 60000));
}
