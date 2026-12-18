export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const h =
    Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function dayISO(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const t = Date.parse(iso.slice(0, 10) + "T12:00:00Z");
  return new Date(t + days * 86400000).toISOString().slice(0, 10);
}

export function randomId(prefix: string): string {
  const hex = Math.random().toString(16).slice(2, 6);
  return `${prefix}_${hex}`;
}
