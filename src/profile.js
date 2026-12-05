// Who is training, and what that changes: which sessions are offered, how many
// reps / sets / seconds, and which leg goes first. Pure logic, no DOM.

import { byId } from './exercises.js';

// `reps` and `hold` multiply the 14-17 dose in exercises.js. `maxSets` caps the sets.
export const AGE_BANDS = [
  { id: 'u10', label: 'Under 10', reps: 0.6, hold: 0.5, maxSets: 1 },
  { id: '10-13', label: '10 to 13', reps: 0.8, hold: 0.75, maxSets: 2 },
  { id: '14-17', label: '14 to 17', reps: 1, hold: 1, maxSets: 2 },
  { id: '18+', label: '18 or older', reps: 1.2, hold: 1, maxSets: 3 },
];

export const HANDS = [
  { id: 'right', label: 'Right' },
  { id: 'left', label: 'Left' },
];

const PACE = {
  blurb: 'Trunk control, a strong landing leg and shoulder care.',
  session: ['march', 'hip-hinge', 'single-leg-squat', 'split-squat', 'bird-dog', 'bridge', 'plank', 'y-raise'],
};
export const ROLES = [
  { id: 'fast', label: 'Fast bowler', short: 'fast', ...PACE, session: [...PACE.session.slice(0, 4), 'dead-bug', ...PACE.session.slice(4)] },
  { id: 'medium', label: 'Medium-pace bowler', short: 'medium-pace', ...PACE },
  {
    id: 'spin', label: 'Spin bowler', short: 'spin',
    blurb: 'Shoulder range, balance over the front leg and a steady trunk.',
    session: ['side-bend', 'y-raise', 'lateral-raise', 'single-leg-squat', 'dead-bug', 'plank', 'push-up'],
  },
  {
    id: 'batter', label: 'Batter', short: 'batter',
    blurb: 'Leg strength for a stable base, plus trunk and upper-body strength.',
    session: ['march', 'hip-hinge', 'squat', 'split-squat', 'dead-bug', 'plank', 'push-up'],
  },
];

const BLOCKS = [
  { id: 'warmup', name: 'Warm-up & mobility', blurb: 'Standing. Do this before any other session.', exercises: ['march', 'side-bend', 'y-raise', 'hip-hinge'] },
  { id: 'core', name: 'Core & back', blurb: 'On a mat, camera low and side-on.', exercises: ['dead-bug', 'bird-dog', 'bridge', 'plank'] },
  { id: 'legs', name: 'Legs & landing', blurb: 'Standing, side-on to the camera.', exercises: ['squat', 'split-squat', 'single-leg-squat'] },
  { id: 'shoulders', name: 'Shoulders & upper body', blurb: 'Standing, then on a mat.', exercises: ['y-raise', 'lateral-raise', 'push-up'] },
];

const find = (list, id, fallback) => list.find((x) => x.id === id) ?? list[fallback];
export const ageBand = (profile) => find(AGE_BANDS, profile?.age, 2);
export const role = (profile) => find(ROLES, profile?.role, 0);

/** Fills in anything missing or invalid, so a stored profile from any version is usable. */
export function normalise(profile) {
  return {
    name: String(profile?.name ?? '').trim().slice(0, 30),
    org: String(profile?.org ?? '').trim().slice(0, 60), // school, college or club
    age: ageBand(profile).id,
    hand: find(HANDS, profile?.hand, 0).id,
    role: role(profile).id,
  };
}

/** "Right-arm fast bowler, 14 to 17" */
export function describe(profile) {
  const r = role(profile), hand = find(HANDS, profile?.hand, 0).label;
  const what = r.id === 'batter' ? `${hand}-handed batter` : `${hand}-arm ${r.short} bowler`;
  return `${what}, ${ageBand(profile).label.toLowerCase()}`;
}

/**
 * The front leg: the one a bowler lands on in the delivery stride and a batter
 * steps forward with. It is the leg opposite the dominant hand.
 */
export function legs(profile) {
  const front = profile?.hand === 'left' ? 'right' : 'left';
  return { front, back: front === 'left' ? 'right' : 'left', frontName: profile?.role === 'batter' ? 'front leg' : 'landing leg' };
}

const allowed = (id, profile) => AGE_BANDS.indexOf(ageBand(profile)) >= (byId[id].minAge ?? 0);
const evenUp = (n) => n + (n % 2);

/** The exercise with reps, sets and hold set for this player's age. */
export function dose(ex, profile) {
  const band = ageBand(profile);
  const reps = Math.max(3, Math.round(ex.reps * band.reps));
  return {
    ...ex,
    reps: ex.alternating ? evenUp(reps) : reps,
    // One-leg exercises always get one set per leg. Holds never get longer than the base dose.
    sets: ex.legSets ? 2 : Math.max(1, Math.min(ex.sets + (band.maxSets > 2 ? 1 : 0), band.maxSets)),
    hold: ex.hold ? Math.max(1, Math.round(ex.hold * Math.min(1, band.hold))) : 0,
  };
}

/** What to say before a set of a one-leg exercise, or '' for two-sided exercises. */
export function setNote(ex, setIdx, profile) {
  if (!ex.legSets) return '';
  const l = legs(profile);
  const first = setIdx % 2 === 0;
  const text = ex.legSets.replace('{leg}', first ? l.front : l.back);
  return `${text[0].toUpperCase()}${text.slice(1)}${first ? ` (your ${l.frontName})` : ''}.`;
}

const REST_SECS = 20;
/** Rough seconds for one dosed exercise at a controlled tempo, including set-up and rests. */
export const seconds = (ex) => 25 + ex.sets * ex.reps * (4 + ex.hold) + (ex.sets - 1) * REST_SECS;
/** Indicative length in minutes of a list of dosed exercises. */
export const minutes = (exercises) => Math.max(1, Math.round(exercises.reduce((s, ex) => s + seconds(ex), 0) / 60));

/** The sessions offered to this player: their role's session first, then the general blocks. */
export function programme(profile) {
  const r = role(profile);
  const routines = [
    { id: `role-${r.id}`, name: `${r.label} session`, blurb: r.blurb, exercises: r.session, recommended: true },
    ...BLOCKS,
  ];
  return routines
    .map((x) => ({ ...x, exercises: x.exercises.filter((id) => allowed(id, profile)) }))
    .map((x) => ({ ...x, minutes: minutes(x.exercises.map((id) => dose(byId[id], profile))) }));
}
