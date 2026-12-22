export type SkyPhase = "dawn" | "day" | "dusk" | "night";
export interface SkyNow {
  phase: SkyPhase;
  /** Minutes after midnight in Sri Lanka. */
  now: number;
  sunrise: number;
  sunset: number;
}

export const SKY_KEY = "muhuda-sky";
export const PHASES: SkyPhase[] = ["dawn", "day", "dusk", "night"];

/**
 * Where the sun is over Sri Lanka's south coast, from the standard solar equations (good to a few minutes).
 * Kept free of outside references because its source is also inlined into the page, before first paint.
 */
export function skyAt(ms: number): SkyNow {
  const LAT = (6 * Math.PI) / 180;
  const LON = 80.4;
  const OFFSET = 330;
  const local = new Date(ms + OFFSET * 60000);
  const now = local.getUTCHours() * 60 + local.getUTCMinutes();
  const day = Math.floor((local.getTime() - Date.UTC(local.getUTCFullYear(), 0, 0)) / 86400000);
  const b = (2 * Math.PI * (day - 81)) / 364;
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const tilt = ((23.45 * Math.PI) / 180) * Math.sin((2 * Math.PI * (284 + day)) / 365);
  const horizon = (-0.833 * Math.PI) / 180;
  const half = (Math.acos((Math.sin(horizon) - Math.sin(LAT) * Math.sin(tilt)) / (Math.cos(LAT) * Math.cos(tilt))) * 720) / Math.PI;
  const noon = 720 + OFFSET - LON * 4 - equation;
  const sunrise = Math.round(noon - half);
  const sunset = Math.round(noon + half);
  const phase = now < sunrise - 35 || now >= sunset + 35 ? "night" : now < sunrise + 75 ? "dawn" : now < sunset - 75 ? "day" : "dusk";
  return { phase, now, sunrise, sunset };
}

export const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/** Sets the palette before the page is painted, so nobody sees the wrong colours flash. */
export const skyScript = `(function(){try{var p=null;try{p=localStorage.getItem("${SKY_KEY}")}catch(e){}document.documentElement.dataset.sky=${JSON.stringify(PHASES)}.indexOf(p)<0?(${skyAt.toString()})(Date.now()).phase:p}catch(e){}})()`;
