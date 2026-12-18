// A small physics model of the sensor rover, shared by the demo's 3D view,
// scope and code panel. Distances are in cm, times in seconds.
//
// The rover's ultrasonic sensor reads the gap to the box 20 times a second,
// with a little noise and the odd bad echo; a controller turns that reading
// into motor power; the motors take a moment to get up to speed and ignore
// very small commands (a deadband), as real gearmotors do.

export const TRACK = 200;
export const ROVER_LEN = 24.4; // back bumper to the sensor's face
export const BOX = 26; // the box's size
export const SENSOR_HZ = 20;
export const HISTORY = 10; // seconds on the scope
export const SAMPLE_HZ = 40;
export const BOX_MIN = 90;
export const BOX_MAX = 170;

const VMAX = 55; // cm/s at full power
const TAU = 0.28; // motor lag
const DEADBAND = 0.08;
const N = HISTORY * SAMPLE_HZ;

export const CONTROLLERS = {
  bang: {
    label: 'If / else',
    note: 'Full power one way or the other. Simple to write, but it can never settle: watch it chatter around the target.',
  },
  p: {
    label: 'P control',
    note: 'Power in proportion to the error, so it slows as it closes in. Too much gain overshoots; too little stops short.',
  },
  pd: {
    label: 'PD control',
    note: 'Adds braking from how fast the error is changing. It eases in to the target without overshooting.',
  },
};

export function createSim() {
  return {
    t: 0,
    x: 70,
    v: 0,
    u: 0,
    box: 140,
    boxBase: 140,
    dragging: false,
    raw: 70,
    measured: 70,
    error: 0,
    dErr: 0,
    lastErr: 0,
    echo: 0,
    readings: 0,
    window: [70, 70, 70],
    ema: 70,
    sensorTimer: 0,
    sampleTimer: 0,
    branch: 1,
    pings: [],
    params: { mode: 'pd', target: 30, kp: 0.05, kd: 0.012, noise: true, filter: true, moving: true },
    hist: {
      d: new Float32Array(N),
      m: new Float32Array(N),
      u: new Float32Array(N),
      tg: new Float32Array(N),
      head: 0,
      count: 0,
    },
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function gauss() {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function median3([a, b, c]) {
  return Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
}

// One ultrasonic reading: the echo's round trip, turned back into cm.
function read(s) {
  const p = s.params;
  const d = s.box - s.x;
  let r = d;
  if (p.noise) {
    r += gauss() * 1.6;
    if (Math.random() < 0.03) r += (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 25);
  }
  r = clamp(r, 2, 400);
  s.raw = r;
  s.echo = Math.round((2 * r) / 0.0343);
  s.window.shift();
  s.window.push(r);
  if (p.filter) {
    s.ema += 0.5 * (median3(s.window) - s.ema);
    s.measured = s.ema;
  } else {
    s.ema = r;
    s.measured = r;
  }
  s.readings += 1;
  if (s.readings % 3 === 0) s.pings.push({ t0: s.t, x0: s.x, d });
  while (s.pings.length && s.t - s.pings[0].t0 > 1.2) s.pings.shift();
}

function control(s) {
  const p = s.params;
  const e = s.measured - p.target;
  s.dErr = (e - s.lastErr) * SENSOR_HZ;
  s.lastErr = e;
  s.error = e;
  let u;
  if (p.mode === 'bang') {
    u = e > 0 ? 0.6 : -0.6;
    s.branch = e > 0 ? 1 : 2;
  } else if (p.mode === 'p') {
    u = p.kp * e;
  } else {
    u = p.kp * e + p.kd * s.dErr;
  }
  s.u = clamp(u, -1, 1);
}

function record(s) {
  const h = s.hist;
  h.d[h.head] = s.box - s.x;
  h.m[h.head] = s.measured;
  h.u[h.head] = s.u;
  h.tg[h.head] = s.params.target;
  h.head = (h.head + 1) % N;
  h.count = Math.min(N, h.count + 1);
}

// Advance the model by dt seconds, in small fixed steps.
export function stepSim(s, dt) {
  const h = 1 / 240;
  let left = dt;
  while (left > 1e-6) {
    const k = Math.min(h, left);
    left -= k;
    s.t += k;
    const p = s.params;
    s.box = p.moving && !s.dragging ? clamp(s.boxBase + 26 * Math.sin(s.t * 0.5) + 7 * Math.sin(s.t * 1.37), 70, 190) : s.boxBase;

    s.sensorTimer += k;
    if (s.sensorTimer >= 1 / SENSOR_HZ) {
      s.sensorTimer -= 1 / SENSOR_HZ;
      read(s);
      control(s);
    }

    const drive = Math.abs(s.u) < DEADBAND ? 0 : s.u;
    s.v += (drive * VMAX - s.v) * (k / TAU);
    s.x += s.v * k;
    if (s.x > s.box - 1) {
      s.x = s.box - 1;
      if (s.v > 0) s.v = 0;
    }
    if (s.x < ROVER_LEN + 2) {
      s.x = ROVER_LEN + 2;
      if (s.v < 0) s.v = 0;
    }

    s.sampleTimer += k;
    if (s.sampleTimer >= 1 / SAMPLE_HZ) {
      s.sampleTimer -= 1 / SAMPLE_HZ;
      record(s);
    }
  }
}

// Draw the scope: distance against the target on top, motor power underneath.
export function drawScope(ctx, s, width, height) {
  const h = s.hist;
  const n = h.d.length;
  const top = 8;
  const split = Math.round(height * 0.68);
  const bottom = height - 8;
  const left = 40;
  const right = width - 10;
  const maxCm = 160;
  const yCm = (cm) => top + (1 - clamp(cm, 0, maxCm) / maxCm) * (split - top - 10);
  const uMid = (split + 6 + bottom) / 2;
  const uHalf = (bottom - split - 10) / 2;
  const yU = (u) => uMid - u * uHalf;
  const xAt = (i) => left + (i / (n - 1)) * (right - left);

  ctx.clearRect(0, 0, width, height);
  ctx.font = '500 10px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';

  // Scale lines and labels.
  ctx.lineWidth = 1;
  for (const cm of [0, 40, 80, 120, 160]) {
    const y = Math.round(yCm(cm)) + 0.5;
    ctx.strokeStyle = 'rgba(1, 41, 116, 0.07)';
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(11, 27, 63, 0.45)';
    ctx.fillText(String(cm), left - 6, y);
  }
  ctx.strokeStyle = 'rgba(1, 41, 116, 0.14)';
  ctx.beginPath();
  ctx.moveTo(left, Math.round(uMid) + 0.5);
  ctx.lineTo(right, Math.round(uMid) + 0.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(11, 27, 63, 0.45)';
  ctx.fillText('+1', left - 6, yU(1));
  ctx.fillText('0', left - 6, uMid);
  ctx.fillText('−1', left - 6, yU(-1));

  if (h.count < 2) return;
  const start = h.count < n ? 0 : h.head;
  const offset = n - h.count;
  const at = (arr, i) => arr[(start + i) % n];

  // Target, dashed gold.
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#DFA421';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < h.count; i += 1) {
    const x = xAt(i + offset);
    const y = yCm(at(h.tg, i));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // What the sensor reported, as dots.
  ctx.fillStyle = 'rgba(42, 123, 219, 0.4)';
  for (let i = 0; i < h.count; i += 2) {
    ctx.fillRect(xAt(i + offset) - 1, yCm(at(h.m, i)) - 1, 2, 2);
  }

  // The real distance, solid blue.
  ctx.strokeStyle = '#1A5BC4';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < h.count; i += 1) {
    const x = xAt(i + offset);
    const y = yCm(at(h.d, i));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Motor power, a filled trace about zero.
  ctx.fillStyle = 'rgba(1, 41, 116, 0.18)';
  ctx.strokeStyle = '#012974';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(xAt(offset), uMid);
  for (let i = 0; i < h.count; i += 1) ctx.lineTo(xAt(i + offset), yU(at(h.u, i)));
  ctx.lineTo(xAt(h.count - 1 + offset), uMid);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < h.count; i += 1) {
    const x = xAt(i + offset);
    const y = yU(at(h.u, i));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
