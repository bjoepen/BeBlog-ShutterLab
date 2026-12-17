// The original Pico firmware reports a whole number of microseconds.
export function parseMeasurement(line: string): number | null {
  const match = /^Impuls:\s*(\d+)\s+us\s*\|/.exec(line.trim());
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
