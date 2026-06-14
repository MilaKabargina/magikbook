/**
 * Склонение существительных после числительных (рус.).
 *
 * @param n — целое неотрицательное число
 * @param forms — [один, два—четыре, пять—...] например ['арт', 'арта', 'артов']
 */
export function pluralRu(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(Math.trunc(n)) % 100;
  const d = abs % 10;
  if (abs > 10 && abs < 20) {
    return forms[2];
  }
  if (d > 1 && d < 5) {
    return forms[1];
  }
  if (d === 1) {
    return forms[0];
  }
  return forms[2];
}
