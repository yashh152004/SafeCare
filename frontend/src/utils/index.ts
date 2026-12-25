/**
 * Shared frontend utility helpers.
 */

export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function isDevRolePreviewEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_DEV_ROLE_PREVIEW !== 'false';
}
