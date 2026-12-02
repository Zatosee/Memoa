// Dates manipulées en chaînes locales « AAAA-MM-JJ » pour éviter les décalages de fuseau.

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const today = () => toISO(new Date());

export function addDays(s: string, n: number): string {
  const d = fromISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

/** Lundi de la semaine qui contient la date. */
export function startOfWeek(s: string): string {
  const d = fromISO(s);
  const delta = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - delta);
  return toISO(d);
}

export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function startOfMonth(s: string): string {
  return s.slice(0, 8) + '01';
}

export function endOfMonth(s: string): string {
  const d = fromISO(s);
  return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

export const isWeekend = (s: string) => {
  const day = fromISO(s).getDay();
  return day === 0 || day === 6;
};

export const dayName = (s: string) => JOURS[fromISO(s).getDay()];
export const dayShort = (s: string) => dayName(s).slice(0, 3);

export function formatLong(s: string): string {
  const d = fromISO(s);
  return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShort(s: string): string {
  const d = fromISO(s);
  return `${d.getDate()} ${MOIS_COURT[d.getMonth()]}`;
}

export function formatFR(s: string): string {
  const d = fromISO(s);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function formatRange(debut: string, fin: string): string {
  if (debut === fin) return formatLong(debut);
  const a = fromISO(debut);
  const b = fromISO(fin);
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) {
    return `du ${a.getDate()} au ${b.getDate()} ${MOIS[b.getMonth()]} ${b.getFullYear()}`;
  }
  return `du ${a.getDate()} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]} ${b.getFullYear()}`;
}

export const monthLabel = (s: string) => {
  const d = fromISO(s);
  return `${MOIS[d.getMonth()]} ${d.getFullYear()}`;
};

/** Minutes depuis minuit pour « HH:MM ». */
export function toMinutes(h: string): number {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + (mm || 0);
}

export function durationMin(debut: string, fin: string): number {
  return Math.max(0, toMinutes(fin) - toMinutes(debut));
}

/** 150 → « 2 h 30 », 120 → « 2 h ». */
export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} min`;
  return m ? `${h} h ${pad(m)}` : `${h} h`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} à ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
