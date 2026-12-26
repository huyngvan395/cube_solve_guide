/** 9.876 -> "9.87", 95.4 -> "1:35.40". Truncates to hundredths, as WCA results do. */
export function formatTime(seconds: number): string {
  const centis = Math.floor(seconds * 100 + 1e-6);
  const minutes = Math.floor(centis / 6000);
  const rest = ((centis % 6000) / 100).toFixed(2);
  return minutes > 0 ? `${minutes}:${rest.padStart(5, '0')}` : rest;
}

export function formatOptionalTime(seconds: number | null | undefined): string {
  return seconds === null || seconds === undefined ? '–' : formatTime(seconds);
}

/** Lowercases and strips Vietnamese diacritics so "ky hieu" matches "Ký hiệu". */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}
