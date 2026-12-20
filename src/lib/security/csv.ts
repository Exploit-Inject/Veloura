/**
 * Escapes a CSV cell value and neutralizes spreadsheet formula injection
 * (including leading whitespace, control characters, and DDE prefixes).
 */
export function escapeCsvCell(
  value: string | number | boolean | null | undefined
): string {
  let str = value === null || value === undefined ? "" : String(value);

  // Strip NUL bytes that could split parsers
  str = str.replace(/\0/g, "");

  // Neutralize formula prefixes even when preceded by whitespace or control chars
  const trimmed = str.replace(/^[\s\u0000-\u001F\u007F]+/, "");
  if (/^[\t\r\n\u0000-\u001F\u007F]/.test(str) || /^[=+\-@|]/.test(trimmed)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
