import { isLine, type Line } from '../shared/contracts.js';

export const LAST_LINE_KEY = 'spbus:last-line';

export function restoreLine(): Line | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(LAST_LINE_KEY) ?? 'null');
    if (!isLine(value) || !('schemaVersion' in value) || value.schemaVersion !== 1) return null;
    const { id, code, direction, destination, circular } = value;
    return { id, code, direction, destination, circular };
  } catch {
    return null;
  }
}
export function saveLine(line: Line) {
  try {
    const { id, code, direction, destination, circular } = line;
    localStorage.setItem(
      LAST_LINE_KEY,
      JSON.stringify({ schemaVersion: 1, id, code, direction, destination, circular }),
    );
  } catch {
    /* Storage is optional. */
  }
}
export function clearLine() {
  try {
    localStorage.removeItem(LAST_LINE_KEY);
  } catch {
    /* Storage is optional. */
  }
}
