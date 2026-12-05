# MyCricketCoach

A cricket fitness coach that watches you through the camera, counts each good repetition, times holds, and calls out form faults by voice. The programme is built from a player profile: age band, dominant hand and role (fast, medium-pace, spin, batter). Pose tracking runs in the browser on your device; no video is uploaded.

It is a fitness coach, not a physio or a cricket coach. Every exercise is bodyweight only.

App by Jathasya Gowda, NHVPS II, Bangalore. Built on the engine from [MyPhysio](https://github.com/Jagadishmn/MyPhysio).

## Run

```bash
npm run setup   # once: installs the pose library into vendor/ and downloads the 9 MB model
npm start       # then open http://localhost:5174 in Chrome or Safari and allow the camera
npm test
```

`http://localhost:5174/?sim=1` runs the whole app against a scripted stick figure instead of the camera (add `&speed=3` to fast-forward, `&fault=sag` etc. to make it misbehave).

## What the profile changes

| Setting | Effect |
| --- | --- |
| Age band | Reps, hold seconds and sets (`AGE_BANDS` in `src/profile.js`). Under 10: about 60% of the reps, half the hold, one set, no push-ups. 14 to 17 is the base dose. 18+: 20% more reps and one more set. |
| Role | The recommended session (`ROLES`). Pace bowlers: trunk, landing leg, shoulder care; fast bowlers get an extra trunk exercise. Spinners: shoulder range, balance, trunk. Batters: legs, trunk, upper body. |
| Hand | Which leg goes first on one-leg exercises: the landing (front) leg, opposite the dominant hand. Both legs always get the same work. |

One profile is stored per device (localStorage). The four general sessions (warm-up, core and back, legs and landing, shoulders) are offered to everyone.

## How it works

| File | Role |
| --- | --- |
| `src/exercises.js` | The 13 exercises. Each reduces a pose to one angle, with rest/peak thresholds, base dose and form checks. |
| `src/profile.js` | Player profile: dose by age, sessions by role, leg order by hand. Pure logic. |
| `src/tracker.js` | Rep state machine: counts full-range reps, enforces holds, raises form faults. Pure logic. |
| `src/sim.js` | Stick-figure player used by the tests, the demo figure and `?sim=1`. |
| `src/feedback.js` | End-of-exercise debrief. |
| `src/sources.js`, `src/geometry.js` | Camera + MediaPipe Pose Landmarker, joint-angle maths. |
| `src/app.js` | Profile screen, session flow, overlay, voice, summary, history. |

`npm run build` writes `dist/` for any static HTTPS host; `npm run deploy` pushes it to `gh-pages` once a GitHub remote exists.

## Roadmap

1. **Phase 1 (this build):** fitness and strengthening by profile.
2. **Phase 2:** slow shadow drills with held positions (batting stance and backlift, bowling load-up and front-foot landing position).
3. **Phase 3:** technique review from a recorded clip of a real delivery or shot. Fast one-off movements need frame-by-frame analysis, not live rep counting.

## Known limits

- Thresholds and doses are sensible starting values, not calibrated by a physio or strength coach, and have not been tuned against a real person on camera.
- A single camera sees 2D. Knee collapse inwards on landing, back arching and shoulder rotation are not measured.
- The app prompts which leg to use on one-leg exercises but cannot tell whether the right leg was used.
- Spin bowlers' wrist and finger work is too small for the pose model to see, so it is not covered.
