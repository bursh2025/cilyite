import { withBasePath } from '../lib/site-path';
import Inquiry from './Inquiry';

const floors = [
  {number: 1, width: 1280, height: 542},
  {number: 2, width: 1153, height: 462},
];

export default function RetailFloorPlans() {
  return (
    <section className="section object-format-section" id="retail" aria-labelledby="retail-title">
      <header className="object-format-heading">
        <div>
          <h2 id="retail-title">Торговые помещения</h2>
          <p>1-й и 2-й этажи · 4,4–90,2 м²</p>
        </div>
        <Inquiry object="siluet" format="retail" purpose="viewing" usePageContext />
      </header>
      <div className="retail-floor-plans" id="retail-plans">
        {floors.map(({number, width, height}) => {
          const src = withBasePath(`/media/siluet/retail-floor-${number}.png`);
          return (
            <a key={number} href={src} target="_blank" rel="noreferrer">
              <img src={src} width={width} height={height} loading="lazy"
                alt={`План торговых помещений ТЦ «Силуэт», ${number}-й этаж`}/>
              <span><strong>{number}-й этаж</strong>Открыть крупнее ↗</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
