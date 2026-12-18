export function normalizeHex(input: string): string | null {
  const t = input.trim().replace(/^#?/, '#');
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(t)) return ('#' + t.slice(1).split('').map((c) => c + c).join('')).toUpperCase();
  return null;
}

export function isLight(hex: string): boolean {
  const h = normalizeHex(hex) ?? '#000000';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}
