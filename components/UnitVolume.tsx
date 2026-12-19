'use client';

import {useEffect, useRef, useState} from 'react';
import styles from './UnitVolume.module.css';

type Point = [number, number];
type Opening = [number, number, 'glass' | 'door'];
type Wall = [Point, Point, ...Opening[]];
type Room = {
  walls: Wall[];
  columns: Point[];
  height?: number;
  angle: number;
};

// Coordinates follow the top-left origin of the passport plans. Openings are
// measured along a wall, from left to right or from top to bottom.
const rooms: Record<number, Room> = {
  588: {
    angle: 28,
    walls: [
      [[0, 0], [5.12, 0]],
      [[5.12, 0], [5.12, 6.68], [3.58, 4.63, 'door']],
      [[0, 6.68], [5.12, 6.68]],
      [[0, 0], [0, 6.68], [1.4, 6.66, 'glass']],
    ],
    columns: [[0.3, 0], [5.36, 0]],
  },
  590: {
    angle: 28,
    walls: [
      [[0, -0.55], [0.45, -0.55]],
      [[0.45, -0.55], [0.45, 0]],
      [[0.45, 0], [5.1, 0]],
      [[5.1, 0], [5.1, 6.23], [2.5, 3.54, 'door']],
      [[0, 6.23], [5.1, 6.23]],
      [[0, -0.55], [0, 6.23], [0, 4.72, 'glass']],
    ],
    columns: [[0.67, 0.04], [0.33, 6.23], [5.34, 6.23]],
  },
  593: {
    angle: 205,
    walls: [
      [[0, 0], [13.11, 0], [0.45, 1.96, 'door']],
      [[13.11, 0], [13.11, 10], [0.78, 2.9, 'glass'], [4.1, 9.46, 'glass']],
      [[0, 10], [13.11, 10], [0.7, 6.07, 'glass'], [7.28, 12.51, 'glass']],
      [[0, 0], [0, 10]],
    ],
    columns: [[0.22, 0.36], [-0.23, 4.7], [-0.22, 9.7], [7.75, 4.7], [7.75, 9.7], [12.82, 4.7], [12.82, 9.7]],
  },
  594: {
    angle: 205, height: 3.29,
    walls: [
      [[0, 0], [7.88, 0], [3.03, 4.48, 'door']],
      [[7.88, 0], [7.88, 9.97]],
      [[0, 9.97], [7.88, 9.97], [0.03, 0.92, 'glass'], [2.2, 7.52, 'glass']],
      [[0, 0], [0, 9.97]],
    ],
    columns: [[-0.18, 4.94], [7.65, 4.94], [-0.2, 9.7], [7.65, 9.7]],
  },
};

function draw(canvas: HTMLCanvasElement, room: Room, rotation: number) {
  const context = canvas.getContext('2d');
  if (!context || !canvas.clientWidth) return;
  const ctx = context;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * density;
  canvas.height = canvas.clientHeight * density;
  const angle = (room.angle + rotation * 45) * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rise = 0.69;
  const tilt = Math.sqrt(1 - rise ** 2);
  const height = room.height ?? 3.2;
  const depth = ([x, y]: Point) => x * sin + y * cos;
  const project = ([x, y]: Point, z: number): Point => [x * cos - y * sin, depth([x, y]) * tilt - z * rise];
  const vertices = room.walls.flatMap(([a, b]) => [a, b]);
  const corners = vertices.flatMap(p => [project(p, height), project(p, -0.25)]);
  const xs = corners.map(p => p[0]);
  const ys = corners.map(p => p[1]);
  const ox = (Math.min(...xs) + Math.max(...xs)) / 2;
  const oy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(canvas.width / (Math.max(...xs) - Math.min(...xs) + 1.5),
    canvas.height / (Math.max(...ys) - Math.min(...ys) + 1.1));
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 - ox * scale, canvas.height / 2 - oy * scale);

  function face(points: Point[], fill: string | CanvasGradient) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function box(x: number, y: number, width: number, length: number, bottom: number, top: number, glass = false) {
    const frontX = sin > 0 ? x + width : x;
    const frontY = cos > 0 ? y + length : y;
    const side = (a: Point, b: Point, light: string, dark: string) => {
      const high = project(a, top);
      const low = project(a, bottom);
      const gradient = ctx.createLinearGradient(0, high[1], 0, low[1]);
      gradient.addColorStop(0, glass ? '#a4c4ce' : light);
      gradient.addColorStop(1, glass ? '#e5f1ee' : dark);
      face([high, project(b, top), project(b, bottom), low], gradient);
    };
    side([x, frontY], [x + width, frontY], '#f2eadc', '#d2c3ad');
    side([frontX, y], [frontX, y + length], '#d7cdbb', '#a89c87');
    face([project([x, y], top), project([x + width, y], top),
      project([x + width, y + length], top), project([x, y + length], top)], glass ? '#e0edeb' : '#fffaf0');
  }

  // A cutaway shows the far walls at full height and the two near walls at sill level.
  const walls = room.walls.map(([a, b, ...openings]) => {
    const horizontal = a[1] === b[1];
    const start = horizontal ? a[0] : a[1];
    const end = horizontal ? b[0] : b[1];
    const front = horizontal ? (a[1] > 0) === (cos > 0) : (a[0] > 0) === (sin > 0);
    return {a, b, horizontal, front, openings, start, end};
  });
  const maxX = Math.max(...vertices.map(p => p[0]));
  const maxY = Math.max(...vertices.map(p => p[1]));
  if (room.walls[0][0][1] < 0) box(0, -0.55, 0.45, 0.55, -0.22, 0);
  box(0, 0, maxX, maxY, -0.22, 0);
  ctx.save();
  ctx.transform(cos, sin * tilt, -sin, cos * tilt, 0, 0);
  for (let i = 0; i * 0.21 < maxY; i++) {
    ctx.fillStyle = ['#d5c2a8', '#ddcbb1', '#dbc8ad', '#d2bea3', '#d9c6ac'][i % 5];
    ctx.fillRect(0, i * 0.21, maxX, Math.min(0.216, maxY - i * 0.21));
    ctx.fillStyle = '#795e471f';
    for (let x = (i * 1.37) % 2.8; x < maxX; x += 2.8) ctx.fillRect(x, i * 0.21, 0.018, 0.21);
  }
  ctx.beginPath();
  ctx.rect(0, 0, maxX, maxY);
  ctx.clip();
  ctx.shadowColor = '#473b2b77';
  ctx.shadowBlur = scale * 0.26;
  ctx.lineWidth = 0.08;
  ctx.strokeStyle = '#69584677';
  ctx.strokeRect(0, 0, maxX, maxY);
  for (const [x, y] of room.columns) {
    ctx.fillStyle = '#66503833';
    ctx.fillRect(x - 0.18, y - 0.16, 0.65, 0.62);
  }
  ctx.restore();

  function wall({a, horizontal, front, openings, start, end}: typeof walls[number]) {
    const segment = (from: number, to: number, z: number, h: number, glass = false) => {
      if (from >= to) return;
      const d = glass ? 0.055 : 0.16;
      if (horizontal) box(from, a[1] - d / 2, to - from, d, z, h, glass);
      else box(a[0] - d / 2, from, d, to - from, z, h, glass);
    };
    const h = front ? 0.25 : height;
    let pos = start;
    for (const [left, right, type] of openings) {
      segment(pos, left, 0, h);
      if (type === 'glass') {
        segment(left, right, 0, Math.min(h, 0.77));
        if (!front) {
          segment(left, right, 0.77, h - 0.37, true);
          const bays = Math.ceil((right - left) / 1.35);
          for (let i = 0; i <= bays; i++) {
            const x = left + (right - left) * i / bays;
            segment(x - 0.035, x + 0.035, 0.77, h - 0.37);
          }
          segment(left, right, h - 0.37, h);
        }
      }
      pos = right;
    }
    segment(pos, end, 0, h);
  }

  for (const side of walls.filter(w => !w.front)) wall(side);
  for (const [x, y] of [...room.columns].sort((a, b) => depth(a) - depth(b))) {
    box(x - 0.23, y - 0.23, 0.46, 0.46, 0, height);
  }
  for (const side of walls.filter(w => w.front)) wall(side);
}

export default function UnitVolume({number}: {number: number}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const room = rooms[number];

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !room) return;
    const render = () => draw(canvas, room, rotation);
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    render();
    return () => observer.disconnect();
  }, [room, rotation]);

  if (!room) return null;
  return (
    <figure className={styles.volume}>
      <canvas ref={ref} role="img" aria-label={'Объём помещения №' + number + ' без мебели'} />
      <div className={styles.controls}>
        <button type="button" onClick={() => setRotation(v => v - 1)} aria-label="Повернуть влево">↶</button>
        <span>Повернуть</span>
        <button type="button" onClick={() => setRotation(v => v + 1)} aria-label="Повернуть вправо">↷</button>
      </div>
      <figcaption>
        Объём помещения · 3D-визуализация
        <small>{number === 588 && 'Показано помещение целиком. '}Геометрия, высота и пропорции условны.</small>
      </figcaption>
    </figure>
  );
}
