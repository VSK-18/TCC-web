// Brand colours for the 3D scenes (same values as tailwind.config.js).
export const C = {
  navy: '#012974',
  navySoft: '#14347f',
  blue: '#1A5BC4',
  blueLight: '#2A7BDB',
  sky: '#6AA8F0',
  gold: '#DFA421',
  goldGlow: '#FFC94D',
  paper: '#FBF8F1',
  shell: '#F4F1EA',
  ink: '#0B1B3F',
  rubber: '#1C2333',
  steel: '#B9C2CF',
  steelDark: '#7D8898',
};

// Canvas settings shared by every scene.
export const glProps = { antialias: true, alpha: true, powerPreference: 'high-performance' };

export const dprFor = () => {
  if (typeof window === 'undefined') return 1;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
};
