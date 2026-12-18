import * as THREE from 'three';

// A spur-gear outline for ExtrudeGeometry.
export function gearShape(teeth = 12, radius = 1, depth = 0.18, hole = 0.32) {
  const shape = new THREE.Shape();
  const outer = radius + depth * 0.5;
  const root = radius - depth * 0.6;
  const pitch = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a = i * pitch;
    const pts = [
      [root, a - pitch * 0.5],
      [root, a - pitch * 0.26],
      [outer, a - pitch * 0.14],
      [outer, a + pitch * 0.14],
      [root, a + pitch * 0.26],
    ];
    pts.forEach(([r, ang], j) => {
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0 && j === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const holePath = new THREE.Path();
  holePath.absarc(0, 0, radius * hole, 0, Math.PI * 2, true);
  shape.holes.push(holePath);
  return shape;
}

// A soft round shadow drawn once into a canvas texture (cheaper than shadow maps).
export function shadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(1, 41, 116, 0.32)');
  g.addColorStop(0.55, 'rgba(1, 41, 116, 0.12)');
  g.addColorStop(1, 'rgba(1, 41, 116, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Blueprint floor: fine and bold grid lines that fade out towards the edge.
export function blueprintTexture({ size = 1024, cells = 16, line = 'rgba(26, 91, 196, 0.22)', bold = 'rgba(26, 91, 196, 0.42)', radial = true, labels = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const step = size / cells;
  for (let i = 0; i <= cells; i += 1) {
    const p = Math.round(i * step) + 0.5;
    ctx.strokeStyle = i % 4 === 0 ? bold : line;
    ctx.lineWidth = i % 4 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }
  if (labels) labels(ctx, size);
  if (radial) {
    ctx.globalCompositeOperation = 'destination-in';
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
