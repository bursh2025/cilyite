import Inquiry from './Inquiry';
import styles from './Plans.module.css';

type Unit = {number: number; floor: string; area: number | null};

export function areaLabel(area: number | null) {
  return area === null ? 'Площадь уточняется' : area.toLocaleString('ru-RU') + ' м²';
}

export default function UnitRequest({unit, format}: {unit: Unit; format: 'retail' | 'office'}) {
  const label = `№ ${unit.number} · ${unit.floor} · ${areaLabel(unit.area)}`;
  return (
    <div className={styles.request}>
      <div aria-live="polite">
        <p>{unit.floor} · № {unit.number}</p>
        <strong>{areaLabel(unit.area)}</strong>
        {unit.number === 588 && <span>План и 3D-вид показывают помещение целиком.</span>}
      </div>
      <Inquiry key={unit.number} object="siluet" format={format} unitLabel={'ТЦ «Силуэт» · ' + label}
        className="listing-primary" label="Запросить условия"/>
    </div>
  );
}
