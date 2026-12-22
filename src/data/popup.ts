/** The surf pop-up in five positions. General beginner technique: have a head instructor approve the wording before launch. */
export interface PopUpStep {
  title: string;
  /** What to do, in the order to do it. */
  cues: string[];
  mistake: string;
  home: string;
}

export const popUpSteps: PopUpStep[] = [
  {
    title: "Lie down",
    cues: ["Lie in the middle of the board, feet together near the tail.", "Lift your chest a little and look ahead, not down."],
    mistake: "Too far back and the nose lifts. Too far forward and it dives.",
    home: "Lie on your towel with your toes at the bottom edge.",
  },
  {
    title: "Paddle",
    cues: ["Take long, deep strokes, one arm at a time.", "Keep your chest up and your legs still.", "When the wave lifts the tail, take two more strokes."],
    mistake: "Stopping too early. The wave rolls under you and leaves.",
    home: "Paddle the air beside the towel for a few seconds.",
  },
  {
    title: "Hands flat, push up",
    cues: ["Put your palms flat beside your lower ribs, elbows in.", "Push until your arms are straight. Keep looking ahead."],
    mistake: "Holding the edges of the board. It tips the board sideways.",
    home: "Press into the floor. If your wrists hurt, stop.",
  },
  {
    title: "Front foot through",
    cues: ["Bring your front foot forward to land between your hands.", "Your back foot turns sideways near the tail.", "Keep your hands down until the foot has landed."],
    mistake: "Landing on your knees first. It becomes a habit that is hard to lose.",
    home: "Go slowly at first. Smooth beats fast.",
  },
  {
    title: "Stay low, look ahead",
    cues: ["Let go and rise with your knees still bent.", "Feet wide, across the middle line. Arms loose.", "Look where you want to go. The board follows."],
    mistake: "Standing up straight. Low is stable, tall falls off.",
    home: "Hold the stance for five slow breaths.",
  },
];

export const LAST_STEP = popUpSteps.length - 1;
