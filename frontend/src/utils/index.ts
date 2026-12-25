/**
 * Shared frontend utility helpers.
 */

export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
