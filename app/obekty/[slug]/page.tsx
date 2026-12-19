import KulmanPropertyMedia from '@/components/KulmanPropertyMedia';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import Faq from '@/components/Faq';
import FeatureIcon from '@/components/FeatureIcon';
import Inquiry from '@/components/Inquiry';
import KulmanGallery from '@/components/KulmanGallery';
import LegacyOfficeRedirect from '@/components/LegacyOfficeRedirect';
import ObjectDossier from '@/components/ObjectDossier';
import ObjectMap from '@/components/ObjectMap';
import OfficeExplorer from '@/components/OfficeExplorer';
import PropertyCarousel from '@/components/PropertyCarousel';
import RetailFloorPlans from '@/components/RetailFloorPlans';
import StructuredData from '@/components/StructuredData';
import {getProperty, properties} from '@/lib/content';
import {propertySlides} from '@/lib/property-slides';
import {metadata} from '@/lib/seo';
import styles from './object.module.css';

type PageProps = {params: Promise<{slug: string}>};

export function generateStaticParams() {
  return [...properties.map(p => ({slug: p.slug})), {slug: 'open-space'}];
}

export const dynamicParams = false;

export async function generateMetadata({params}: PageProps) {
  const {slug} = await params;
  if (slug === 'open-space') {
    return {
      ...metadata('Офис в ТЦ «Силуэт»', 'Офис Open Space на Веры Хоружей, 1А', '/obekty/siluet/'),
      robots: {index: false, follow: true},
    };
  }
  const p = getProperty(slug);
  return p ? metadata(p.name + ' · ' + p.address, p.intro, '/obekty/' + slug + '/') : {};
}

export default async function Page({params}: PageProps) {
  const {slug} = await params;
  if (slug === 'open-space') return <LegacyOfficeRedirect/>;
  const p = getProperty(slug);
  if (!p) notFound();

  const siluet = p.id === 'siluet';
  const object = siluet ? 'siluet' : 'kulman';
  const highlights = siluet ? ['Площадь торговых помещений', 'Офис № 593'] : ['Площадь', 'Этажность'];
  const metrics = p.facts.filter(([name]) => highlights.includes(name));
  const details = p.facts.filter(([name]) => name !== 'Адрес' && !highlights.includes(name));

  return (
    <>
      <StructuredData name={p.name} path={'/obekty/' + p.slug + '/'} property={p}/>
      <section id="advantages" className={`object-opening listing-hero listing-paper ${styles.opening}`} aria-labelledby="object-title">
        <div className={styles.copy}>
          <nav className={styles.crumbs} aria-label="Хлебные крошки">
            <Link href="/">Главная</Link>
            <span aria-hidden="true">/</span>
            <Link href="/pomeshcheniya/">Все предложения</Link>
          </nav>
          <h1 id="object-title" className={siluet ? styles.shortTitle : styles.longTitle}>{p.name}</h1>
          <a className={styles.address} href="#map">
            <FeatureIcon name="pin"/> Минск, {p.address}
          </a>
          <dl className={styles.metrics}>
            {metrics.map(([label, value]) => (
              <div key={label}>
                <dt>{label === 'Площадь торговых помещений' ? 'Торговые помещения' : label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={`listing-actions ${styles.actions}`}>
            <Inquiry object={p.id} className="listing-primary"/>
            <a className="listing-link" href={siluet ? '#office' : '#floors'}>
              {siluet ? 'Офисы и 3D' : 'Планы этажей'} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        {siluet ? <PropertyCarousel priority slides={propertySlides[object]} title={p.name + ' — фотографии'}/> : <KulmanPropertyMedia/>}
      </section>

      <nav className={`object-section-nav ${styles.index}`} aria-label="Разделы объекта">
        <a href="#advantages">Обзор</a>
        <a href="#details">Параметры</a>
        {siluet ? (
          <><a href="#retail">Торговля</a><a href="#office">Офисы и 3D</a></>
        ) : (
          <><a href="#photos">Фото</a><a href="#floors">Планы этажей</a></>
        )}
        <a href="#save-object">Карточка PDF</a>
        <a href="#map">На карте</a>
      </nav>

      <section id="details" className={`listing-paper ${styles.specifications}`} aria-labelledby="details-title">
        <div>
          <h2 id="details-title">Характеристики</h2>
          <p>{siluet ? p.description : 'Корпус предлагается целиком. Состав помещений и условия сделки уточняются при обращении.'}</p>
        </div>
        <dl>
          {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          <div><dt>Покупка или аренда</dt><dd>Условия по запросу</dd></div>
        </dl>
      </section>
      {siluet ? <><RetailFloorPlans/><OfficeExplorer/></> : <KulmanGallery/>}
      <ObjectDossier object={p.id}/>
      <ObjectMap object={object}/>
      <Faq/>
    </>
  );
}
