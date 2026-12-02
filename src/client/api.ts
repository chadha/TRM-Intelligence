import type { UserRole } from '../shared/types.ts';

export interface ApiAuthSession {
  role: UserRole;
  actor: string;
}

export const ROLE_ACTORS: Record<UserRole, string> = {
  'General Manager': 'Katrin Lindner',
  'Group Revenue Manager': 'Stefan Weber',
  'Finance Director': 'Dr. Claudia Richter',
  'Property Viewer': 'Hotel Operations Analyst',
};

export async function apiFetch<T>(
  url: string,
  session: ApiAuthSession,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-trm-tenant': 'tenant_aurelia_group',
      'x-trm-role': session.role,
      'x-trm-actor': session.actor,
      ...(options?.headers || {}),
    },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function formatEur(amount: number, compact = false): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (compact) {
    if (abs >= 1_000_000) {
      return `${sign}€${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 10_000) {
      return `${sign}€${(abs / 1_000).toFixed(1)}k`;
    }
  }
  return `${sign}€${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatEurExact(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}€${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatSignedPct(val: number, suffix = '%'): string {
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}${suffix}`;
}

export function formatPeriodLabel(period: string): string {
  const [y, m] = period.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1] ?? m} ${y}`;
}
