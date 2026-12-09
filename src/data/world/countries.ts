/**
 * Countries for the Museum map: ISO 3166-1 alpha-2 code and one representative point
 * (roughly the main population centre, so dots sit on land). Names come from Intl.DisplayNames.
 */
export interface CountryPoint {
  code: string;
  lat: number;
  lng: number;
}

export const COUNTRIES: CountryPoint[] = [
  ["AR", -34.6, -60], ["AT", 47.6, 14.5], ["AU", -33.9, 147], ["BE", 50.7, 4.5], ["BR", -22, -46],
  ["CA", 45.5, -76], ["CH", 46.8, 8.2], ["CL", -33.4, -70.6], ["CN", 34, 110], ["CO", 4.6, -74],
  ["CU", 22, -79.5], ["CZ", 49.8, 15.5], ["DE", 51.2, 10.4], ["DK", 56, 9.5], ["EG", 27, 30.5],
  ["ES", 40.3, -3.7], ["FI", 62, 25.5], ["FR", 46.6, 2.4], ["GB", 52.5, -1.5], ["GR", 39, 22],
  ["HR", 45.5, 16], ["HU", 47.2, 19.4], ["IE", 53.2, -8], ["IL", 31.5, 34.9], ["IN", 22, 78],
  ["IS", 64.9, -19], ["IT", 42.8, 12.5], ["JP", 36.2, 138.3], ["KR", 36.5, 127.8], ["MA", 32, -6.5],
  ["MX", 21, -101], ["NL", 52.2, 5.3], ["NO", 61, 9], ["NZ", -41, 174], ["PE", -10, -76],
  ["PL", 52, 19.4], ["PT", 39.6, -8.2], ["RO", 45.9, 25], ["RU", 56, 40], ["SE", 60.5, 15],
  ["SG", 1.35, 103.8], ["TH", 15.5, 101], ["TR", 39, 33], ["UA", 49, 31.5], ["US", 39.5, -98],
  ["UY", -32.8, -56], ["ZA", -29, 24], ["AE", 24, 54], ["QA", 25.3, 51.2], ["VN", 16, 107.5],
].map(([code, lat, lng]) => ({ code: code as string, lat: lat as number, lng: lng as number }));

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
export const countryPoint = (code: string) => byCode.get(code.toUpperCase());

/** Map frame matching LAND_PATH (equirectangular 1000x400, lat 84..-58). */
export const MAP_W = 1000;
export const MAP_H = 400;
export function project(lat: number, lng: number): { x: number; y: number } {
  return { x: ((lng + 180) / 360) * MAP_W, y: ((84 - lat) / 142) * MAP_H };
}

export function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}
