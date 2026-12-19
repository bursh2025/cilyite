'use client';
import {withBasePath} from '@/lib/site-path';


import {useState} from 'react';
import inventory from '@/content/siluet-units.json';
import PlanViewer from './PlanViewer';
import UnitRequest, {areaLabel} from './UnitRequest';
import styles from './Plans.module.css';

const floors = [
  {title: '1-й этаж', width: 3472, height: 1472},
  {title: '2-й этаж', width: 1774, height: 887},
].map((floor, index) => ({
  ...floor,
  src: withBasePath('/media/siluet/retail-floor-') + (index + 1) + '.png',
  units: inventory.filter(unit => unit.floor === floor.title && unit.bounds),
}));

export default function RetailFloorPlans() {
  const [floor, setFloor] = useState(floors[0]);
  const [selected, setSelected] = useState(floor.units[0]);

  return (
    <section className={'listing-paper ' + styles.section} id="retail" aria-labelledby="retail-plans">
      <h2 id="retail-plans">Торговые помещения</h2>
      <div className={styles.tabs} role="group" aria-label="Этаж торговых помещений">
        {floors.map(item => (
          <button key={item.title} aria-pressed={floor === item} onClick={() => {
            if (item !== floor) {
              setFloor(item);
              setSelected(item.units[0]);
            }
          }}>{item.title}<small>{item.units.length} помещений</small></button>
        ))}
      </div>
      <div className={styles.grid}>
        <div>
          <PlanViewer key={floor.title} src={floor.src} alt={'План ТЦ «Силуэт» · ' + floor.title}
            width={floor.width} height={floor.height} selection={floor.title + ' · № ' + selected.number + ' · ' + areaLabel(selected.area)}>
            {floor.units.map(unit => {
              const [x, y, w, h] = unit.bounds!;
              return (
                <button key={unit.number} className={styles.hotspot} type="button"
                  style={{left: x / floor.width * 100 + '%', top: y / floor.height * 100 + '%',
                    width: w / floor.width * 100 + '%', height: h / floor.height * 100 + '%'}}
                  onClick={() => setSelected(unit)} aria-pressed={unit === selected}
                  aria-label={'На плане № ' + unit.number + ' · ' + areaLabel(unit.area)}/>
              );
            })}
          </PlanViewer>
          {floor === floors[1] && <p className={styles.note}>У помещения № 452 площадь на схеме и в перечне различается. Уточните её при обращении.</p>}
        </div>
        <div>
          <p className={styles.prompt}>Выберите номер на плане или в списке</p>
          <div className={styles.units} role="group" aria-label="Номера торговых помещений">
            {floor.units.map(unit => (
              <button key={unit.number} aria-pressed={selected === unit} onClick={() => setSelected(unit)}>
                <span>№ {unit.number}</span><small>{unit.area === null ? 'Уточняется' : areaLabel(unit.area)}</small>
              </button>
            ))}
          </div>
          <UnitRequest format="retail" unit={selected}/>
        </div>
      </div>
    </section>
  );
}
