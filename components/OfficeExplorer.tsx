'use client';
import { withBasePath } from '../lib/site-path';

import {useRef, useState} from 'react';
import Inquiry from './Inquiry';

import PropertyCarousel from './PropertyCarousel';
import {officePhotos, officeVolume} from '@/lib/property-slides';

const plan = withBasePath('/media/siluet/siluet-floor-03-office-plan.png');
const modes = [['3d', '3D-вид'], ['plan', 'План этажа']] as const;

export default function OfficeExplorer() {
  const preview = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'3d' | 'plan'>('3d');
  const isModel = mode === '3d';

  return (
    <section className="listing-paper listing-office object-format-section" id="office" aria-labelledby="office-title">
      <header className="object-format-heading">
        <div>
          <h2 id="office-title">Офис в ТЦ «Силуэт»</h2>
          <p>Веры Хоружей, 1А · Open Space</p>
        </div>
        <Inquiry object="siluet" format="office" purpose="viewing" usePageContext />
      </header>
      <div className="explorer-grid">
        <div className="office-photo-gallery">
          <PropertyCarousel slides={officePhotos} title="Фотографии офиса в ТЦ «Силуэт»"/>
        </div>
        <div className="explorer-drawing" id="plan">
          <div className="explorer-tabs" role="group" aria-label="Вид помещения">
            {modes.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>
            ))}
          </div>
          <img src={isModel ? officeVolume.src : plan} width="1536" height="1024" loading="lazy"
            alt={isModel ? officeVolume.alt : 'Исходный план этажа. Привязка к офису уточняется'} />
          <div className="explorer-media-footer">
            <p>{isModel ? officeVolume.caption : 'Исходный план этажа · привязка к офису уточняется'}</p>
            {isModel
              ? <button type="button" onClick={() => preview.current?.showModal()}>Увеличить ↗</button>
              : <a href={plan} target="_blank" rel="noreferrer">Открыть крупнее ↗</a>}
          </div>
        </div>
      </div>
      <p className="office-geometry-note">3D-вид передаёт объём помещения. Геометрия условная.</p>
      <dialog ref={preview} className="gallery-dialog office-3d-dialog" aria-label="Увеличенный 3D-вид офиса"
        onClick={e => {if (e.target === preview.current) preview.current.close()}}>
        <button type="button" className="dialog-close" onClick={() => preview.current?.close()} aria-label="Закрыть 3D-вид">×</button>
        <img src={officeVolume.src} width="1536" height="1024" alt={officeVolume.alt} loading="lazy" />
        <p>{officeVolume.caption}</p>
      </dialog>
    </section>
  );
}
