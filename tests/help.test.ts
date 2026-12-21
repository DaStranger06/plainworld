import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distressLevel } from '../src/lib/distress.ts';
import { guessCountry, fahUrl, servicesFor, staleEntries, dial, HELP } from '../src/lib/help.ts';

test('Questions from someone in crisis get the help card first', () => {
  for (const q of ['I want to die', 'how to kill myself', 'thinking about suicide', 'I dont want to live anymore', "I can't go on", 'self-harm scars', 'I keep hurting myself', 'Suicidal thoughts at night', 'overdose on paracetamol']) {
    assert.equal(distressLevel(q), 'crisis', q);
  }
});

test('Anxious or low questions get the help card too', () => {
  for (const q of ['I feel anxious all the time and can’t focus, what should I do?', 'panic attack help', 'Im so stressed out', "I can't cope", 'I feel empty', 'am I depressed?', 'feeling overwhelmed with work', 'What is anxiety?']) {
    assert.equal(distressLevel(q), 'distress', q);
  }
});

test('Everyday questions are not caught', () => {
  for (const q of ['Why is the sky blue?', 'How do vaccines work?', 'What is a black hole?', 'How do I tie a bowline?', 'what is a panicle in botany', 'who wrote Die Hard', 'How do I cut my hair at home', 'Expanding universe', 'What caused the Great Depression?', 'tropical depression vs storm']) {
    assert.equal(distressLevel(q), null, q);
  }
});

test('The country guess uses the language region, then the time zone, never a server', () => {
  assert.equal(guessCountry(['en-GB', 'en'], 'Europe/London'), 'gb');
  assert.equal(guessCountry(['bn-BD'], 'Asia/Dhaka'), 'bd');
  assert.equal(guessCountry(['en-US'], 'Asia/Dhaka'), 'bd'); // en-US is a browser default, so the zone wins
  assert.equal(guessCountry(['en-US'], 'America/Chicago'), 'us');
  assert.equal(guessCountry(['en'], 'Australia/Sydney'), 'au');
  assert.equal(guessCountry(['en'], 'Nowhere/Zone'), '');
});

test('Find A Helpline links go to a real country page or the front page', () => {
  assert.equal(fahUrl('GB'), 'https://findahelpline.com/countries/gb');
  assert.equal(fahUrl('bd'), 'https://findahelpline.com/countries/bd');
  assert.equal(fahUrl('zz'), 'https://findahelpline.com');
});

test('Every service has a source, a check date and a number or link', () => {
  for (const [cc, list] of Object.entries(HELP.countries)) {
    for (const s of list as any[]) {
      assert.match(s.source, /^https:\/\//, cc);
      assert.match(s.url, /^https:\/\//, cc);
      assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/, cc);
      if (s.call) assert.match(dial(s.call), /^\+?\d{3,}$/, cc);
    }
  }
  assert.equal(servicesFor('gb')[0].call, '116 123');
  assert.deepEqual(servicesFor('xx'), []);
});

test('Stale entries are flagged after 90 days', () => {
  assert.deepEqual(staleEntries(new Date('2026-12-22')), []);
  assert.ok(staleEntries(new Date('2027-04-01')).length > 0);
});
