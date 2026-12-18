// Shared by the FTC robot scene and its controls.

// The view the turntable settles on for each mode, until someone drags it.
export const MODE_VIEW = { explore: 0.6, drive: 0.75, score: 1.2 };

// Wheel powers for each drive command, and the motion they add up to:
// move is [x, z] in robot axes (x is the robot's left, z its front), turn is
// negative for clockwise seen from above.
export const DRIVE = {
  forward: { wheels: { fl: 1, fr: 1, bl: 1, br: 1 }, move: [0, 1], turn: 0 },
  strafe: { wheels: { fl: 1, fr: -1, bl: -1, br: 1 }, move: [-1, 0], turn: 0 },
  turn: { wheels: { fl: 1, fr: -1, bl: 1, br: -1 }, move: [0, 0], turn: -1 },
};

// The steps of the scoring cycle, in order.
export const CYCLE_STEPS = [
  { id: 'intake', label: 'Intake', desc: 'The flap roller pulls the piece in off the tiles.' },
  { id: 'transfer', label: 'Transfer', desc: 'A ramp carries it up to the claw, which closes on it.' },
  { id: 'lift', label: 'Lift', desc: 'Both viper slides extend while the arm swings over the top.' },
  { id: 'score', label: 'Score', desc: 'The wrist tips down and the claw drops the piece into the basket.' },
  { id: 'reset', label: 'Reset', desc: 'Everything folds back inside 18 inches for the next cycle.' },
];
