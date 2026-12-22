// "I have [15 minutes] and I want to [learn something]": one answer per pair, on the About page.
// Colours are Arcade worlds (Sanzo Wada pairs, contrast checked in tests/games.test.ts).
export const TIMES = ['5 minutes', '15 minutes', 'an hour'] as const;
export type Pick = [name: string, href: string, say: string];
export const WANTS: { word: string; world: string; picks: [Pick, Pick, Pick] }[] = [
  { word: 'learn something', world: 'ballpark', picks: [
    ['Ask a question', '/ask/', 'Two sentences back, with the source.'],
    ['Work a camera', '/basics/photography-basics/', 'Turn its three dials and watch the photo change.'],
    ['Build a web page', '/basics/build-your-first-web-page/', 'You will have a real one at the end.'],
  ] },
  { word: 'calm down', world: 'even-split', picks: [
    ['Breathe slowly', '/calm/#calm-now', 'One long sigh at a time. Stop when you like.'],
    ['Sit by the lake', '/calm/#calm', 'Drag the sun, feed the ducks.'],
    ['Take the night train', '/calm/#train', 'Rain on the window, and you drive.'],
  ] },
  { word: 'play', world: 'balance', picks: [
    ['Balance', '/games/balance/', 'How many cats weigh as much as a lion?'],
    ['Night sky', '/games/night-sky/', 'Join the stars, then find them outside.'],
    ['The whole Arcade', '/games/', 'Every square is a game. Touch one.'],
  ] },
  { word: 'get unstuck', world: 'sooner', picks: [
    ['Find the tiny first step', '/reset/#starter', 'Type the task. Do two minutes of it.'],
    ['Read one paragraph', '/reset/#reader', 'The next one waits until you are ready.'],
    ['Sit in the Study', '/calm/#study', 'A desk, a to-do note and a timer.'],
  ] },
  { word: 'catch up', world: 'quartets', picks: [
    ['Today’s news', '/news/', 'Read one story. The key points come first.'],
    ['Matchday', '/scores/', 'Pick a match and see how it stands.'],
    ['Read three stories', '/news/', 'An hour of news is a lot. Three stories will do, then stop.'],
  ] },
  { word: 'have company', world: 'lighthouse', picks: [
    ['Say hello', '/hangout/', 'Every light in the bar is a visitor.'],
    ['Play with the band', '/hangout/', 'Take the piano, bass, sax or brushes.'],
    ['Book a booth for two', '/hangout/', 'Send a friend the link and talk alone.'],
  ] },
];
