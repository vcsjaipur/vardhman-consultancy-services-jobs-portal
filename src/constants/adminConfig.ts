/**
 * Single centralized admin email allowlist for JobsNia.com frontend code.
 * Keep in sync with:
 * - server.ts (ADMIN_EMAILS / env ADMIN_EMAILS or ADMIN_EMAIL)
 * - firestore.rules (adminEmails())
 * - shared_firestore.rules (adminEmails())
 * - storage.rules (adminEmails())
 */
export const ADMIN_EMAILS: readonly string[] = ['cvforvcs@gmail.com'];

export const PRIMARY_ADMIN_EMAIL = ADMIN_EMAILS[0];

export const PRIMARY_ADMIN_DISPLAY_NAME = 'Vikas Jain (Owner / Admin)';

export function isAdminEmail(email: string | null | undefined): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  return ADMIN_EMAILS.includes(normalized);
}

export function normalizeAdminDisplayName(
  name: string | null | undefined,
  email: string | null | undefined
): string {
  const trimmed = String(name || '').trim();
  if (!isAdminEmail(email)) return trimmed;
  const lower = trimmed.toLowerCase();
  if (!trimmed || lower === 'resume' || lower === 'candidate' || lower === 'jobseeker' || lower === 'job seeker') {
    return PRIMARY_ADMIN_DISPLAY_NAME;
  }
  return trimmed;
}

