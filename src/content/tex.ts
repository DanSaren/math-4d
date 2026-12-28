/** Tag for text with TeX: backslashes stay as they are, and \` gives a plain backtick. */
export const r = (strings: TemplateStringsArray, ...values: unknown[]): string => String.raw(strings, ...values).replaceAll('\\`', '`');
