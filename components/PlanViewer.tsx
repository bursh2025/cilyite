'use client';

import {useRef, useState, type ReactNode} from 'react';
import {TransformComponent, TransformWrapper} from 'react-zoom-pan-pinch';
import styles from './Plans.module.css';

type PlanProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  children?: ReactNode;
  selection?: string;
};

export default function PlanViewer({src, alt, width, height, children, selection}: PlanProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const ratio = width / height;

  function drawing(full: boolean) {
    return (
      <div className={styles.sheet} style={{maxWidth: full ? `calc((100dvh - 164px) * ${ratio})` : 450 * ratio}}>
        <img src={src} width={width} height={height} loading={full ? 'eager' : 'lazy'} alt={alt} draggable={false}/>
        {children}
      </div>
    );
  }

  return (
    <div className={styles.viewer}>
      {drawing(false)}
      <div className={styles.viewerActions}>
        <button type="button" onClick={() => {
          dialog.current?.showModal();
          setExpanded(true);
        }}>Увеличить план</button>
        <a href={src} target="_blank" rel="noreferrer">Открыть файл ↗</a>
      </div>
      <dialog ref={dialog} aria-label={alt} className={styles.dialog} onClose={event => {
        setExpanded(false);
        event.currentTarget.style.removeProperty('--plan-scale');
      }}>
        {expanded && (
          <TransformWrapper minScale={1} maxScale={10} centerOnInit
            onTransform={(_, state) => dialog.current?.style.setProperty('--plan-scale', String(state.scale))}>
            {({zoomIn, zoomOut, centerView, zoomToElement}) => (
              <>
                <div className={styles.controls}>
                  <button type="button" onClick={() => zoomOut()} aria-label="Уменьшить масштаб">−</button>
                  <button type="button" onClick={() => centerView(1)}>Вписать</button>
                  <button type="button" onClick={() => zoomIn()} aria-label="Увеличить масштаб">+</button>
                  <button type="button" onClick={() => dialog.current?.close()}>Закрыть ×</button>
                </div>
                <TransformComponent wrapperStyle={{width: '100%', height: '100%'}} contentStyle={{width: '100%', justifyContent: 'center'}}>
                  {drawing(true)}
                </TransformComponent>
                <div className={styles.planSummary}>
                  <span aria-live="polite">{selection || alt}</span>
                  {selection && (
                    <button type="button" onClick={() => {
                      const target = dialog.current?.querySelector<HTMLButtonElement>('button[aria-pressed=true]');
                      if (target) zoomToElement(target, window.innerWidth < 700 ? 6 : 3);
                    }}>К помещению</button>
                  )}
                </div>
              </>
            )}
          </TransformWrapper>
        )}
      </dialog>
    </div>
  );
}
