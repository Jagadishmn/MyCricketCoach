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
- Not committed, not pushed, not deployed. `git init` only.

**Next**
1. The first player runs the Fast bowler session on camera; note every miscount or wrong cue, then tune.
2. Have his coach look at the exercise list and doses.
3. Commit, create the GitHub repo, `npm run deploy` for the phone.
4. Phase 2: shadow drills with held positions. Phase 3: recorded-clip technique review.
