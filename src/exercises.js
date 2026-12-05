import { LM, SIDES, angle, lean, mid, seen } from './geometry.js';

// Every exercise reduces the pose to ONE number in degrees (`measure`).
// A rep is: start near `rest`, reach `peak`, hold for `hold` seconds, come back.
// `checks` are form faults that can be seen from the stated camera view.
//
// reps / sets / hold are the dose for a 14-17 year old. profile.js scales them by age.
// `minAge` (index into AGE_BANDS) leaves an exercise out for younger players.
// `legSets` marks a one-leg-at-a-time exercise: set 1 is one leg, set 2 the other.

/** Values of fn(side joints) for each body side whose joints are visible. */
function perSide(p, keys, fn) {
  const out = [];
  for (const side of ['left', 'right']) {
    const j = SIDES[side];
    if (seen(p, keys.map((k) => j[k]))) out.push({ side, value: fn(pts(p, j)) });
  }
  return out;
}
const pts = (p, j) => Object.fromEntries(Object.entries(j).map(([k, i]) => [k, p[i]]));
const best = (list, sign = 1) => list.reduce((a, b) => (sign * b.value > sign * a.value ? b : a));

/** The side of the body facing the camera in a side-on view. */
function nearSide(p, keys) {
  const score = (side) => keys.reduce((s, k) => s + (p[SIDES[side][k]]?.v ?? 0), 0);
  return score('left') >= score('right') ? 'left' : 'right';
}
function near(p, keys) {
  const side = nearSide(p, keys);
  return { side, ...pts(p, SIDES[side]) };
}
const nearSeen = (p, keys) => seen(p, keys.map((k) => SIDES[nearSide(p, keys)][k]));

const FRONT_UPPER = [LM.L_SHOULDER, LM.R_SHOULDER, LM.L_ELBOW, LM.R_ELBOW, LM.L_HIP, LM.R_HIP];
const BOTH_LEGS = [LM.L_HIP, LM.R_HIP, LM.L_KNEE, LM.R_KNEE, LM.L_ANKLE, LM.R_ANKLE];
const trunkLean = (p) => lean(mid(p[LM.L_HIP], p[LM.R_HIP]), mid(p[LM.L_SHOULDER], p[LM.R_SHOULDER]));
const wristsSeen = (p) => seen(p, [LM.L_WRIST, LM.R_WRIST]);
const nearTrunkLean = (p) => { const j = near(p, ['sh', 'hip']); return Math.abs(lean(j.hip, j.sh)); };

const armsUp = (p) => Math.min(
  angle(p[LM.L_HIP], p[LM.L_SHOULDER], p[LM.L_ELBOW]),
  angle(p[LM.R_HIP], p[LM.R_SHOULDER], p[LM.R_ELBOW]),
);
const elbowsBent = (p) => wristsSeen(p) && Math.min(
  angle(p[LM.L_SHOULDER], p[LM.L_ELBOW], p[LM.L_WRIST]),
  angle(p[LM.R_SHOULDER], p[LM.R_ELBOW], p[LM.R_WRIST]),
) < 140;

/** Face-down with straight legs and the hips dropped below the shoulder-to-ankle line. */
function hipsSag(p) {
  const j = near(p, ['sh', 'hip', 'kn', 'an']);
  if (angle(j.hip, j.kn, j.an) < 150) return false; // still on the knees
  const dx = j.an.x - j.sh.x, dy = j.an.y - j.sh.y;
  if (Math.abs(dx) < 1e-6) return false;
  const lineY = j.sh.y + ((j.hip.x - j.sh.x) / dx) * dy;
  return (j.hip.y - lineY) / Math.hypot(dx, dy) > 0.04;
}

export const EXERCISES = [
  // ───────────── Warm-up & mobility ─────────────
  {
    id: 'march',
    name: 'High-knee march',
    area: 'warmup',
    view: 'side',
    camera: 'Stand side-on to the camera. Whole body in frame.',
    how: ['Stand tall.', 'Drive one knee up to hip height.', 'Lower with control and swap legs.'],
    reps: 16, sets: 1, hold: 0, rest: 15, peak: 55, alternating: true,
    cueShort: 'Lift your knee a little higher.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn']),
    measure: (p) => best(perSide(p, ['sh', 'hip', 'kn'], (j) => 180 - angle(j.sh, j.hip, j.kn))),
    checks: [
      { id: 'tall', cue: 'Stand tall. Don\'t lean.', bad: (p) => nearTrunkLean(p) > 12 },
    ],
  },
  {
    id: 'side-bend',
    name: 'Standing side-bend',
    area: 'warmup',
    view: 'front',
    camera: 'Face the camera, standing. Head to hips in frame.',
    how: ['Feet hip-width apart, arms relaxed.', 'Slide one hand down the side of your leg and hold.', 'Come back up, then the other side.'],
    reps: 8, sets: 1, hold: 2, rest: 4, peak: 14, alternating: true,
    cueShort: 'Bend a little further to the side.',
    visible: (p) => seen(p, [LM.L_SHOULDER, LM.R_SHOULDER, LM.L_HIP, LM.R_HIP]),
    measure: (p) => { const t = trunkLean(p); return { value: Math.abs(t), side: t >= 0 ? 'left' : 'right' }; },
    checks: [],
  },
  {
    id: 'y-raise',
    name: 'Overhead Y reach',
    area: 'shoulder',
    view: 'front',
    camera: 'Face the camera, standing. Head to hips in frame, with room above and either side for your arms.',
    how: ['Arms by your sides, thumbs out.', 'Sweep both arms out and up into a wide Y above your head.', 'Lower slowly.'],
    reps: 10, sets: 2, hold: 0, rest: 30, peak: 140,
    cueShort: 'Reach higher, into a wide Y.',
    visible: (p) => seen(p, FRONT_UPPER),
    measure: (p) => ({ value: armsUp(p) }),
    checks: [
      { id: 'elbow', cue: 'Keep your arms long.', bad: elbowsBent },
      { id: 'lean', cue: 'Stay tall. Don\'t lean to the side.', bad: (p) => Math.abs(trunkLean(p)) > 9 },
    ],
  },
  {
    id: 'hip-hinge',
    name: 'Hip hinge',
    area: 'warmup',
    view: 'side',
    camera: 'Stand side-on to the camera. Whole body in frame.',
    how: ['Feet hip-width apart, knees soft, arms relaxed.', 'Push your hips back and tip forward with a flat back.', 'Squeeze your glutes to stand tall.'],
    reps: 10, sets: 2, hold: 0, rest: 8, peak: 50,
    cueShort: 'Push your hips further back and tip a little lower.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'an']),
    measure: (p) => ({ value: nearTrunkLean(p) }),
    checks: [
      {
        id: 'knees', cue: 'Keep your knees soft, not bent. Hinge from the hips.',
        bad: (p) => { const j = near(p, ['sh', 'hip', 'kn', 'an']); return angle(j.hip, j.kn, j.an) < 140; },
      },
    ],
  },

  // ───────────── Legs & landing ─────────────
  {
    id: 'squat',
    name: 'Bodyweight squat',
    area: 'legs',
    view: 'side',
    camera: 'Stand side-on to the camera. Whole body in frame.',
    how: ['Feet shoulder-width apart, arms forward for balance.', 'Sit back and down until your thighs are near level.', 'Drive up to standing.'],
    reps: 10, sets: 2, hold: 0, rest: 160, peak: 100,
    cueShort: 'Sit a little deeper.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'an']),
    measure: (p) => { const j = near(p, ['sh', 'hip', 'kn', 'an']); return { value: angle(j.hip, j.kn, j.an) }; },
    checks: [
      { id: 'chest', cue: 'Lift your chest.', bad: (p) => nearTrunkLean(p) > 50 },
    ],
  },
  {
    id: 'split-squat',
    name: 'Split squat',
    area: 'legs',
    view: 'side',
    camera: 'Stand side-on to the camera in a long stride stance. Whole body in frame.',
    how: ['One foot forward, one back, hands on hips.', 'Drop straight down until both knees are bent.', 'Push through the front foot to come up.'],
    reps: 8, sets: 2, hold: 0, rest: 155, peak: 110,
    legSets: 'your {leg} leg forward',
    cueShort: 'Drop a little lower.',
    visible: (p) => seen(p, BOTH_LEGS) && nearSeen(p, ['sh', 'hip']),
    measure: (p) => ({
      value: Math.min(
        angle(p[LM.L_HIP], p[LM.L_KNEE], p[LM.L_ANKLE]),
        angle(p[LM.R_HIP], p[LM.R_KNEE], p[LM.R_ANKLE]),
      ),
    }),
    checks: [
      { id: 'lean', cue: 'Keep your trunk tall. Drop down, not forward.', bad: (p) => nearTrunkLean(p) > 20 },
    ],
  },
  {
    id: 'single-leg-squat',
    name: 'Single-leg landing squat',
    area: 'legs',
    view: 'side',
    camera: 'Stand side-on to the camera, near a wall if you need balance. Whole body in frame.',
    how: ['Stand on one leg, other foot off the floor.', 'Bend the standing knee a little, as if landing softly, and hold.', 'Stand tall again.'],
    reps: 6, sets: 2, hold: 2, rest: 168, peak: 135,
    legSets: 'stand on your {leg} leg',
    cueShort: 'Bend the standing knee a little more.',
    visible: (p) => seen(p, BOTH_LEGS) && nearSeen(p, ['sh', 'hip']),
    measure: (p) => {
      // The standing leg is the one whose foot is lower in the picture.
      const s = p[LM.L_ANKLE].y >= p[LM.R_ANKLE].y ? SIDES.left : SIDES.right;
      return { value: angle(p[s.hip], p[s.kn], p[s.an]) };
    },
    checks: [
      { id: 'lean', cue: 'Chest up. Don\'t fold forward.', bad: (p) => nearTrunkLean(p) > 40 },
    ],
  },

  // ───────────── Core & back ─────────────
  {
    id: 'dead-bug',
    name: 'Dead bug',
    area: 'core',
    view: 'side',
    camera: 'Camera low and side-on. Lie on your back on a mat with your whole body in frame.',
    how: ['Arms straight up, knees bent above your hips.', 'Lower one arm overhead and straighten the opposite leg, back flat on the mat.', 'Return, then swap.'],
    reps: 10, sets: 2, hold: 0, rest: 100, peak: 150,
    cueShort: 'Reach longer through your arm and your leg.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'el']),
    measure: (p) => {
      const arm = best(perSide(p, ['sh', 'el', 'hip'], (j) => angle(j.hip, j.sh, j.el)));
      const leg = best(perSide(p, ['sh', 'hip', 'kn'], (j) => angle(j.sh, j.hip, j.kn)));
      return { value: Math.min(arm.value, leg.value) };
    },
    checks: [],
  },
  {
    id: 'bird-dog',
    name: 'Bird-dog',
    area: 'core',
    view: 'side',
    camera: 'Camera low and side-on. On hands and knees on a mat with your whole body in frame.',
    how: ['Hands under shoulders, knees under hips.', 'Reach one arm forward and the opposite leg back until level with your body.', 'Hold, return, and swap.'],
    reps: 8, sets: 2, hold: 3, rest: 105, peak: 150,
    cueShort: 'Reach longer through your arm and your leg.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'el']),
    measure: (p) => {
      const arm = best(perSide(p, ['sh', 'el', 'hip'], (j) => angle(j.hip, j.sh, j.el)));
      const leg = best(perSide(p, ['sh', 'hip', 'kn'], (j) => angle(j.sh, j.hip, j.kn)));
      return { value: Math.min(arm.value, leg.value) };
    },
    checks: [
      {
        id: 'flat', cue: 'Keep your back flat like a table.',
        bad: (p) => { const j = near(p, ['sh', 'hip']); return Math.abs(90 - Math.abs(lean(j.hip, j.sh))) > 15; },
      },
    ],
  },
  {
    id: 'bridge',
    name: 'Glute bridge',
    area: 'core',
    view: 'side',
    camera: 'Camera low and side-on. Lie on your back on a mat with your whole body in frame.',
    how: ['Knees bent, feet flat, arms by your sides.', 'Squeeze your glutes and lift your hips until shoulders, hips and knees line up.', 'Hold, then lower slowly.'],
    reps: 10, sets: 2, hold: 3, rest: 135, peak: 165,
    cueShort: 'Lift your hips a little higher.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'an']),
    measure: (p) => { const j = near(p, ['sh', 'hip', 'kn', 'an']); return { value: angle(j.sh, j.hip, j.kn) }; },
    checks: [
      {
        id: 'feet', cue: 'Bring your heels closer to your hips.',
        bad: (p) => { const j = near(p, ['sh', 'hip', 'kn', 'an']); return angle(j.hip, j.kn, j.an) > 125; },
      },
    ],
  },
  {
    id: 'plank',
    name: 'Plank hold',
    area: 'core',
    view: 'side',
    camera: 'Camera low and side-on. On hands and knees on a mat with your whole body in frame.',
    how: ['Start on hands and knees.', 'Step both feet back into a straight line from shoulders to heels and hold.', 'Lower your knees to rest.'],
    reps: 3, sets: 1, hold: 20, rest: 110, peak: 160,
    cueShort: 'Step your feet back until your body is one straight line.',
    visible: (p) => nearSeen(p, ['sh', 'hip', 'kn', 'an']),
    measure: (p) => { const j = near(p, ['sh', 'hip', 'kn', 'an']); return { value: angle(j.sh, j.hip, j.kn) }; },
    checks: [
      { id: 'sag', cue: 'Lift your hips. Don\'t let your lower back sag.', bad: hipsSag },
    ],
  },

  // ───────────── Shoulders & upper body ─────────────
  {
    id: 'lateral-raise',
    name: 'Side arm raise',
    area: 'shoulder',
    view: 'front',
    camera: 'Face the camera, standing. Head to hips in frame, with room either side for your arms.',
    how: ['Arms by your sides, thumbs forward.', 'Raise both arms out to the side to shoulder height.', 'Lower slowly.'],
    reps: 10, sets: 2, hold: 0, rest: 30, peak: 80,
    cueShort: 'Lift a little higher, up to shoulder height.',
    visible: (p) => seen(p, FRONT_UPPER),
    measure: (p) => ({ value: armsUp(p) }),
    checks: [
      { id: 'elbow', cue: 'Keep your elbows straight.', bad: elbowsBent },
      { id: 'lean', cue: 'Stay tall. Don\'t lean to the side.', bad: (p) => Math.abs(trunkLean(p)) > 9 },
      { id: 'high', cue: 'Stop at shoulder height.', bad: (p, m) => m.value > 115 },
    ],
  },
  {
    id: 'push-up',
    name: 'Push-up',
    area: 'shoulder',
    view: 'side',
    minAge: 1,
    camera: 'Camera low and side-on. In a push-up position on a mat with your whole body in frame.',
    how: ['Hands under shoulders, body in a straight line.', 'Lower your chest towards the floor, elbows brushing your sides.', 'Push back up.'],
    reps: 8, sets: 2, hold: 0, rest: 155, peak: 100,
    cueShort: 'Lower your chest a little closer to the floor.',
    visible: (p) => nearSeen(p, ['sh', 'el', 'wr', 'hip', 'kn', 'an']),
    measure: (p) => { const j = near(p, ['sh', 'el', 'wr', 'hip', 'kn', 'an']); return { value: angle(j.sh, j.el, j.wr) }; },
    checks: [
      { id: 'sag', cue: 'Keep your body straight. Don\'t let your hips sag.', bad: hipsSag },
    ],
  },
];

export const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
