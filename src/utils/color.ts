import { COLOR_NAMES } from './colorNames';

export type RGBA = { r: number; g: number; b: number; a: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();

function parseNum(tok: string, max: number): number | null {
  const t = tok.trim();
  if (/^[+-]?\d*\.?\d+%$/.test(t)) return (clamp(parseFloat(t), 0, 100) / 100) * max;
  if (/^[+-]?\d*\.?\d+$/.test(t)) return clamp(parseFloat(t), 0, max);
  return null;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

/**
 * Aceita: #RGB, #RGBA, #RRGGBB, #RRGGBBAA (com ou sem #), rgb()/rgba(), hsl()/hsla()
 * (vírgulas ou espaços, % ou números), nomes CSS (red, navy...) e "transparent".
 */
export function parseColor(input: string): RGBA | null {
  let t = (input ?? '').trim().toLowerCase();
  if (!t) return null;
  if (t === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (COLOR_NAMES[t]) t = '#' + COLOR_NAMES[t];
  if (/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(t)) t = '#' + t;

  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(t);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = h.split('').map((c) => c + c).join('');
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }

  m = /^(rgba?|hsla?)\(\s*([^)]*)\)$/.exec(t);
  if (m) {
    const parts = m[2].split(/[\s,/]+/).filter(Boolean);
    if (parts.length !== 3 && parts.length !== 4) return null;
    let a = 1;
    if (parts.length === 4) {
      const pa = parseNum(parts[3], 1);
      if (pa === null) return null;
      a = pa;
    }
    if (m[1].startsWith('rgb')) {
      const rgb = parts.slice(0, 3).map((p) => parseNum(p, 255));
      if (rgb.some((v) => v === null)) return null;
      return { r: rgb[0]!, g: rgb[1]!, b: rgb[2]!, a };
    }
    const hm = /^([+-]?\d*\.?\d+)(deg|turn|rad|grad)?$/.exec(parts[0]);
    if (!hm) return null;
    let h = parseFloat(hm[1]);
    if (hm[2] === 'turn') h *= 360; else if (hm[2] === 'rad') h = (h * 180) / Math.PI; else if (hm[2] === 'grad') h *= 0.9;
    const sat = parseNum(parts[1], 1);
    const lig = parseNum(parts[2], 1);
    if (sat === null || lig === null) return null;
    const [r, g, b] = hslToRgb(h, sat, lig);
    return { r, g, b, a };
  }
  return null;
}

/** Converte para algo que o React Native entende (#RRGGBB ou rgba()). Null se inválido. */
export function normalizeHex(input: string): string | null {
  const c = parseColor(input);
  if (!c) return null;
  if (c.a >= 0.999) return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${Math.round(c.a * 1000) / 1000})`;
}

export function isLight(color: string): boolean {
  const c = parseColor(color) ?? { r: 0, g: 0, b: 0, a: 1 };
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b > 150;
}
