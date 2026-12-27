export const MAX_FILES = 5;
export const ACCEPTED_FILES = '.pdf,.jpg,.jpeg,.png';
const MAX_BYTES = 5 * 1024 * 1024;

/** Returns what is wrong with the chosen files, or null if they are fine. The server checks again. */
export function checkFiles(files: File[], alreadyAdded: number): string | null {
  if (files.length + alreadyAdded > MAX_FILES) {
    return `A record can have up to ${MAX_FILES} files.`;
  }
  const wrongType = files.find((f) => !/\.(pdf|jpe?g|png)$/i.test(f.name));
  if (wrongType) {
    return `${wrongType.name} cannot be added. Choose PDF, JPG or PNG files.`;
  }
  const tooBig = files.find((f) => f.size > MAX_BYTES);
  return tooBig ? `${tooBig.name} is larger than 5 MB.` : null;
}

export function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
