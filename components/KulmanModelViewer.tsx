'use client';

import type { ModelViewerElement, RGBA } from '@google/model-viewer';
import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/lib/site-path';

export type KulmanModelMode = 'building' | 'floors' | 'floor';
type ViewerStatus = 'loading' | 'ready' | 'error' | 'unsupported';
type FloorView = 'angle' | 'top' | 'entrance';

const modelSettings = {
  building: {
    src: withBasePath('/media/kulman/kulman-1k4-v1.glb'),
    poster: withBasePath('/media/kulman/facade-2-960.webp'),
    posterAlt: 'Фасад корпуса на Кульман, 1к4',
    cameraOrbit: '42deg 80deg 74%',
    compactCameraOrbit: undefined,
    cameraTarget: 'auto auto auto',
    exposure: '0.75',
    shadow: '0',
    alt: 'Схематичная 3D-модель корпуса на Кульман, 1к4',
    caption: 'Схематичная 3D-модель по фото',
  },
  floors: {
    src: withBasePath('/media/kulman/kulman-floor-stack-v3.glb'),
    poster: withBasePath('/media/kulman/kulman-floor-stack-v3-poster.webp'),
    posterAlt: 'Схематичный поэтажный разрез корпуса на Кульман, 1к4',
    cameraOrbit: '28deg 75deg 77%',
    compactCameraOrbit: '28deg 75deg 98%',
    cameraTarget: '0m 7m 1m',
    exposure: '0.76',
    shadow: '0.62',
    alt: 'Схематичный объём пяти этажей корпуса на Кульман, 1к4 с лестничными связями',
    caption: 'Лестничные связи по планам. Высоты, разнос этажей и число ступеней условны.',
  },
};
const floorModels = [1, 2, 3, 4, 5].map(floor => ({
  src: withBasePath(`/media/kulman/plans/floor-${floor}-3d.glb?v=2`),
  poster: withBasePath(`/media/kulman/plans/floor-${floor}.webp`),
  posterAlt: `Исходный план ${floor}-го этажа корпуса на Кульман, 1к4`,
  cameraOrbit: floor === 5 ? '12deg 47deg 81%' : '12deg 47deg 73%',
  compactCameraOrbit: floor === 5 ? '12deg 41deg 96%' : '12deg 41deg 94%',
  cameraTarget: 'auto auto auto',
  exposure: '0.9',
  shadow: '0.23',
  alt: `Объём ${floor}-го этажа корпуса на Кульман, 1к4 по исходному плану`,
  caption: 'Чертёж совмещён с плоскостью этажа. Отдельные стены и перегородки показаны объёмно. Высоты условны.',
}));
const entrance = {
  // Center of the right exterior vestibule door opening at (516.5, 399.5) on the first-floor source plan.
  position: '0.276m 0.87m 2.241m',
  target: '-0.8m 0.88m 2.1m',
  orbit: '4deg 45deg 17m',
  compactOrbit: '4deg 37deg 19m',
  label: 'Вход в вестибюль по плану',
};
const selectedFloorColor = '#7ad7fa';
const viewerMessages = {
  loading: 'Загружаем 3D-модель…',
  error: 'Не удалось открыть 3D-модель.',
  unsupported: '3D-обзор недоступен в этом браузере.',
};
const cameraTranslations = JSON.stringify({
  'interaction-prompt': 'Вращайте модель мышью, касанием или клавишами со стрелками.',
  front: 'Вид спереди',
  right: 'Вид справа',
  back: 'Вид сзади',
  left: 'Вид слева',
  'upper-front': 'Вид сверху спереди',
  'upper-right': 'Вид сверху справа',
  'upper-back': 'Вид сверху сзади',
  'upper-left': 'Вид сверху слева',
  'lower-front': 'Вид снизу спереди',
  'lower-right': 'Вид снизу справа',
  'lower-back': 'Вид снизу сзади',
  'lower-left': 'Вид снизу слева',
});

function focusEntrance(model: ModelViewerElement, compact: boolean) {
  model.cameraTarget = entrance.target;
  model.cameraOrbit = compact ? entrance.compactOrbit : entrance.orbit;
}

export default function KulmanModelViewer({
  mode = 'building',
  activeFloor,
}: {
  mode?: KulmanModelMode;
  activeFloor?: number;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<ModelViewerElement>(null);
  const [status, setStatus] = useState<ViewerStatus>('loading');
  const [retryAt, setRetryAt] = useState<number>();
  const [floorView, setFloorView] = useState<FloorView>('angle');
  const settings = mode === 'floor'
    ? floorModels[(activeFloor ?? 1) - 1] ?? floorModels[0]
    : modelSettings[mode];
  const hasEntrance = mode === 'floor' && (activeFloor ?? 1) === 1;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const controller = new AbortController();
    const { signal } = controller;
    let viewer: ModelViewerElement | undefined;

    function showError() {
      if (!signal.aborted) setStatus('error');
    }

    const mountViewer = async () => {
      await import('@google/model-viewer');
      if (signal.aborted) return;

      const graphics = document.createElement('canvas').getContext('webgl2');
      if (!graphics) {
        setStatus('unsupported');
        return;
      }
      graphics.getExtension('WEBGL_lose_context')?.loseContext();

      const element = document.createElement('model-viewer');
      viewer = element;
      element.className = 'kulman-model-canvas';
      element.setAttribute('alt', settings.alt);
      element.setAttribute('camera-controls', '');
      const cameraOrbit = mount.clientWidth < 440
        ? settings.compactCameraOrbit ?? settings.cameraOrbit
        : settings.cameraOrbit;
      element.setAttribute('camera-orbit', cameraOrbit);
      element.setAttribute('camera-target', settings.cameraTarget);
      element.setAttribute('max-camera-orbit', 'auto 90deg auto');
      if (hasEntrance) {
        element.setAttribute('min-camera-orbit', 'auto auto 8m');
        const hotspot = document.createElement('button');
        hotspot.type = 'button';
        hotspot.slot = 'hotspot-kulman-entry';
        hotspot.className = 'kulman-entrance-hotspot';
        hotspot.dataset.position = entrance.position;
        hotspot.dataset.normal = '0m 1m 0m';
        hotspot.dataset.visibilityAttribute = 'visible';

        const dot = document.createElement('span');
        dot.className = 'kulman-entrance-dot';
        dot.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.className = 'kulman-entrance-label';
        label.textContent = entrance.label;
        hotspot.append(dot, label);
        hotspot.addEventListener('click', () => {
          focusEntrance(element, mount.clientWidth < 440);
          setFloorView('entrance');
        }, { signal });
        element.append(hotspot);
      }
      element.setAttribute('exposure', settings.exposure);
      element.setAttribute('shadow-intensity', settings.shadow);
      element.setAttribute('touch-action', 'pan-y');
      if (mode !== 'floor') element.setAttribute('disable-pan', '');
      element.setAttribute('interaction-prompt', 'none');
      element.setAttribute('a11y', cameraTranslations);
      element.setAttribute('loading', 'eager');
      element.addEventListener('load', () => setStatus('ready'), { once: true, signal });
      element.addEventListener('error', showError, { signal });
      // The viewer caches failed model loads by URL.
      const source = new URL(settings.src, window.location.origin);
      if (retryAt) source.searchParams.set('retry', String(retryAt));
      element.setAttribute('src', source.pathname + source.search);
      modelRef.current = element;
      mount.append(element);
    };

    void mountViewer().catch(showError);

    return () => {
      controller.abort();
      viewer?.remove();
      modelRef.current = null;
    };
  }, [hasEntrance, mode, retryAt, settings]);

  useEffect(() => {
    if (mode !== 'floors' || status !== 'ready' || activeFloor === undefined) return;

    const material = modelRef.current?.model?.getMaterialByName(`floor-accent-${activeFloor}`);
    if (!material) return;

    const accent = material.pbrMetallicRoughness;
    const baseColor: RGBA = [...accent.baseColorFactor];
    accent.setBaseColorFactor(selectedFloorColor);

    return () => accent.setBaseColorFactor(baseColor);
  }, [activeFloor, mode, status]);

  function retry() {
    setStatus('loading');
    setFloorView('angle');
    setRetryAt(Date.now());
  }

  function showFloorView(view: FloorView) {
    const model = modelRef.current;
    const mount = mountRef.current;
    if (!model || !mount) return;

    const compact = mount.clientWidth < 440;
    if (view === 'entrance') {
      focusEntrance(model, compact);
    } else {
      const topDistance = compact ? '92%' : activeFloor === 5 ? '86%' : '76%';
      model.cameraTarget = settings.cameraTarget;
      model.cameraOrbit = view === 'top'
        ? `0deg 0deg ${topDistance}`
        : compact
          ? settings.compactCameraOrbit ?? settings.cameraOrbit
          : settings.cameraOrbit;
    }
    setFloorView(view);
  }

  return (
    <figure className="kulman-model" data-mode={mode}>
      <div className="kulman-model-stage">
        <div className="kulman-model-mount" ref={mountRef} inert={status !== 'ready'} />
        {status === 'ready' ? (
          <>
            {mode === 'floor' && (
              <div className="kulman-model-view-controls" role="group" aria-label="Ракурс 3D-модели">
                <button className="kulman-model-angle" type="button" onClick={() => showFloorView(floorView === 'top' ? 'angle' : 'top')}>
                  {floorView === 'top' ? 'Под углом' : 'Вид сверху'}
                </button>
                {hasEntrance && (
                  <button className="kulman-model-entrance" type="button" data-active={floorView === 'entrance'} onClick={() => showFloorView(floorView === 'entrance' ? 'angle' : 'entrance')}>
                    {floorView === 'entrance' ? 'Общий вид' : 'Показать вход'}
                  </button>
                )}
              </div>
            )}
            <div className="kulman-model-zoom" role="group" aria-label="Масштаб 3D-модели">
              <button type="button" aria-label="Приблизить модель" onClick={() => modelRef.current?.zoom(1)}>+</button>
              <button type="button" aria-label="Отдалить модель" onClick={() => modelRef.current?.zoom(-1)}>−</button>
            </div>
            <p className="kulman-model-hint">Перетащите для вращения</p>
          </>
        ) : (
          <div className="kulman-model-fallback">
            <img className="kulman-model-poster" src={settings.poster} alt={settings.posterAlt} />
            <div className="kulman-model-status">
              <p role="status">{viewerMessages[status]}</p>
              {status === 'error' && <button type="button" onClick={retry}>Повторить загрузку</button>}
            </div>
          </div>
        )}
      </div>
      <figcaption className="kulman-model-caption">{settings.caption}</figcaption>
    </figure>
  );
}
