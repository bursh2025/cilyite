'use client';
import {withBasePath} from '@/lib/site-path';


import {useState} from 'react';
import inventory from '@/content/siluet-units.json';
import {officePhotos} from '@/lib/property-slides';
import PropertyCarousel from './PropertyCarousel';
import PlanViewer from './PlanViewer';
import UnitVolume from './UnitVolume';
import UnitRequest, {areaLabel} from './UnitRequest';
import styles from './Plans.module.css';

const sizes: Record<number, [number, number]> = {
  588: [1000, 1320], 590: [1000, 1100], 593: [1840, 1620], 594: [1420, 1640],
};
const offices = inventory.filter(unit => unit.number in sizes).sort((a, b) => (b.area ?? 0) - (a.area ?? 0));
const modes = ['3D-вид', 'План'] as const;

export default function OfficeExplorer() {
  const [unit, setUnit] = useState(offices[0]);
  const [mode, setMode] = useState<typeof modes[number]>('3D-вид');
  const [width, height] = sizes[unit.number];

  return (
    <section className={'listing-paper ' + styles.section} id="office" aria-labelledby="plan">
      <h2 id="plan">Офисы в ТЦ «Силуэт»</h2>
      <div className={styles.officeList} role="group" aria-label="Номера офисов">
        {offices.map(item => (
          <button key={item.number} aria-pressed={unit === item} onClick={() => setUnit(item)}>
            № {item.number}<small>{item.area === null ? 'Уточняется' : areaLabel(item.area)}</small>
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        <div>
          <div className={styles.tabs} role="group" aria-label="Вид офиса">
            {modes.map(item => (
              <button key={item} aria-pressed={item === mode} onClick={() => setMode(item)}>{item}</button>
            ))}
          </div>
          {mode === '3D-вид'
            ? <UnitVolume key={unit.number} number={unit.number}/>
            : <PlanViewer key={unit.number} src={withBasePath('/media/siluet/units/plan-') + unit.number + '.webp'}
                alt={'План помещения № ' + unit.number + ' · ' + unit.floor} width={width} height={height}/>}
        </div>
        <div>
          <UnitRequest unit={unit} format="office"/>
          {unit.number === 593 && (
            <div className={styles.officePhotos}>
              <h3>Фото офиса № 593</h3>
              <PropertyCarousel slides={officePhotos} title="Фото офиса № 593 в ТЦ «Силуэт»"/>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
