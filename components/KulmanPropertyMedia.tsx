'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import mapLinks from '@/content/map-links.json';
import { propertySlides } from '@/lib/property-slides';
import KulmanFloorPlan from './KulmanFloorPlan';
import KulmanImage from './KulmanImage';
import KulmanModelViewer, { type KulmanModelMode } from './KulmanModelViewer';
import PropertyCarousel from './PropertyCarousel';

const tabs = [
  { id: 'photos', label: 'Фото' },
  { id: 'model', label: '3D-обзор' },
  { id: 'plans', label: 'Планы этажей' },
  { id: 'map', label: 'На карте' },
] as const;

type MediaTab = (typeof tabs)[number]['id'];
const floors = [1, 2, 3, 4, 5];
const modelModes: { id: KulmanModelMode; label: string }[] = [
  { id: 'building', label: 'Здание' },
  { id: 'floors', label: 'Разрез' },
  { id: 'floor', label: 'Этаж' },
];

function FloorSelector({ floor, onSelect }: { floor: number; onSelect: (floor: number) => void }) {
  return (
    <div className="kulman-floor-picker" role="group" aria-label="Выбрать этаж">
      <span aria-hidden="true">Этаж</span>
      {floors.map(number => (
        <button
          key={number}
          type="button"
          aria-label={`${number}-й этаж`}
          aria-pressed={floor === number}
          onClick={() => onSelect(number)}
        >
          {number}
        </button>
      ))}
    </div>
  );
}

export default function KulmanPropertyMedia() {
  const [active, setActive] = useState<MediaTab>('photos');
  const [modelMode, setModelMode] = useState<KulmanModelMode>('floor');
  const [floor, setFloor] = useState(4);
  const tabList = useRef<HTMLDivElement>(null);

  function selectTab(tab: MediaTab) {
    if (active === 'plans' && tab === 'model') setModelMode('floor');
    setActive(tab);
  }

  function openTab(tab: MediaTab) {
    selectTab(tab);
    tabList.current?.querySelector<HTMLButtonElement>(`#kulman-tab-${tab}`)?.focus();
  }

  function showFloor(number: number) {
    setFloor(number);
    setModelMode('floor');
  }

  const modelTitle = {
    building: 'Объём здания',
    floors: 'Поэтажный разрез',
    floor: `${floor}-й этаж в 3D`,
  }[modelMode];

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target: number;
    switch (event.key) {
      case 'ArrowLeft': target = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': target = (index + 1) % tabs.length; break;
      case 'Home': target = 0; break;
      case 'End': target = tabs.length - 1; break;
      default: return;
    }

    event.preventDefault();
    tabList.current?.querySelectorAll('button')[target]?.focus();
  }

  return (
    <div className="kulman-media">
      <div className="kulman-media-tabs" role="tablist" aria-label="Обзор корпуса" ref={tabList}>
        {tabs.map(({ id, label }, index) => (
          <button
            key={id}
            id={`kulman-tab-${id}`}
            type="button"
            role="tab"
            aria-label={id === 'plans' ? label : undefined}
            aria-selected={active === id}
            aria-controls={`kulman-panel-${id}`}
            tabIndex={active === id ? 0 : -1}
            onClick={() => selectTab(id)}
            onKeyDown={event => moveFocus(event, index)}
          >
            {id === 'plans' ? (
              <><span className="kulman-plans-label">{label}</span><span className="kulman-plans-label-short" aria-hidden="true">Планы</span></>
            ) : label}
          </button>
        ))}
      </div>
      <div id="kulman-panel-photos" role="tabpanel" aria-labelledby="kulman-tab-photos" hidden={active !== 'photos'} tabIndex={0}>
        <PropertyCarousel priority slides={propertySlides.kulman} title="Административный корпус — фотографии" />
      </div>
      <div id="kulman-panel-model" role="tabpanel" aria-labelledby="kulman-tab-model" hidden={active !== 'model'} tabIndex={0}>
        {active === 'model' && (
          <div className="kulman-model-view">
            <div className="kulman-model-toolbar">
              <h2>{modelTitle}</h2>
              <div className="kulman-model-modes" role="group" aria-label="Вид модели">
                {modelModes.map(({ id, label }) => (
                  <button key={id} type="button" aria-pressed={modelMode === id} onClick={() => setModelMode(id)}>{label}</button>
                ))}
              </div>
            </div>
            {modelMode !== 'building' && (
              <div className="kulman-floor-toolbar">
                <FloorSelector floor={floor} onSelect={showFloor} />
                <button className="kulman-view-transfer" type="button" onClick={() => openTab('plans')}>
                  План {floor}-го этажа <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
            <KulmanModelViewer key={modelMode === 'floor' ? `floor-${floor}` : modelMode} mode={modelMode} activeFloor={floor} />
          </div>
        )}
      </div>
      <div id="kulman-panel-plans" role="tabpanel" aria-labelledby="kulman-tab-plans" hidden={active !== 'plans'} tabIndex={0}>
        {active === 'plans' && (
          <div className="kulman-plans-view">
            <div className="kulman-floor-toolbar">
              <FloorSelector floor={floor} onSelect={setFloor} />
              <button className="kulman-view-transfer" type="button" onClick={() => openTab('model')}>
                {floor}-й этаж в 3D <span aria-hidden="true">→</span>
              </button>
            </div>
            <KulmanFloorPlan floor={floor} />
          </div>
        )}
      </div>
      <div id="kulman-panel-map" role="tabpanel" aria-labelledby="kulman-tab-map" hidden={active !== 'map'} tabIndex={0}>
        {active === 'map' && (
          <figure className="kulman-media-map">
            <KulmanImage />
            <figcaption>
              <span>Корпус 1к4 выделен схематично</span>
              <a href={mapLinks.kulman} target="_blank" rel="noreferrer">Открыть в Яндекс Картах ↗</a>
            </figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
