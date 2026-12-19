import Link from 'next/link';
import Inquiry from './Inquiry';
import Identity from './Identity';
import SiteIcon from './SiteIcon';

export default function Footer() {
  return (
    <>
      <section className="contact-strip">
        <h2>Запланируйте просмотр</h2>
        <Inquiry label="Записаться на просмотр" purpose="viewing" className="listing-primary"/>
      </section>
      <footer className="colophon">
        <div className="colophon-main">
          <Identity/>
          <nav aria-label="Предложения">
            <Link href="/pomeshcheniya/">Все предложения</Link>
            <Link href="/prodazha/">Покупка</Link>
            <Link href="/arenda/">Аренда</Link>
          </nav>
          <nav aria-label="Объекты и адреса">
            <Link href="/obekty/siluet/">ТЦ «Силуэт»</Link>
            <Link href="/obekty/kulman-1-4/">Кульман, 1к4</Link>
            <Link href="/kontakty/">Контакты</Link>
          </nav>
        </div>
        <div className="colophon-meta">
          <span>© {new Date().getFullYear()} · Минск</span>
          <span>Рабочая версия. Наличие и условия уточняются.</span>
          <Link href="/privacy/">Обработка данных</Link>
        </div>
      </footer>
      <div className="action-dock">
        <Link href="/pomeshcheniya/">Каталог<SiteIcon name="arrow"/></Link>
        <Inquiry label="Заказать звонок" purpose="callback" className="listing-primary"/>
      </div>
    </>
  );
}
