/** Accent- and case-insensitive matching, so "Reina Sofia" finds "Reina Sofía". */
export function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
