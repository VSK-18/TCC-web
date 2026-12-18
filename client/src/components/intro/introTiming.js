// When the intro film's beats land, in seconds from its first frame.
export const INTRO_TIMING = {
  spark: 0, // the gold spark appears
  traces: 0.3, // circuit traces race out from it
  fly: 1.2, // the spark flies to its place on the logo
  mark: 2.0, // the logo powers up
  wordmark: 2.55, // the name wipes in
  tagline: 3.15, // the tagline types in
  end: 4.9, // the film's last beat
  leaveAt: 5.15, // the overlay starts to fade
  reducedLeaveAt: 2.4, // with reduced motion: one still frame, then away
  fade: 0.8, // how long the fade takes
};

// The home page plays it, at most this many times in this window.
export const INTRO_REPLAYS = { key: 'tcc-intro-plays', max: 3, withinMs: 5 * 60 * 1000 };
