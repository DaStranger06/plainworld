// "Due back": the guide-level face of the recall cards in src/lib/learn.ts.
// Stamping a guide learned (or "Remind me" in Quick read) enrols its cards; they come back after
// 1, 3, 7, 21 and 60 days, stretched or shrunk per card (src/lib/learn-core.ts).
import { enroll, unenroll, nextDue } from './learn';

export function lend(url: string, now = Date.now()) { enroll(url, now); }
export function unlend(url: string) { unenroll(url); }
export function loan(url: string): { due: number } | undefined { const due = nextDue(url); return due === undefined ? undefined : { due }; }
export const stampDate = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
