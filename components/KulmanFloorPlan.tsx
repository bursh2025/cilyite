'use client';

import Image from 'next/image';
import { useState } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import planData from '@/content/kulman-plan-labels.json';
import { withBasePath } from '@/lib/site-path';

type FloorPlanData = (typeof planData.floors)[number];

function RoomLabels({ plan }: { plan: FloorPlanData }) {
  const [left, top] = plan.crop;
  return (
    <svg
      className="kulman-floor-plan-labels"
      viewBox={`${left} ${top} ${plan.width} ${plan.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      {plan.labels.map(({ text, x, y, width, size, maskHeight }) => {
        const lines = text.split('\n');
        const step = size * 1.14;
        const height = maskHeight ?? Math.ceil(lines.length * step + 6);
        return (
          <g key={`${text}-${x}-${y}`}>
            <rect
              x={x - width / 2}
              y={y - height / 2}
              width={width}
              height={height}
              rx="2"
              fill="#fffdf7"
              stroke="#b5bdbe"
              strokeWidth="0.8"
            />
            {lines.map((line, index) => (
              <text
                key={line}
                x={x}
                y={y + (index - (lines.length - 1) / 2) * step}
                textAnchor="middle"
                dominantBaseline="central"
                textLength={Math.min(width - 6, line.length * size * 0.58)}
                lengthAdjust="spacingAndGlyphs"
                fill="#142431"
                fontFamily="var(--font-text), Arial, sans-serif"
                fontSize={size}
                fontWeight="650"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function KulmanFloorPlan({ floor }: { floor: number }) {
  const [labelsVisible, setLabelsVisible] = useState(true);
  const plan = planData.floors[floor - 1];
  if (!plan) return null;

  const src = withBasePath(`/media/kulman/plans/floor-${floor}.webp`);
  const planTitle = `План ${floor}-го этажа`;

  return (
    <section className="kulman-floor-plan" aria-label={planTitle}>
      <header className="kulman-floor-plan-header">
        <div>
          <h3>{planTitle}</h3>
          <p>Схема от 17.11.2026</p>
        </div>
        <a className="kulman-floor-plan-original" href={src} target="_blank" rel="noreferrer">
          Открыть крупнее ↗
        </a>
      </header>
      <TransformWrapper
        key={floor}
        initialScale={1}
        minScale={1}
        maxScale={5}
        wheel={{ activationKeys: ['Control', 'Meta'] }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="kulman-floor-plan-controls" role="group" aria-label="Управление планом">
              <button type="button" aria-label="Уменьшить план" onClick={() => zoomOut()}>−</button>
              <button type="button" onClick={() => resetTransform()}>Вписать</button>
              <button type="button" aria-label="Увеличить план" onClick={() => zoomIn()}>+</button>
              <button
                type="button"
                className="kulman-floor-plan-label-toggle"
                aria-pressed={labelsVisible}
                onClick={() => setLabelsVisible(visible => !visible)}
              >
                Подписи
              </button>
            </div>
            <TransformComponent
              wrapperClass="kulman-floor-plan-viewport"
              contentClass="kulman-floor-plan-canvas"
              wrapperStyle={{ width: '100%', height: floor === 5 ? 'clamp(265px, 46vw, 430px)' : 'clamp(170px, 30vw, 360px)' }}
              contentStyle={{ position: 'relative', width: '100%', height: '100%' }}
            >
              <Image
                className="kulman-floor-plan-image"
                src={src}
                width={plan.width}
                height={plan.height}
                alt={`${planTitle} корпуса на Кульман, 1к4`}
                draggable={false}
                style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }}
              />
              {labelsVisible && <RoomLabels plan={plan} />}
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
      {labelsVisible && (
        <p className="sr-only">
          Названия на плане {plan.labels.map(({ text }) => text.replace(/-\n/g, '-').replaceAll('\n', ' ')).join(', ')}.
        </p>
      )}
    </section>
  );
}
