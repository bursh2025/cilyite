import Link from 'next/link';
import Inquiry from './Inquiry';
import EditorialImage from './EditorialImage';
import SiteIcon from './SiteIcon';

export default function Hero() {
  return (
    <section className="cover listing-paper" aria-labelledby="listing-title">
      <div className="cover-copy">
        <p className="site-label">Покупка и аренда</p>
        <h1 id="listing-title">Коммерческая недвижимость <em>в центре Минска</em></h1>
        <p className="cover-lead">Торговые помещения и офисы в ТЦ «Силуэт», отдельное здание на Кульман, 1к4.</p>
      </div>
      <figure className="cover-art">
        <div className="cover-cutout">
          <EditorialImage name="building-collage" sizes="(max-width:760px) 100vw, 55vw" priority
            alt="Фасады ТЦ «Силуэт» и административного корпуса на Кульман на фоне квартала сверху"/>
        </div>
        <Link className="cover-tag tag-siluet" href="/obekty/siluet/">ТЦ «Силуэт»<SiteIcon name="diagonal"/></Link>
        <Link className="cover-tag tag-kulman" href="/obekty/kulman-1-4/">Кульман, 1к4<SiteIcon name="diagonal"/></Link>
        <figcaption>Архитектурная визуализация</figcaption>
      </figure>
      <div className="cover-actions">
        <a className="listing-primary" href="#choose">Выбрать помещение<SiteIcon name="down"/></a>
        <Inquiry label={<><SiteIcon name="date"/>На просмотр</>} purpose="viewing" className="view-action"/>
      </div>
    </section>
  );
}
