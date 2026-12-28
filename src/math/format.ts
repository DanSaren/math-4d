/** Helpers for writing exact numbers, both as formulas ("3/4") and as TeX. */

export function gcd(a: number, b: number): number {
  let [x, y] = [Math.abs(a), Math.abs(b)];
  while (y) [x, y] = [y, x % y];
  return x || 1;
}
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

/** A reduced fraction as a formula, in parentheses when it needs them: q(6, -8) = "(-3/4)". */
export function q(top: number, bottom = 1): string {
  const d = gcd(top, bottom) * Math.sign(bottom);
  const [n, m] = [top / d, bottom / d];
  if (m === 1) return n < 0 ? `(${n})` : `${n}`;
  return `(${n}/${m})`;
}

/** A reduced fraction as TeX. */
export function fracTex(top: number, bottom = 1): string {
  const d = gcd(top, bottom) * Math.sign(bottom);
  const [n, m] = [top / d, bottom / d];
  return m === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${m}}`;
}

/** A decimal with a sensible number of digits, without trailing zeros. */
export function dec(value: number, digits = 5): string {
  if (value === 0 || Math.abs(value) < 1e-14) return '0';
  const size = Math.abs(value);
  if (size < 1e-3 || size >= 1e6) {
    const [m, e] = value.toExponential(Math.max(1, digits - 2)).split('e') as [string, string];
    return `${Number(m)}\\cdot 10^{${Number(e)}}`;
  }
  return String(Number(value.toPrecision(digits)));
}

/** "+ 3" or "- 3": for writing a constant after another term. */
export const signed = (n: number): string => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** "x - 3", "x + 3" or "x". */
export const shift = (name: string, by: number): string => (by === 0 ? name : `${name} ${signed(-by)}`);

const RAISED: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};
/** A number as plain text with a real minus sign, for figures and tables: "−0.0438" or "2.71·10⁻⁵". */
export function plain(value: number, digits = 3): string {
  if (value === 0) return '0';
  const size = Math.abs(value);
  if (size >= 1e-4 && size < 1e6) return String(Number(value.toPrecision(digits))).replace('-', '−');
  const [m, e] = value.toExponential(digits - 1).split('e') as [string, string];
  return `${m.replace('-', '−')}·10${[...String(Number(e))].map((c) => RAISED[c]).join('')}`;
}
/** A fixed number of decimals, with a real minus sign and never "−0.00". */
export const fixed = (value: number, digits: number): string => {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? text.replace('-', '') : text.replace('-', '−');
};
