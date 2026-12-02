import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import firstFloor from './kulman-layout/floor-1.mjs';
import secondFloor from './kulman-layout/floor-2.mjs';
import thirdFloor from './kulman-layout/floor-3.mjs';
import fourthFloor from './kulman-layout/floor-4.mjs';
import fifthFloor from './kulman-layout/floor-5.mjs';
import staircases from './kulman-layout/staircases.mjs';

// Контуры и основные узлы вручную сняты с пяти переданных JPEG:
// _File_1 этаж 17.11.2026.pdf__File_.jpg … _File_5 этаж 17.11.2026.pdf__File_.jpg.
// Совмещение выполнено по правым углам и повторяющимся лестнично-лифтовым узлам.
// Пятый лист приведён к масштабу остальных по тем же ориентирам.
// Высоты, зазоры между этажами и глубина показанных перегородок условные.
const media = new URL('../public/media/kulman/', import.meta.url);
const labelData = JSON.parse(await readFile(new URL('../content/kulman-plan-labels.json', import.meta.url), 'utf8'));
const detailedLayouts = [firstFloor, secondFloor, thirdFloor, fourthFloor, fifthFloor];

const floors = [
  {
    number: 1,
    origin: [7, 298],
    scale: 1000 / 1010,
    height: 1.57,
    outlines: [
      [[7, 298], [133, 298], [133, 365], [75, 365], [75, 425], [7, 425]],
      [[283, 298], [712, 298], [712, 401], [283, 401]],
      [[832, 298], [1017, 298], [1017, 402], [982, 402], [982, 428], [958, 428], [958, 402], [923, 402], [923, 425], [897, 425], [897, 402], [832, 402], [832, 368], [812, 368], [812, 331], [832, 331]],
    ],
    posts: [[126, 421], [216, 302], [271, 302], [216, 362], [271, 362], [216, 421], [271, 421], [616, 421], [675, 421], [692, 421], [742, 421], [801, 421], [861, 421], [1011, 421]],
  },
  {
    number: 2,
    origin: [5, 310],
    scale: 1000 / 1002,
    height: 6.67,
    outlines: [
      [[5, 310], [130, 310], [130, 378], [75, 378], [75, 436], [5, 436]],
      [[279, 310], [704, 310], [704, 413], [279, 413]],
      [[823, 310], [1007, 310], [1007, 416], [823, 416]],
    ],
    posts: [[124, 431], [213, 314], [267, 314], [213, 373], [267, 373], [213, 433], [267, 433], [733, 433], [793, 433], [852, 433]],
  },
  {
    number: 3,
    origin: [6, 244],
    scale: 1,
    height: 11.77,
    outlines: [[[6, 244], [703, 244], [703, 347], [822, 347], [822, 244], [1006, 244], [1006, 511], [6, 511]]],
  },
  {
    number: 4,
    origin: [5, 209],
    scale: 1000 / 987,
    height: 16.87,
    outlines: [[[5, 209], [692, 209], [692, 313], [810, 313], [810, 209], [992, 209], [992, 475], [198, 475], [198, 543], [118, 543], [118, 453], [132, 453], [132, 419], [5, 419]]],
  },
  {
    number: 5,
    origin: [802 - 1000 / 0.504, 118],
    scale: 0.504,
    height: 21.97,
    outlines: [[[218, 334], [415, 334], [415, 118], [802, 118], [802, 650], [218, 650]]],
  },
];

const materials = {
  edgeLight: { color: [0.80, 0.79, 0.74], roughness: 0.61 },
  edgeDark: { color: [0.25, 0.29, 0.33], roughness: 0.72 },
  underside: { color: [0.12, 0.15, 0.18], roughness: 0.84 },
  lowWall: { color: [0.50, 0.47, 0.42], roughness: 0.9 },
  wallCap: { color: [0.76, 0.73, 0.67], roughness: 0.79 },
  partition: { color: [0.19, 0.39, 0.43], roughness: 0.72 },
  partitionCap: { color: [0.42, 0.67, 0.71], roughness: 0.68 },
  stairSide: { color: [0.22, 0.33, 0.43], roughness: 0.65, metallic: 0.13 },
  stairRiser: { color: [0.31, 0.47, 0.56], roughness: 0.66 },
  stairTread: { color: [0.52, 0.66, 0.73], roughness: 0.69 },
  stairNosing: { color: [0.70, 0.79, 0.82], roughness: 0.60, metallic: 0.13 },
  entranceRiser: { color: [0.46, 0.47, 0.46], roughness: 0.83 },
  plinthTop: { color: [0.043, 0.059, 0.074], roughness: 0.68 },
  plinthSide: { color: [0.035, 0.048, 0.064], roughness: 0.68 },
  plinthBevel: { color: [0.17, 0.22, 0.27], roughness: 0.55, metallic: 0.12 },
  plinthLine: { color: [0.25, 0.32, 0.38], roughness: 0.45, metallic: 0.38 },
  guide: { color: [0.23, 0.29, 0.35], roughness: 0.52, metallic: 0.35 },
  rivet: { color: [0.37, 0.46, 0.52], roughness: 0.48, metallic: 0.31 },
};

const planTextures = new Map();
const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function planLabelOverlay({ width, height, crop, labels }) {
  const marks = labels.map(({ text, x, y, width: labelWidth, size, maskHeight }) => {
    const lines = text.split('\n');
    const fontSize = Math.min(size, (labelWidth - 5) / (Math.max(...lines.map(line => line.length)) * 0.62));
    const lineHeight = fontSize * 1.16;
    const height = maskHeight ?? Math.ceil(lines.length * lineHeight + 4);
    const left = x - crop[0];
    const center = y - crop[1];
    const lettering = lines.map((line, index) => {
      const top = center + (index - (lines.length - 1) / 2) * lineHeight;
      return `<text x="${left}" y="${top}">${escapeText(line)}</text>`;
    }).join('');
    return `<rect x="${left - labelWidth / 2}" y="${center - height / 2}" width="${labelWidth}" height="${height}" rx="1" fill="#f4f0e8"/><g font-size="${fontSize}">${lettering}</g>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}" fill="#182f41" font-family="Arial, sans-serif" font-weight="600" text-anchor="middle" dominant-baseline="central">${marks}</svg>`);
}

for (const floor of floors) {
  const { number } = floor;
  materials[`floor-accent-${number}`] = { color: [0.40, 0.45, 0.49], roughness: 0.59, metallic: 0.05 };
  const planMaterial = `floor-plan-${number}`;
  materials[planMaterial] = { color: [1, 1, 1], roughness: 0.96 };
  const planFile = fileURLToPath(new URL(`plans/floor-${number}.webp`, media));
  const { data: pixels, info } = await sharp(planFile).removeAlpha().raw().toBuffer({ resolveWithObject: true });

  // Keep the source linework at its original coordinates and tone down the paper for 3D lighting.
  for (let offset = 0; offset < pixels.length; offset += 3) {
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    const cyan = Math.max(0, Math.min(green, blue) - red);
    const paper = 43 + (red * 0.24 + green * 0.60 + blue * 0.16) * 0.79;
    pixels[offset] = Math.max(0, paper + 3 - cyan * 0.47);
    pixels[offset + 1] = Math.min(255, paper + cyan * 0.08);
    pixels[offset + 2] = Math.min(255, paper - 5 + cyan * 0.12);
  }
  const labels = labelData.floors.find(item => item.floor === number);
  if (labels?.width !== info.width || labels?.height !== info.height) throw new Error(`Label crop differs from the floor ${number} texture`);
  const jpeg = await sharp(pixels, { raw: info }).resize(info.width * 2, info.height * 2)
    .composite([{ input: planLabelOverlay(labels) }]).jpeg({ quality: 85, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  planTextures.set(planMaterial, { floor, jpeg, crop: labels.crop, width: info.width, height: info.height });
  floor.planMaterial = planMaterial;
}

const geometry = new Map();
const unit = 0.062;

function nativePoint(floor, [x, y]) {
  return [((x - floor.origin[0]) * floor.scale - 500) * unit, ((y - floor.origin[1]) * floor.scale - 151) * unit];
}

function texturePoint({ floor, crop, width, height }, [x, , z]) {
  const sourceX = (x / unit + 500) / floor.scale + floor.origin[0];
  const sourceY = (z / unit + 151) / floor.scale + floor.origin[1];
  return [(sourceX - crop[0]) / width, (sourceY - crop[1]) / height];
}

function addFace(material, points) {
  if (!geometry.has(material)) geometry.set(material, { positions: [], normals: [], indices: [], texcoords: [] });
  const { positions, normals, indices, texcoords } = geometry.get(material);
  const texture = planTextures.get(material);
  const [a, b, c] = points;
  const ab = b.map((coordinate, axis) => coordinate - a[axis]);
  const ac = c.map((coordinate, axis) => coordinate - a[axis]);
  const cross = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
  const length = Math.hypot(...cross);
  if (length < 1e-8) return;
  const normal = cross.map(value => value / length);
  const index = positions.length / 3;
  for (const point of points) {
    positions.push(...point);
    normals.push(...normal);
    if (texture) texcoords.push(...texturePoint(texture, point));
  }
  for (let offset = 1; offset < points.length - 1; offset++) indices.push(index, index + offset, index + offset + 1);
}

function turn(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function inside(a, b, c, point) {
  return turn(a, b, point) >= 0 && turn(b, c, point) >= 0 && turn(c, a, point) >= 0;
}

function triangles(points) {
  const remaining = Array.from({ length: points.length }, (_, index) => index);
  const result = [];
  while (remaining.length > 3) {
    const ear = remaining.findIndex((middle, index) => {
      const previous = remaining.at(index - 1);
      const next = remaining[(index + 1) % remaining.length];
      const [a, b, c] = [previous, middle, next].map(vertex => points[vertex]);
      return turn(a, b, c) > 0 && !remaining.some(vertex => vertex !== previous && vertex !== middle && vertex !== next && inside(a, b, c, points[vertex]));
    });
    if (ear < 0) throw new Error('Unable to triangulate the floor outline');
    result.push([remaining.at(ear - 1), remaining[ear], remaining[(ear + 1) % remaining.length]]);
    remaining.splice(ear, 1);
  }
  return [...result, remaining];
}

function inward(a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  return [-dz / length, dx / length];
}

function inset(points, width) {
  return points.map((point, index) => {
    const a = inward(points.at(index - 1), point);
    const b = inward(point, points[(index + 1) % points.length]);
    const amount = width / (1 + a[0] * b[0] + a[1] * b[1]);
    return [point[0] + (a[0] + b[0]) * amount, point[1] + (a[1] + b[1]) * amount];
  });
}

function contains(points, [x, z]) {
  return points.reduce((within, [aX, aZ], i) => {
    const [bX, bZ] = points[(i + 1) % points.length];
    return (aZ > z) !== (bZ > z) && x < (bX - aX) * (z - aZ) / (bZ - aZ) + aX ? !within : within;
  }, false);
}

function withHeight([x, z], y) {
  return [x, y, z];
}

function cap(points, y, material, top = true) {
  for (const triangle of triangles(points)) {
    const vertices = triangle.map(index => withHeight(points[index], y));
    addFace(material, top ? vertices.reverse() : vertices);
  }
}

function band(lower, lowerY, upper, upperY, material) {
  lower.forEach((point, index) => {
    const next = (index + 1) % lower.length;
    addFace(material, [withHeight(point, lowerY), withHeight(upper[index], upperY), withHeight(upper[next], upperY), withHeight(lower[next], lowerY)]);
  });
}

function plateCap(outline, y, material, top, openings) {
  if (openings.length === 0) {
    cap(outline, y, material, top);
    return;
  }
  // Orthogonal outlines and rectangular clearances share the same drawing axes.
  const rows = [...new Set([...outline.map(point => point[1]), ...openings.flatMap(rect => [rect[1], rect[3]])])].sort((a, b) => a - b);
  for (let row = 1; row < rows.length; row++) {
    const z0 = rows[row - 1];
    const z1 = rows[row];
    const middle = (z0 + z1) / 2;
    const limits = outline.flatMap(([x, z], index) => {
      const [, endZ] = outline[(index + 1) % outline.length];
      return middle > Math.min(z, endZ) && middle < Math.max(z, endZ) ? [x] : [];
    }).sort((a, b) => a - b);
    const holes = openings.filter(([, start, , end]) => middle > start && middle < end);
    for (let index = 0; index < limits.length; index += 2) {
      const solid = subtractIntervals(limits[index], limits[index + 1], holes.map(([left, , right]) => [left, right]));
      for (const [left, right] of solid) cap(outlineRectangle(left, z0, right, z1), y, material, top);
    }
  }
}

function subtractIntervals(start, end, gaps) {
  const intervals = [];
  let cursor = start;
  for (const [left, right] of [...gaps].sort((a, b) => a[0] - b[0])) {
    if (left > cursor && left < end) intervals.push([cursor, left]);
    if (left < end) cursor = Math.max(cursor, right);
  }
  if (cursor < end) intervals.push([cursor, end]);
  return intervals;
}

function slab(outline, { height, number, planMaterial }, openings) {
  const edge = inset(outline, 0.083);
  const lip = inset(outline, 0.147);
  plateCap(lip, height, planMaterial, true, openings);
  band(outline, height - 0.115, lip, height, 'edgeLight');
  band(outline, height - 0.345, outline, height - 0.115, `floor-accent-${number}`);
  band(outline, height - 0.52, outline, height - 0.345, 'edgeDark');
  band(edge, height - 0.598, outline, height - 0.52, 'underside');
  plateCap(edge, height - 0.598, 'underside', false, openings);
  for (const opening of openings) {
    const rim = outlineRectangle(...opening).reverse();
    band(rim, height - 0.598, rim, height, 'stairSide');
  }
}

function outlineRectangle(x0, z0, x1, z1, bevel = 0) {
  return bevel ? [[x0 + bevel, z0], [x1 - bevel, z0], [x1, z0 + bevel], [x1, z1 - bevel], [x1 - bevel, z1], [x0 + bevel, z1], [x0, z1 - bevel], [x0, z0 + bevel]]
    : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

function prism(outline, height, depth, material, top = material) {
  cap(outline, height + depth, top);
  band(outline, height, outline, height + depth, material);
}

function line(points, y, width, height, material, top = material) {
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1];
    const end = points[index];
    const n = inward(start, end).map(coordinate => coordinate * width / 2);
    const shape = [
      [start[0] - n[0], start[1] - n[1]], [end[0] - n[0], end[1] - n[1]],
      [end[0] + n[0], end[1] + n[1]], [start[0] + n[0], start[1] + n[1]],
    ];
    prism(shape, y, height, material, top);
  }
}

function flight(start, end, lower, upper, width, steps, { body, tread, trim, solid = false }) {
  const n = inward(start, end).map(coordinate => coordinate * width / 2);
  const point = step => start.map((coordinate, axis) => coordinate + (end[axis] - coordinate) * step / steps);
  const section = (a, b) => [
    [a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]],
    [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]],
  ];
  const rise = (upper - lower) / steps;
  for (let step = 0; step < steps; step++) {
    const top = lower + (step + 1) * rise;
    const bottom = solid ? lower - 0.02 : top - rise - 0.085;
    const shape = section(point(step), point(step + 1));
    prism(shape, bottom, top - bottom, body, tread);
    if (!solid) cap(shape, bottom, body, false);
    if (trim) cap(section(point(step), point(step + 0.16)), top + 0.008, trim);
  }
}

function entranceSteps(floor) {
  const left = nativePoint(floor, [434, 401]);
  const right = nativePoint(floor, [565, 423]);
  const x = (left[0] + right[0]) / 2;
  flight([x, right[1]], [x, left[1] - 0.147], floor.height - 1.11, floor.height, right[0] - left[0], 5, {
    body: 'entranceRiser', tread: 'edgeLight', solid: true,
  });
}

function makeConnection(lower, upper, direction) {
  const [lo, hi] = [lower, upper].map(({ floor, bounds: [left, top, right, bottom] }) => [
    nativePoint(floor, [left, top]), nativePoint(floor, [right, bottom]),
  ]);
  const min = lo[0].map((value, axis) => Math.max(value, hi[0][axis]) + 0.09);
  const max = lo[1].map((value, axis) => Math.min(value, hi[1][axis]) - 0.09);
  const run = direction === 'x' ? 0 : 1;
  const across = 1 - run;
  const length = max[run] - min[run];
  const stepWidth = (max[across] - min[across] - 0.11) / 2;
  if (length < 0.9 || stepWidth < 0.35) throw new Error('Registered stair enclosures do not overlap');
  const from = min[run] + 0.25;
  const turn = max[run] - Math.min(0.65, length * 0.24);
  const coord = (a, b) => direction === 'x' ? [a, b] : [b, a];
  const first = min[across] + stepWidth / 2;
  const second = max[across] - stepWidth / 2;
  return {
    lower: lower.floor.height,
    upper: upper.floor.height,
    startOne: coord(from, first),
    endOne: coord(turn, first),
    startTwo: coord(turn, second),
    endTwo: coord(from, second),
    width: stepWidth,
    landing: [...coord(turn, min[across]), ...coord(max[run], max[across])],
    opening: [...coord(from + 0.015, second - stepWidth / 2 - 0.035), ...coord(turn + 0.035, second + stepWidth / 2 + 0.035)],
  };
}

const stairOpenings = new Map();
const connections = staircases.flatMap(staircase => staircase.levels.slice(1).map(([number, bounds], index) => {
  const [lowerNumber, lowerBounds] = staircase.levels[index];
  const connection = makeConnection({ floor: floors[lowerNumber - 1], bounds: lowerBounds }, { floor: floors[number - 1], bounds }, staircase.direction);
  if (!stairOpenings.has(number)) stairOpenings.set(number, []);
  stairOpenings.get(number).push(connection.opening);
  return connection;
}));

function stairConnection({ lower, upper, startOne, endOne, startTwo, endTwo, width, landing }) {
  const middle = (lower + upper) / 2;
  const finish = { body: 'stairRiser', tread: 'stairTread', trim: 'stairNosing' };
  flight(startOne, endOne, lower, middle, width, 8, finish);
  flight(startTwo, endTwo, middle, upper, width, 8, finish);
  prism(outlineRectangle(...landing), middle - 0.15, 0.15, 'stairSide', 'stairTread');
}

function perimeter(outline, y, frontDoors) {
  const outside = inset(outline, 0.26);
  const inside = inset(outline, 0.43);
  const top = y + 0.48;
  if (frontDoors.length === 0) {
    band(outside, y, outside, top, 'lowWall');
    band([...inside].reverse(), y, [...inside].reverse(), top, 'lowWall');
    band(outside, top, inside, top, 'wallCap');
    return;
  }
  outside.forEach((point, index) => {
    const next = (index + 1) % outside.length;
    const front = index === 2;
    const ranges = front ? subtractIntervals(outside[next][0], point[0], frontDoors) : [[0, 1]];
    for (const [start, end] of ranges) {
      const outerA = front ? [end, point[1]] : point;
      const outerB = front ? [start, outside[next][1]] : outside[next];
      const innerA = front ? [Math.min(end, inside[index][0]), inside[index][1]] : inside[index];
      const innerB = front ? [Math.max(start, inside[next][0]), inside[next][1]] : inside[next];
      addFace('lowWall', [withHeight(outerA, y), withHeight(outerA, top), withHeight(outerB, top), withHeight(outerB, y)]);
      addFace('lowWall', [withHeight(innerB, y), withHeight(innerB, top), withHeight(innerA, top), withHeight(innerA, y)]);
      addFace('wallCap', [withHeight(outerA, top), withHeight(innerA, top), withHeight(innerB, top), withHeight(outerB, top)]);
      if (front && end < point[0]) addFace('lowWall', [withHeight(innerA, y), withHeight(innerA, top), withHeight(outerA, top), withHeight(outerA, y)]);
      if (front && start > outside[next][0]) addFace('lowWall', [withHeight(outerB, y), withHeight(outerB, top), withHeight(innerB, top), withHeight(innerB, y)]);
    }
  });
}

function post(floor, point) {
  const [x, z] = nativePoint(floor, point);
  const foot = outlineRectangle(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.035);
  const pier = outlineRectangle(x - 0.10, z - 0.10, x + 0.10, z + 0.10, 0.025);
  prism(foot, floor.height - 0.39, 0.085, 'edgeDark');
  prism(pier, floor.height - 0.305, 0.8, 'lowWall', 'wallCap');
}

function buildFloor(floor, openings = []) {
  let openingCount = 0;
  for (const [index, raw] of floor.outlines.entries()) {
    const outline = raw.map(point => nativePoint(floor, point));
    const enclosed = openings.filter(opening => contains(outline, [opening[0], opening[1]]) && contains(outline, [opening[2], opening[3]]));
    openingCount += enclosed.length;
    const isVestibule = floor.number === 1 && index === 1;
    const doors = isVestibule ? [[471, 484], [509, 524]].map(gap => gap.map(x => nativePoint(floor, [x, 401])[0])) : [];
    slab(outline, floor, enclosed);
    perimeter(outline, floor.height, doors);
    if (isVestibule) entranceSteps(floor);
  }
  if (openingCount !== openings.length) throw new Error(`A stair aperture leaves the floor ${floor.number} outline`);
  const { walls, partitions } = detailedLayouts[floor.number - 1];
  for (const raw of walls) line(raw.map(point => nativePoint(floor, point)), floor.height, 0.17, 0.79, 'lowWall', 'wallCap');
  for (const raw of partitions) line(raw.map(point => nativePoint(floor, point)), floor.height, 0.11, 0.53, 'partition', 'partitionCap');
  for (const point of floor.posts ?? []) post(floor, point);
}

function round(x, z, radius, sides) {
  return Array.from({ length: sides }, (_, index) => {
    const angle = Math.PI * 2 * index / sides;
    return [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius];
  });
}

function displayBase() {
  const outline = outlineRectangle(-33.7, -11.2, 33.7, 13.8, 0.47);
  const broad = inset(outline, 0.09);
  const top = inset(outline, 0.27);
  band(broad, -0.42, outline, -0.32, 'plinthBevel');
  band(outline, -0.32, outline, 0, 'plinthSide');
  band(outline, 0, outline, 0.047, 'plinthLine');
  band(outline, 0.047, outline, 0.27, 'plinthSide');
  band(outline, 0.27, top, 0.44, 'plinthBevel');
  cap(top, 0.44, 'plinthTop');
  cap(broad, -0.42, 'plinthSide', false);

  const lineZ = 12.5;
  line([[-30.83, lineZ], [30.83, lineZ]], 0.443, 0.048, 0.008, 'guide');
  for (const sign of [-1, 1]) {
    const x = 30.83 * sign;
    line([[x, -10.0], [x, lineZ]], 0.443, 0.048, 0.008, 'guide');
    for (const z of [-10.0, lineZ]) prism(round(x, z, 0.16, 12), 0.442, 0.02, 'rivet');
  }

  const leftHeight = floors[3].height + 0.58;
  const rightHeight = floors[4].height + 0.55;
  for (const [x, z, height] of [[-31.55, -9.95, leftHeight], [31.55, -9.95, rightHeight]]) {
    prism(round(x, z, 0.24, 12), 0.443, 0.087, 'plinthBevel');
    prism(round(x, z, 0.066, 8), 0.53, height, 'guide');
    for (const floor of floors.filter(item => item.height < height)) {
      prism(round(x, z, 0.099, 8), floor.height - 0.13, 0.095, 'rivet');
    }
  }
}

function encode(name, center = false) {
  const header = {
    asset: { version: '2.0', generator: 'Cilyite Kulman floor stack generator' },
    extras: { documentation: 'Чертежи от 17.11.2026 совмещены с поверхностями этажей. Стены и совпадающие лестничные узлы показаны объёмно. Высоты, зазоры и шаг лестниц условны.' },
    scene: 0,
    scenes: [{ name, nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [] }],
    materials: [],
    images: [],
    textures: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  };
  let length = 0;
  const chunks = [];

  function writeBuffer(buffer, target) {
    const view = { buffer: 0, byteLength: buffer.length, byteOffset: length };
    if (target) view.target = target;
    const bufferView = header.bufferViews.push(view) - 1;
    const padding = (4 - (buffer.length % 4)) % 4;
    length += buffer.length + padding;
    chunks.push(buffer, Buffer.alloc(padding));
    return bufferView;
  }

  function accessor(data, componentType, type, target, limits = {}) {
    const bufferView = writeBuffer(Buffer.from(data.buffer, data.byteOffset, data.byteLength), target);
    const components = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type];
    return header.accessors.push({ bufferView, componentType, type, count: data.length / components, ...limits }) - 1;
  }

  const sceneMin = [Infinity, Infinity, Infinity];
  const sceneMax = [-Infinity, -Infinity, -Infinity];
  for (const [name, { positions, normals, indices, texcoords }] of geometry) {
    const { color, roughness, metallic = 0 } = materials[name];
    const pbrMetallicRoughness = { baseColorFactor: [...color, 1], roughnessFactor: roughness, metallicFactor: metallic };
    const texture = planTextures.get(name);
    if (texture) {
      const source = header.images.push({ mimeType: 'image/jpeg', bufferView: writeBuffer(texture.jpeg) }) - 1;
      pbrMetallicRoughness.baseColorTexture = { index: header.textures.push({ source }) - 1 };
    }
    const material = header.materials.push({ name, pbrMetallicRoughness }) - 1;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    const position = Float32Array.from(positions);
    position.forEach((value, index) => {
      const axis = index % 3;
      min[axis] = Math.min(min[axis], value);
      max[axis] = Math.max(max[axis], value);
    });
    if (position.length / 3 > 65536) throw new Error(`16-bit index limit exceeded for ${name}`);
    const attributes = {
      POSITION: accessor(position, 5126, 'VEC3', 34962, { min, max }),
      NORMAL: accessor(Float32Array.from(normals), 5126, 'VEC3', 34962),
    };
    if (texture) attributes.TEXCOORD_0 = accessor(Float32Array.from(texcoords), 5126, 'VEC2', 34962);
    header.meshes[0].primitives.push({
      attributes,
      indices: accessor(Uint16Array.from(indices), 5123, 'SCALAR', 34963),
      material,
    });
    for (const axis of [0, 2]) {
      sceneMin[axis] = Math.min(sceneMin[axis], min[axis]);
      sceneMax[axis] = Math.max(sceneMax[axis], max[axis]);
    }
  }

  if (center) header.nodes[0].translation = [-(sceneMin[0] + sceneMax[0]) / 2, 0, -(sceneMin[2] + sceneMax[2]) / 2];
  header.buffers.push({ byteLength: length });
  const json = Buffer.from(JSON.stringify(header));
  const jsonPadding = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20);
  const fileHeader = Buffer.alloc(20);
  fileHeader.write('glTF', 0);
  fileHeader.writeUInt32LE(2, 4);
  fileHeader.writeUInt32LE(28 + json.length + jsonPadding.length + length, 8);
  fileHeader.writeUInt32LE(json.length + jsonPadding.length, 12);
  fileHeader.write('JSON', 16);
  const binaryHeader = Buffer.alloc(8);
  binaryHeader.writeUInt32LE(length, 0);
  binaryHeader.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([fileHeader, json, jsonPadding, binaryHeader, ...chunks]);
}

async function writeModel(file, name, center) {
  const destination = fileURLToPath(new URL(file, media));
  const glb = encode(name, center);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, glb);
  console.log(`${file} — ${glb.length.toLocaleString('en')} bytes`);
}

displayBase();
for (const floor of floors) buildFloor(floor, stairOpenings.get(floor.number));
for (const connection of connections) stairConnection(connection);
await writeModel('kulman-floor-stack-v3.glb', 'Этажи Кульман, 1к4');

for (const floor of floors) {
  geometry.clear();
  buildFloor({ ...floor, height: 0.72 });
  await writeModel(`plans/floor-${floor.number}-3d.glb`, `${floor.number}-й этаж Кульман, 1к4`, true);
}
