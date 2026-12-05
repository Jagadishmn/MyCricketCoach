# Progress log

## 2026-12-05 — v0.1, Phase 1 (fitness by profile)

**Decisions (from Jagadish):** build for one young fast bowler first, but anyone using it must be able to set age, hand and bowling style. Phase 1 is fitness only; bowling, batting and fielding technique come later. Separate project from MyPhysio (Claude's call), seeded from its engine.

**Built:** profile screen (name, age band, hand, role), stored per device. `src/profile.js` turns it into a programme: a recommended role session plus four general sessions, reps/holds/sets scaled by age, landing leg first on one-leg exercises. 13 bodyweight exercises; new ones are overhead Y reach, hip hinge, split squat, single-leg landing squat, dead bug, plank hold, push-up. Blue theme, bowler icon, port 5174, own storage and cache names (so it can share a GitHub Pages origin with MyPhysio).

**Verified**
- `npm test`: 64/64 pass. Each exercise: clean reps, half range, short hold, each form fault; plus programme for all 32 profile combinations, dose by age, leg order by hand, bad stored profile.
- In the browser with `?sim=1&speed=4`: first-run profile form, save, change profile (under-10 left-arm spinner drops push-ups and shows 2 × 4 reps, hold 1 s, right leg first), split squat set 1 → rest → "Next: your right leg forward" → set 2, plank with 20 s hold through debrief and summary, 375 px phone layout with no horizontal overflow, no console errors.

**Not verified**
- Live camera with a real person. Nothing here, or in MyPhysio, has been tried on a human body. Expect threshold tuning in `src/exercises.js`, most of all for plank, push-up and the two one-leg squats.
- Doses and exercise choice have not been reviewed by a physio or coach.

**Added same day: indicative time.** Each session card shows "About N min" for the current profile, and the session header shows "about N min left", recalculated at each exercise. One formula (`seconds` / `minutes` in `src/profile.js`): 25 s set-up per exercise, 4 s per rep plus the hold, 20 s rest between sets. It is an estimate, not timed against a real session. Tests 65/65.

**Published (2026-12-05).** Repo https://github.com/Jagadishmn/MyCricketCoach (public, account `Jagadishmn`), app at https://jagadishmn.github.io/MyCricketCoach/ from the `gh-pages` branch. Redeploy with `npm run deploy`. The player's name and age were kept out of the repo because it is public. Checked: Pages build succeeded and the page, modules, service worker, pose model and library all return 200.

**Not verified on a real phone:** install to home screen, camera permission, model speed, speech.

**Added 2026-12-05: credit and School / College / Club.** Home page footer and README carry "App by Jathasya Gowda, NHVPS II, Bangalore" (Jagadish asked for his son's name and school to be shown; the app was his son's idea). The profile has a new optional School / College / Club field, stored on the device with the rest of the profile and shown beside the name. Checked in the browser: field saves, reloads into the form, is escaped on display, clears; footer visible. Tests 65/65.

**Open decision: knowing who uses it.** The app has no server, so nothing a player types is visible to anyone else. Jagadish wants to see who is using it. Options put to him: anonymous visit counts, an opt-in "register" that sends name and school/club to a sheet he owns, or a real login. Nothing built yet. Most users are minors, so anything that sends names needs a clear notice and should be opt-in.

**Next**
1. The first player runs the Fast bowler session on camera; note every miscount or wrong cue, then tune.
2. Have his coach look at the exercise list and doses.
3. Phase 2: shadow drills with held positions. Phase 3: recorded-clip technique review.
