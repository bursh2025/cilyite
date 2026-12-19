import EditorialImage from '@/components/EditorialImage';
import StructuredData from '@/components/StructuredData';
import Hero from '@/components/Hero';
import FormatLinks from '@/components/FormatLinks';
import QuickMatch from '@/components/QuickMatch';
import DistrictMap from '@/components/DistrictMap';
import Inquiry from '@/components/Inquiry';
import {metadata} from '@/lib/seo';

const title = 'Коммерческая недвижимость в центре Минска';
export const generateMetadata = () => metadata(title,
  'Торговые помещения и офисы в ТЦ «Силуэт», административный корпус на Кульман, 1к4. Фото, планы этажей и условия покупки или аренды.');

export default function Home() {
  return (
    <>
      <StructuredData name={title} path="/"/>
      <Hero/>
      <FormatLinks/>
      <QuickMatch/>
      <DistrictMap/>
      <figure className="office-scroll">
        <div className="office-scroll-window">
          <EditorialImage name="office-panorama" sizes="(max-aspect-ratio: 3/1) 300vh, 100vw" alt="Солнечный свет в офисе ТЦ «Силуэт»"/>
        </div>
        <figcaption>Офис в ТЦ «Силуэт» · Визуализация</figcaption>
      </figure>
      <section id="callback" className="listing-paper callback-band">
        <h2>Обсудить помещение</h2>
        <Inquiry purpose="callback" label="Заказать звонок" className="listing-primary"/>
      </section>
    </>
  );
}
