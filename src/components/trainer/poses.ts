type P = [number, number];

/** Key points of the body on a board seen from the side, nose to the right. The deck is at y = 336. */
interface Pose {
  hip: P; chest: P; head: P;
  /** Half the width of the shoulders and hips: 0 from the side, wider once the surfer stands sideways. */
  shoulders: number; hips: number;
  handF: P; handB: P; footF: P; footB: P;
  /** Which way each joint bends, from -1 to 1. */
  elbowF: number; elbowB: number; kneeF: number; kneeB: number;
}

export const THIGH = 67, SHIN = 67, UPPER = 50, FORE = 48;

const lie: Pose = { hip: [350, 319], chest: [446, 311], head: [486, 292], shoulders: 0, hips: 0, handF: [522, 326], handB: [516, 326], footF: [220, 327], footB: [224, 325], elbowF: 0.4, elbowB: 0.4, kneeF: 0.2, kneeB: 0.2 };
const paddle: Pose = { ...lie, chest: [446, 301], head: [482, 274], elbowF: 0.5, elbowB: 0.5 };
const push: Pose = { hip: [366, 284], chest: [450, 244], head: [488, 224], shoulders: 0, hips: 0, handF: [456, 334], handB: [448, 334], footF: [242, 327], footB: [246, 327], elbowF: 0.6, elbowB: 0.6, kneeF: 0.15, kneeB: 0.15 };
const through: Pose = { hip: [384, 236], chest: [458, 238], head: [496, 218], shoulders: 2, hips: 2, handF: [474, 334], handB: [440, 334], footF: [458, 331], footB: [304, 331], elbowF: 0.4, elbowB: 0.4, kneeF: -0.9, kneeB: -0.45 };
const stand: Pose = { hip: [400, 236], chest: [418, 150], head: [432, 108], shoulders: 22, hips: 12, handF: [524, 170], handB: [314, 158], footF: [486, 331], footB: [318, 331], elbowF: 0.4, elbowB: -0.4, kneeF: -0.9, kneeB: -0.4 };

const KEYS = [lie, paddle, push, through, stand];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Finds the elbow or knee between two points, keeping the length of both bones. */
function joint(a: P, b: P, l1: number, l2: number, bend: number): [P, P] {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  let d = Math.hypot(dx, dy) || 1;
  const reach = l1 + l2 - 0.5;
  if (d > reach) { b = [a[0] + (dx / d) * reach, a[1] + (dy / d) * reach]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = reach; }
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend;
  return [[a[0] + (dx * along - dy * off) / d, a[1] + (dy * along + dx * off) / d], b];
}

export interface Figure {
  head: P; neck: P; chest: P; hip: P;
  shoulderF: P; shoulderB: P; hipF: P; hipB: P;
  elbowF: P; elbowB: P; handF: P; handB: P;
  kneeF: P; kneeB: P; footF: P; footB: P;
  /** Extra height and tilt of the board as the wave picks it up. */
  lift: number; tilt: number;
}

/** The surfer at any moment. `t` runs from 0 (lying) to 4 (standing); `clock` in seconds drives strokes and balance. */
export function figureAt(t: number, clock: number): Figure {
  const i = Math.min(3, Math.floor(t));
  const f = smooth(Math.min(1, t - i));
  const a = KEYS[i], b = KEYS[i + 1];
  const n = (k: "shoulders" | "hips" | "elbowF" | "elbowB" | "kneeF" | "kneeB") => mix(a[k], b[k], f);
  const q = (k: "hip" | "chest" | "head" | "handF" | "handB" | "footF" | "footB") => mixP(a[k], b[k], f);
  const hip = q("hip"), chest = q("chest"), head = q("head");
  let handF = q("handF"), handB = q("handB");

  // Paddling is strongest at step 2 and fades out on either side
  const stroke = Math.max(0, 1 - Math.abs(t - 1) * 1.6);
  if (stroke > 0) {
    const arm = (phase: number): P => {
      const c = clock * 4.2 + phase;
      return [chest[0] + 6 + Math.cos(c) * 88, chest[1] + 26 + Math.sin(c) * (Math.sin(c) > 0 ? 66 : 74)];
    };
    handF = mixP(handF, arm(0), stroke);
    handB = mixP(handB, arm(Math.PI), stroke);
  }
  // Between pushing up and lying down the palms sit flat by the ribs
  const plant = t > 1 && t < 2 ? Math.sin((t - 1) * Math.PI) : 0;
  if (plant > 0) {
    handF = mixP(handF, [452, 334], plant);
    handB = mixP(handB, [444, 334], plant);
  }
  // A living stance: small balancing movements
  const sway = Math.max(0, t - 3);
  const bob = Math.sin(clock * 2.1) * 4 * sway;
  hip[1] += bob; chest[1] += bob * 1.3; head[1] += bob * 1.3; chest[0] += Math.sin(clock * 1.3) * 3 * sway; head[0] += Math.sin(clock * 1.3) * 4 * sway;
  handF = [handF[0], handF[1] + Math.sin(clock * 1.7) * 9 * sway];
  handB = [handB[0], handB[1] + Math.sin(clock * 1.7 + 1.6) * 9 * sway];

  const s = n("shoulders"), h = n("hips");
  const shoulderF: P = [chest[0] + s, chest[1]], shoulderB: P = [chest[0] - s, chest[1]];
  const hipF: P = [hip[0] + h, hip[1]], hipB: P = [hip[0] - h, hip[1]];
  const [elbowF, hf] = joint(shoulderF, handF, UPPER, FORE, n("elbowF"));
  const [elbowB, hb] = joint(shoulderB, handB, UPPER, FORE, n("elbowB"));
  const [kneeF, ff] = joint(hipF, q("footF"), THIGH, SHIN, n("kneeF"));
  const [kneeB, fb] = joint(hipB, q("footB"), THIGH, SHIN, n("kneeB"));
  const wave = smooth(Math.min(1, Math.max(0, t - 0.8) / 1.6));
  return {
    head, neck: mixP(chest, head, 0.45), chest, hip, shoulderF, shoulderB, hipF, hipB, elbowF, elbowB, handF: hf, handB: hb, kneeF, kneeB, footF: ff, footB: fb,
    lift: wave * -26 + Math.sin(clock * 1.5) * 3, tilt: wave * 5 + Math.sin(clock * 1.1) * 0.9,
  };
}
