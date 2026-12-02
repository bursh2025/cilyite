import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Пропорции дворового и торцевого фасадов взяты из assets/source/user/Кульман 2.png,
// Кульман 3.png и Кульман 4.png. Фото показывают проезды снаружи.
// assets/source/user/kulman-maps/kulman-footprint.png и kulman-corpus-1k4.png
// помогают отделить корпус от соседних зданий и наметить контур.
// Габариты условные. Невидимый тыльный фасад, боковые стены и крыша упрощены.
// +Z направлено к двору вдоль длинного фасада, +X — к торцевой башне.
const destination = fileURLToPath(new URL('../public/media/kulman/kulman-1k4-v1.glb', import.meta.url));
const geometry = new Map();
const materials = {
  plaster: { color: [0.76, 0.75, 0.72] },
  concrete: { color: [0.62, 0.61, 0.58] },
  reveal: { color: [0.45, 0.46, 0.45] },
  coping: { color: [0.37, 0.40, 0.43] },
  roof: { color: [0.19, 0.22, 0.24] },
  charcoal: { color: [0.12, 0.15, 0.17] },
  shadow: { color: [0.10, 0.12, 0.13] },
  recess: { color: [0.23, 0.24, 0.24] },
  frame: { color: [0.74, 0.78, 0.78], roughness: 0.62 },
  glass: { color: [0.12, 0.20, 0.27], roughness: 0.34 },
  glassLight: { color: [0.21, 0.29, 0.34], roughness: 0.37 },
  glassShade: { color: [0.13, 0.17, 0.19], roughness: 0.41 },
  louvre: { color: [0.37, 0.37, 0.34] },
  patchedPlaster: { color: [0.66, 0.64, 0.59] },
  stone: { color: [0.48, 0.49, 0.48] },
  pavement: { color: [0.46, 0.47, 0.45] },
  walkway: { color: [0.57, 0.56, 0.53] },
  kerb: { color: [0.69, 0.68, 0.64] },
  lawn: { color: [0.19, 0.30, 0.10] },
  hedgeDark: { color: [0.10, 0.18, 0.062] },
  hedge: { color: [0.16, 0.26, 0.080] },
  hedgeLight: { color: [0.22, 0.31, 0.092] },
};

function polygon(material, points) {
  if (!geometry.has(material)) geometry.set(material, { positions: [], normals: [], indices: [] });
  const { positions, normals, indices } = geometry.get(material);
  const first = positions.length / 3;
  const [a, b, c] = points;
  const ab = b.map((coordinate, axis) => coordinate - a[axis]);
  const ac = c.map((coordinate, axis) => coordinate - a[axis]);
  const cross = [
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  ];
  const length = Math.hypot(...cross);
  if (length === 0) throw new Error('Degenerate face');
  const normal = cross.map(coordinate => coordinate / length);

  for (const point of points) {
    positions.push(...point);
    normals.push(...normal);
  }
  for (let vertex = 1; vertex < points.length - 1; vertex++) {
    indices.push(first, first + vertex, first + vertex + 1);
  }
}

const boxFaces = [
  [0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2],
  [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0],
];

function box(material, x0, x1, y0, y1, z0, z1) {
  const points = [
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
  ];
  for (const face of boxFaces) polygon(material, face.map(index => points[index]));
}

const axes = {
  front: (u, y, depth, plane) => [u, y, plane - depth],
  right: (u, y, depth, plane) => [plane - depth, y, u],
  back: (u, y, depth, plane) => [u, y, plane + depth],
  left: (u, y, depth, plane) => [plane + depth, y, u],
};

function wallPoint(side, plane, u, y, depth = 0) {
  return axes[side](u, y, depth, plane);
}

function wallFace(material, side, plane, u0, u1, y0, y1) {
  const points = [
    wallPoint(side, plane, u0, y0), wallPoint(side, plane, u1, y0),
    wallPoint(side, plane, u1, y1), wallPoint(side, plane, u0, y1),
  ];
  polygon(material, side === 'right' || side === 'back' ? points.reverse() : points);
}

function wallBox(material, side, plane, u0, u1, y0, y1, near, far) {
  const a = wallPoint(side, plane, u0, y0, near);
  const b = wallPoint(side, plane, u1, y1, far);
  box(material, Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[2], b[2]), Math.max(a[2], b[2]));
}

function opening(center, y, width = 1.18, height = 1.55, type = 'window') {
  return { u0: center - width / 2, u1: center + width / 2, y0: y, y1: y + height, type };
}

function windowDetails(side, plane, { u0, u1, y0, y1, type }, index) {
  const depth = 0.22;
  const center = (u0 + u1) / 2;
  const frame = type === 'louvre' ? 'louvre' : 'frame';
  wallBox('reveal', side, plane, u0, u1, y0 - 0.07, y0 + 0.025, -0.07, depth + 0.05);
  wallBox('reveal', side, plane, u0 - 0.06, u0 + 0.025, y0, y1, 0.013, depth + 0.05);
  wallBox('reveal', side, plane, u1 - 0.025, u1 + 0.06, y0, y1, 0.013, depth + 0.05);
  wallBox('reveal', side, plane, u0, u1, y1 - 0.025, y1 + 0.06, 0.013, depth + 0.05);
  wallBox(frame, side, plane, u0 + 0.02, u0 + 0.095, y0 + 0.025, y1 - 0.025, depth - 0.035, depth + 0.02);
  wallBox(frame, side, plane, u1 - 0.095, u1 - 0.02, y0 + 0.025, y1 - 0.025, depth - 0.035, depth + 0.02);
  wallBox(frame, side, plane, u0 + 0.088, u1 - 0.088, y0 + 0.025, y0 + 0.09, depth - 0.035, depth + 0.02);
  wallBox(frame, side, plane, u0 + 0.088, u1 - 0.088, y1 - 0.09, y1 - 0.025, depth - 0.035, depth + 0.02);

  if (type === 'louvre') {
    wallBox('charcoal', side, plane, u0 + 0.09, u1 - 0.09, y0 + 0.08, y1 - 0.08, depth + 0.016, depth + 0.05);
    for (let y = y0 + 0.14; y < y1 - 0.12; y += 0.13) {
      wallBox('louvre', side, plane, u0 + 0.09, u1 - 0.09, y, y + 0.028, depth - 0.02, depth + 0.016);
    }
    return;
  }

  const glass = ['glass', 'glassLight', 'glass', 'glassShade'][index % 4];
  wallBox(glass, side, plane, u0 + 0.088, center, y0 + 0.082, y1 - 0.082, depth + 0.008, depth + 0.03);
  wallBox(index % 3 === 0 ? 'glassLight' : 'glass', side, plane, center, u1 - 0.088, y0 + 0.082, y1 - 0.082, depth + 0.008, depth + 0.03);
  wallBox('frame', side, plane, center - 0.034, center + 0.034, y0 + 0.083, y1 - 0.083, depth - 0.036, depth + 0.013);
}

// Each band fills the wall around its openings and leaves actual recessed glazing.
function punchedWall(side, plane, u0, u1, y0, y1, openings = []) {
  const levels = [...new Set([y0, y1, ...openings.flatMap(item => [item.y0, item.y1])])].sort((a, b) => a - b);
  for (let level = 1; level < levels.length; level++) {
    const bottom = levels[level - 1];
    const top = levels[level];
    let start = u0;
    const band = openings.filter(item => item.y0 < top && item.y1 > bottom).sort((a, b) => a.u0 - b.u0);
    for (const item of band) {
      if (item.u0 > start) wallFace('plaster', side, plane, start, item.u0, bottom, top);
      start = item.u1;
    }
    if (start < u1) wallFace('plaster', side, plane, start, u1, bottom, top);
  }
  openings.forEach((item, index) => windowDetails(side, plane, item, index));
}

function roof(x0, x1, z0, z1, elevation) {
  box('roof', x0 + 0.08, x1 - 0.08, elevation - 0.13, elevation, z0 + 0.08, z1 - 0.08);
  roofEdge(x0, x1, z1 - 0.20, z1 + 0.035, elevation);
  roofEdge(x0, x1, z0 - 0.035, z0 + 0.20, elevation);
  roofEdge(x0 - 0.035, x0 + 0.20, z0 + 0.20, z1 - 0.20, elevation);
  roofEdge(x1 - 0.20, x1 + 0.035, z0 + 0.20, z1 - 0.20, elevation);
}

function roofEdge(x0, x1, z0, z1, elevation) {
  box('plaster', x0, x1, elevation - 0.055, elevation + 0.24, z0, z1);
  box('coping', x0 - 0.024, x1 + 0.024, elevation + 0.24, elevation + 0.315, z0 - 0.024, z1 + 0.024);
}

function plinth(side, plane, u0, u1) {
  wallBox('stone', side, plane, u0, u1, 0, 0.24, -0.04, 0.12);
}

function pipe(side, plane, u, y0, y1) {
  wallBox('coping', side, plane, u - 0.049, u + 0.049, y0, y1, -0.135, -0.044);
  for (let y = y0 + 0.7; y < y1 - 0.4; y += 2.7) {
    wallBox('charcoal', side, plane, u - 0.066, u + 0.066, y, y + 0.043, -0.145, 0);
  }
}

function frontFacade() {
  const z = 7.5;
  const height = 13.05;
  const openings = [6.7, 9.92].flatMap(y => [-0.1, 2.95, 6.05, 9.17, 12.85, 16.4].map(x => opening(x, y)));
  punchedWall('front', z, -31.4, 18.3, 4.65, height, openings);
  wallFace('plaster', 'front', z, -31.4, -2.7, 0, 4.65);
  wallFace('plaster', 'front', z, 12.02, 18.3, 0, 4.65);
  plinth('front', z, -31.4, -2.7);
  plinth('front', z, 12.02, 18.3);

  // Tall recessed panels on the industrial part of the courtyard facade.
  const panelLeft = -26.4;
  const panelRight = -10.0;
  wallBox('concrete', 'front', z, panelLeft - 0.4, panelRight + 0.32, 0.19, 7.6, -0.23, -0.01);
  wallBox('reveal', 'front', z, panelLeft, panelRight, 0.26, 7.12, -0.245, -0.228);
  const spacing = (panelRight - panelLeft) / 6;
  for (let index = 0; index < 6; index++) {
    const x = panelLeft + index * spacing;
    wallBox(index % 3 === 0 ? 'concrete' : 'reveal', 'front', z, x + 0.33, x + spacing - 0.23, 0.34, 7.08, -0.251, -0.244);
    wallBox('plaster', 'front', z, x - 0.16, x + 0.24, 0.16, 7.38, -0.56, -0.24);
  }
  wallBox('plaster', 'front', z, panelRight - 0.20, panelRight + 0.20, 0.16, 7.38, -0.56, -0.24);
  wallBox('plaster', 'front', z, panelLeft - 0.27, panelRight + 0.27, 7.10, 7.48, -0.58, -0.24);
  wallBox('concrete', 'front', z, panelLeft - 0.46, panelRight + 0.45, 7.48, 7.65, -0.55, -0.06);

  for (const [left, right] of [[-31.25, -26.8], [-9.55, -2.75]]) {
    wallBox('patchedPlaster', 'front', z, left, right, 4.73, 4.98, -0.07, 0.02);
    wallBox('concrete', 'front', z, left + 0.23, right - 0.21, 0.22, 4.66, -0.085, -0.004);
  }
  wallBox('reveal', 'front', z, -28.7, -27.37, 0.26, 4.63, -0.095, -0.086);
  wallBox('reveal', 'front', z, -6.6, -4.73, 0.26, 4.63, -0.095, -0.086);

  // End the squared bays at a recessed surface behind the visible columns.
  const bayLeft = -2.7;
  const bayRight = 12.02;
  wallBox('recess', 'front', z, bayLeft, bayRight, 0.01, 4.65, 3.2, 3.27);
  wallBox('concrete', 'front', z, bayLeft - 0.04, bayLeft + 0.49, 0, 4.65, 0, 3.21);
  wallBox('reveal', 'front', z, bayRight - 0.36, bayRight + 0.02, 0, 4.65, 0, 3.21);
  wallBox('reveal', 'front', z, bayLeft, bayRight, 4.49, 4.65, 0.015, 3.21);
  wallBox('concrete', 'front', z, 2.35, 2.96, 0, 4.57, 0.125, 0.73);
  wallBox('concrete', 'front', z, 8.53, 9.08, 0, 4.57, 0.38, 0.97);
  wallBox('charcoal', 'front', z, -0.46, 0.66, 0.10, 2.65, 3.14, 3.20);
  wallBox('shadow', 'front', z, 3.96, 8.88, 0.05, 2.98, 3.12, 3.20);
  wallBox('reveal', 'front', z, 6.35, 6.45, 0.05, 2.98, 3.105, 3.14);
  wallBox('walkway', 'front', z, bayLeft, bayRight, -0.015, 0.011, -1.7, 3.2);

  pipe('front', z, 13.95, 0.15, 12.98);
  pipe('front', z, -31.12, 0.15, 12.98);
  roof(-31.4, 18.3, -12.8, z, height);

  for (const [x, elevation] of [[-25, 0.62], [-17.2, 0.68], [-8.7, 0.77], [-4.3, 0.57]]) {
    box('coping', x, x + 0.77, height - 0.04, height + elevation, 2.85, 3.42);
    box('roof', x - 0.075, x + 0.84, height + elevation, height + elevation + 0.070, 2.78, 3.49);
  }

  punchedWall('left', -31.4, -12.8, z, 0, height);
  punchedWall('back', -12.8, -31.4, 6, 0, height);
  plinth('left', -31.4, -12.8, z);
  plinth('back', -12.8, -31.4, 6);
}

function frontDoor(plane) {
  const x = 26.84;
  wallBox('reveal', 'front', plane, x - 0.15, x + 1.19, 0, 2.57, -0.038, 0.10);
  wallBox('charcoal', 'front', plane, x, x + 1.04, 0.04, 2.43, -0.055, -0.04);
  wallBox('coping', 'front', plane, x + 0.22, x + 0.27, 0.99, 1.15, -0.096, -0.05);
  wallBox('concrete', 'front', plane, x - 0.26, x + 1.30, -0.01, 0.145, -0.53, -0.002);

  const widths = [x - 0.43, x + 1.44];
  const roofline = [[0, 2.93], [0.36, 2.9], [0.73, 2.76], [1.01, 2.5]];
  for (let step = 1; step < roofline.length; step++) {
    const [z0, y0] = roofline[step - 1];
    const [z1, y1] = roofline[step];
    const top = [[widths[0], y0, plane + z0], [widths[0], y1, plane + z1], [widths[1], y1, plane + z1], [widths[1], y0, plane + z0]];
    polygon('frame', top);
    polygon('reveal', top.map(([a, b, c]) => [a, b - 0.06, c]).reverse());
  }
}

function rightTower() {
  const x = 30.35;
  const z = 7.76;
  const height = 17.27;
  const towerSide = [1.3, 4.5, 7.7, 10.9, 14.2].map(y => opening(-3.13, y, 1.04, 1.43));
  towerSide.push(opening(4.87, 7.7, 1.04, 1.43), opening(4.87, 4.57, 0.91, 1.21, 'louvre'), opening(4.87, 14.2, 0.9, 1.13, 'louvre'));

  punchedWall('front', z, 18.3, x, 0, height);
  punchedWall('right', x, -5.7, z, 0, height, towerSide);
  punchedWall('left', 18.3, -5.7, 7.5, 13.05, height);
  punchedWall('left', 18.3, 7.5, z, 0, height);
  punchedWall('back', -5.7, 18.3, x, 13.7, height);
  punchedWall('back', -5.7, 30, x, 0, 13.7);
  plinth('front', z, 18.3, x);
  plinth('right', x, -5.7, z);
  roof(18.3, x, -5.7, z, height);
  frontDoor(z);
}

function rearVolumes() {
  const x = 30.0;
  const outerBack = -18.05;
  const wingHeight = 13.70;
  const bayHeight = 5.37;
  const u0 = -16.66;
  const u1 = -7.02;
  const openings = [6.7, 9.9].flatMap(y => [-14.95, -11.92, -8.67].map(z => opening(z, y, 1.16, 1.53)));

  punchedWall('right', x, outerBack, -5.7, bayHeight, wingHeight, openings);
  punchedWall('right', x, outerBack, u0, 0, bayHeight);
  punchedWall('right', x, u1, -5.7, 0, bayHeight);
  punchedWall('back', outerBack, 18.3, x, 0, wingHeight);
  punchedWall('left', 18.3, outerBack, -12.8, 10.97, wingHeight);
  punchedWall('left', 18.3, -12.8, -5.7, 13.05, wingHeight);
  wallBox('recess', 'right', x, u0, u1, 0.01, bayHeight, 3.04, 3.10);
  wallBox('reveal', 'right', x, u0, u1, bayHeight - 0.15, bayHeight, 0, 3.09);
  wallBox('reveal', 'right', x, u0 - 0.16, u0 + 0.06, 0, bayHeight, 0, 3.09);
  wallBox('reveal', 'right', x, u1 - 0.04, u1 + 0.12, 0, bayHeight, 0, 3.09);
  wallBox('concrete', 'right', x, -15.85, -15.31, 0, bayHeight - 0.04, 0.13, 0.56);
  wallBox('charcoal', 'right', x, -14.33, -10.18, 0.04, 3.51, 2.98, 3.05);
  wallBox('walkway', 'right', x, u0, u1, -0.015, 0.011, -2.68, 3.1);
  plinth('back', outerBack, 18.3, x);
  pipe('right', x, -16.95, 0.15, 13.63);
  pipe('right', x, -6.18, 0.15, 13.63);
  roof(18.3, x, outerBack, -5.7, wingHeight);

  const height = 10.97;
  punchedWall('back', outerBack, 6, 18.3, 0, height);
  punchedWall('left', 6, outerBack, -12.8, 0, height);
  punchedWall('back', -12.8, 6, 18.3, height, 13.05);
  plinth('back', outerBack, 6, 18.3);
  plinth('left', 6, outerBack, -12.8);
  roof(6, 18.3, outerBack, -12.8, height);
}

function lawnBed(x0, x1, z0, z1, corner = 0.4) {
  const outline = (y, inset) => [
    [x0 + corner, y, z0 + inset], [x0 + inset, y, z0 + corner],
    [x0 + inset, y, z1 - corner], [x0 + corner, y, z1 - inset],
    [x1 - corner, y, z1 - inset], [x1 - inset, y, z1 - corner],
    [x1 - inset, y, z0 + corner], [x1 - corner, y, z0 + inset],
  ];
  const bottom = outline(0, 0);
  const border = outline(0.13, 0);
  const grass = outline(0.135, 0.12);
  polygon('lawn', grass);
  for (let index = 0; index < border.length; index++) {
    const next = (index + 1) % border.length;
    polygon('kerb', [bottom[index], bottom[next], border[next], border[index]]);
    polygon('kerb', [border[index], border[next], grass[next], grass[index]]);
  }
}

function shrub(x, z, height, size, index) {
  const ring = Array.from({ length: 5 }, (_, i) => {
    const angle = (i / 5 + index * 0.052) * Math.PI * 2;
    return [x + Math.cos(angle) * size, 0.34, z + Math.sin(angle) * size * 0.84];
  });
  const top = [x + 0.07, height, z + 0.06];
  const base = [x, 0.13, z];
  for (let i = 0; i < ring.length; i++) {
    const next = ring[(i + 1) % ring.length];
    polygon((i + index) % 4 === 0 ? 'hedgeLight' : 'hedge', [ring[i], top, next]);
    polygon('hedgeDark', [ring[i], next, base]);
  }
}

function hedge(length, point) {
  for (let index = 0; index < length; index++) {
    const [x, z] = point(index);
    shrub(x, z, 0.59 + (index % 4) * 0.046, 0.47 + (index % 3) * 0.055, index);
  }
}

function site() {
  box('stone', -33.85, 34.05, -0.53, -0.10, -20.01, 15.62);
  box('walkway', -33.94, 34.14, -0.105, -0.055, -20.10, 15.71);
  box('pavement', -33.85, 34.05, -0.055, 0, -20.01, 15.62);
  box('walkway', -32.98, 32.87, -0.004, 0.009, 7.55, 10.02);
  box('walkway', 30.0, 33.02, -0.004, 0.009, -17.5, 10.02);
  box('walkway', -33.32, -31.4, -0.004, 0.009, -13.1, 15.62);
  box('walkway', -32.98, 33.02, -0.004, 0.009, 14.80, 15.62);

  lawnBed(-30.8, -3.33, 8.1, 9.75);
  lawnBed(12.40, 25.90, 8.28, 10.0);
  lawnBed(28.73, 32.50, 8.32, 9.88, 0.54);
  lawnBed(31.20, 32.65, -5.75, 7.96);
  lawnBed(17.25, 32.51, 12.17, 14.45, 0.91);
  hedge(32, i => [-30.18 + i * 0.84, 8.83 + (i % 3) * 0.10]);
  hedge(16, i => [12.93 + i * 0.81, 9.03 + (i % 3) * 0.10]);
  hedge(3, i => [29.11 + i * 0.88, 8.96]);
  hedge(16, i => [31.96 + (i % 3) * 0.08, -4.97 + i * 0.79]);
}

site();
frontFacade();
rightTower();
rearVolumes();

function serializeGlb() {
  const structure = {
    asset: { version: '2.0', generator: 'Cilyite Kulman model generator' },
    scene: 0,
    scenes: [{ name: 'Кульман, 1к4', nodes: [0] }],
    nodes: [{ name: 'Административный корпус', mesh: 0 }],
    meshes: [{ primitives: [] }],
    buffers: [],
    bufferViews: [],
    accessors: [],
    materials: [],
  };
  const chunks = [];
  let byteLength = 0;

  function accessor(data, componentType, type, target, limits = {}) {
    const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    const bufferView = structure.bufferViews.push({ buffer: 0, byteOffset: byteLength, byteLength: bytes.length, target }) - 1;
    const padding = (4 - (bytes.length % 4)) % 4;
    chunks.push(bytes, Buffer.alloc(padding));
    byteLength += bytes.length + padding;
    return structure.accessors.push({
      bufferView, componentType, type, count: data.length / (type === 'VEC3' ? 3 : 1), ...limits,
    }) - 1;
  }

  for (const [name, { positions, normals, indices }] of geometry) {
    const { color, roughness = 0.9 } = materials[name];
    const material = structure.materials.push({
      name, pbrMetallicRoughness: { baseColorFactor: [...color, 1], metallicFactor: 0, roughnessFactor: roughness },
    }) - 1;
    const positionData = Float32Array.from(positions);
    const limits = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
    positionData.forEach((value, index) => {
      const axis = index % 3;
      limits.min[axis] = Math.min(limits.min[axis], value);
      limits.max[axis] = Math.max(limits.max[axis], value);
    });
    if (positionData.length / 3 > 65536) throw new Error(`16-bit index limit exceeded for ${name}`);
    structure.meshes[0].primitives.push({
      attributes: {
        POSITION: accessor(positionData, 5126, 'VEC3', 34962, limits),
        NORMAL: accessor(Float32Array.from(normals), 5126, 'VEC3', 34962),
      },
      indices: accessor(Uint16Array.from(indices), 5123, 'SCALAR', 34963),
      material,
    });
  }

  structure.buffers.push({ byteLength });
  const json = Buffer.from(JSON.stringify(structure));
  const paddedJson = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  const header = Buffer.alloc(20);
  header.write('glTF', 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(header.length + paddedJson.length + 8 + byteLength, 8);
  header.writeUInt32LE(paddedJson.length, 12);
  header.write('JSON', 16);
  const binaryHeader = Buffer.alloc(8);
  binaryHeader.writeUInt32LE(byteLength, 0);
  binaryHeader.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([header, paddedJson, binaryHeader, ...chunks]);
}

const model = serializeGlb();
await mkdir(dirname(destination), { recursive: true });
await writeFile(destination, model);
console.log(`Kulman GLB written (${model.length.toLocaleString('en')} bytes).`);
