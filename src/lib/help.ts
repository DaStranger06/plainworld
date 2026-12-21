// Help lines for the HelpPanel: which country to show, and where to send the reader.
// The reader's country is only ever guessed on the device (browser language, then time zone) and
// saved in localStorage. No server or IP lookup is used.
import HELP from '../data/help.json' with { type: 'json' };
import { zoneInfo } from './season.ts';

export type Service = { name: string; call?: string; text?: string; hours?: string; url: string; source: string; checked: string };

export const HELP_KEY = 'pw-help-country';
const FAH = new Set(HELP.fahCountries.split(' '));
const SERVICES = HELP.countries as Record<string, Service[]>;

/** Find A Helpline's page for a country, or its front page if it has no page for that code. */
export function fahUrl(cc: string): string {
  const c = cc.toLowerCase();
  return FAH.has(c) ? `${HELP.worldwide.url}/countries/${c}` : HELP.worldwide.url;
}

export function servicesFor(cc: string): Service[] {
  return SERVICES[cc.toLowerCase()] ?? [];
}

/** A likely country from the browser's languages ("en-GB" gives "gb"), then its time zone. */
export function guessCountry(languages: readonly string[], timeZone: string): string {
  for (const l of languages) {
    const m = /^[a-z]{2,3}-([a-z]{2})\b/i.exec(l);
    if (m && m[1].toLowerCase() !== 'us') return m[1].toLowerCase();
  }
  // "en-US" is the default of many browsers everywhere, so the time zone beats it.
  const z = zoneInfo(timeZone);
  if (z && z[2] !== 'AQ') return z[2].toLowerCase();
  return languages.some((l) => /-us\b/i.test(l)) ? 'us' : '';
}

/** Digits and a leading + only, for tel: and sms: links. */
export const dial = (n: string) => n.replace(/[^\d+]/g, '');

/** Every country code worth offering in the picker: Find A Helpline's list plus our own. */
export function pickerCodes(): string[] {
  return [...new Set([...FAH, ...Object.keys(SERVICES)])].filter((c) => /^[a-z]{2}$/.test(c));
}

/** Entries whose last check is more than `days` old. */
export function staleEntries(now: Date, days = 90): string[] {
  const out: string[] = [];
  const old = (d: string) => (now.getTime() - new Date(`${d}T00:00:00Z`).getTime()) / 864e5 > days;
  if (old(HELP.worldwide.checked)) out.push('worldwide');
  for (const [cc, list] of Object.entries(SERVICES)) for (const s of list) if (old(s.checked)) out.push(`${cc}: ${s.name}`);
  return out;
}

export { HELP };
