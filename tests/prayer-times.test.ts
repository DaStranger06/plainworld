import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prayerTimes, qibla, METHODS, methodFor } from '../src/lib/prayer-times.ts';

const hm = (d: Date | null, tz: string) => d && new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d);
const near = (got: string | null, want: string, tol = 3) => {
  assert.ok(got, `missing time, wanted ${want}`);
  const m = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3);
  assert.ok(Math.abs(m(got!) - m(want)) <= tol, `${got} vs ${want}`);
};

test('London, 14 Dec 2026, Muslim World League', () => {
  const t = prayerTimes(2026, 12, 14, 51.5, -0.13, METHODS.mwl);
  // Reference: worked by hand from the hour-angle formula (cos H = (sin a - sin φ sin δ) / (cos φ cos δ)).
  near(hm(t.Fajr, 'Europe/London'), '05:55'); near(hm(t.Sunrise, 'Europe/London'), '08:00');
  near(hm(t.Dhuhr, 'Europe/London'), '11:55'); near(hm(t.Asr, 'Europe/London'), '13:36');
  near(hm(t.Maghrib, 'Europe/London'), '15:51'); near(hm(t.Isha, 'Europe/London'), '17:48');
});

test('Dhaka, 14 Dec 2026, Karachi with Hanafi Asr', () => {
  const t = prayerTimes(2026, 12, 14, 23.7, 90.4, methodFor('BD'));
  near(hm(t.Fajr, 'Asia/Dhaka'), '05:13', 4); near(hm(t.Dhuhr, 'Asia/Dhaka'), '11:56', 3);
  near(hm(t.Asr, 'Asia/Dhaka'), '15:36', 5); near(hm(t.Maghrib, 'Asia/Dhaka'), '17:14', 4);
});

test('Oslo midsummer still gets a Fajr and an Isha', () => {
  const t = prayerTimes(2026, 6, 21, 59.9, 10.75, METHODS.mwl);
  assert.ok(t.Fajr && t.Isha && t.Fajr < t.Sunrise! && t.Isha > t.Maghrib!);
});

test('Qibla bearings', () => {
  assert.ok(Math.abs(qibla(51.5, -0.13) - 119) < 1.5);
  assert.ok(Math.abs(qibla(23.7, 90.4) - 278) < 1.5);
  assert.ok(Math.abs(qibla(40.7, -74) - 58.5) < 1.5);
});
