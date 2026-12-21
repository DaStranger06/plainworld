# Calm and safety audit

Log of what was seen on the site, newest first. Each round lists what was actually opened or run.

## 21 December 2026 (Claude, round 1)

Opened in Playwright (Chromium) at 375 px and 1440 px, light and dark, `en-GB` / `Europe/London`: /, /ask/, /calm/, /basics/mental-health-basics/, /privacy/.

Confirmed from Siam's audit (all fixed in PR 64 or the calm PR):
- Ask sent "I feel anxious all the time and can't focus" to Wikipedia like any other question.
- /calm/ had no help links. The mental health guide named no services.
- Privacy page did not mention Night Owl, and listed only the theme as stored on the device. The site actually stores about 30 things locally (to-do list, journal, review dates, scores, prayer location and more).
- On a phone, breathing sat below 11 sounds, 10 records, 10 mixes and the fade timer. Room tabs ran off screen after "Sleep". Focus offered only 25 or 50 minutes.

New, not in Siam's list:
- During breathing the room caption, arrows and "Play this room" stayed on top of the guide circle, and the circle was about 100 px wide on a phone.
- The pressed room tab and the Soft bell tick were red on a calm page.
- The first three mixes included Thunderstorm, which is a poor first pick for an anxious visitor.
- Kaan Pete Roi (Bangladesh) is listed by Find A Helpline, but its own site now redirects to an unrelated course shop, so its number could not be confirmed.

Not yet checked this round: every other page at both widths, Lighthouse, axe.
