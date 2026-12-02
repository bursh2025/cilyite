import Link from 'next/link';
import { notFound } from 'next/navigation';
import Advantages from '@/components/Advantages';
import Faq from '@/components/Faq';
import Inquiry from '@/components/Inquiry';
import KulmanGallery from '@/components/KulmanGallery';
import KulmanImage from '@/components/KulmanImage';
import KulmanPropertyMedia from '@/components/KulmanPropertyMedia';
import LegacyOfficeRedirect from '@/components/LegacyOfficeRedirect';
import ObjectDossier from '@/components/ObjectDossier';
import ObjectMap from '@/components/ObjectMap';
import OfficeExplorer from '@/components/OfficeExplorer';
import PropertyCarousel from '@/components/PropertyCarousel';
import RetailFloorPlans from '@/components/RetailFloorPlans';
import StructuredData from '@/components/StructuredData';
import { getProperty, properties } from '@/lib/content';
import { propertySlides } from '@/lib/property-slides';
import { metadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...properties.map(property => ({ slug: property.slug })), { slug: 'open-space' }];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  if (slug === 'open-space') {
    return {
      ...metadata('Офис в ТЦ «Силуэт»', 'Офис Open Space на Веры Хоружей, 1А', '/obekty/siluet/'),
      robots: { index: false, follow: true },
    };
  }

  const property = getProperty(slug);
  return property ? metadata(property.name + ' · ' + property.address, property.intro, `/obekty/${slug}/`) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (slug === 'open-space') return <LegacyOfficeRedirect />;

  const property = getProperty(slug);
  if (!property) notFound();

  const object = property.id === 'kulman' ? 'kulman' : 'siluet';
  const isKulman = object === 'kulman';
  const crumbs = (
    <nav className="object-crumbs" aria-label="Хлебные крошки">
      <Link href="/">Главная</Link><span aria-hidden="true">/</span><Link href="/pomeshcheniya/">Объекты</Link>
    </nav>
  );

  return (
    <>
      <StructuredData name={property.name} path={`/obekty/${property.slug}/`} property={property} />
      {isKulman ? (
        <section className="object-opening kulman-opening" id="building">
          <div className="kulman-intro">
            {crumbs}
            <p className="kulman-city">Минск</p>
            <h1>{property.address}</h1>
            <p className="kulman-subtitle">{property.name}</p>
            <dl className="kulman-overview-facts">
              {property.facts.filter(([label]) => label === 'Площадь' || label === 'Этажность').map(([label, value]) => (
                <div key={label}><dt className="sr-only">{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <Inquiry object={object} purpose="viewing" usePageContext className="listing-primary kulman-cta" />
            <a className="kulman-facade-preview" href="#photos">
              <KulmanImage facade />
              <span>Фото фасада <span aria-hidden="true">↓</span></span>
            </a>
          </div>
          <KulmanPropertyMedia />
        </section>
      ) : (
        <section className="object-opening listing-hero listing-paper">
          <div className="listing-intro">
            {crumbs}
            <p className="listing-kicker">Минск · {property.address}</p>
            <h1>{property.name}</h1>
            <p className="listing-lead">Торговые помещения от 4,4 до 90,2 м² и офис Open Space.</p>
            <div className="listing-actions">
              <Inquiry object={object} purpose="viewing" usePageContext className="listing-primary" />
              <a href="#retail" className="listing-link">Торговля ↓</a>
              <a href="#office" className="listing-link">Офис ↓</a>
            </div>
          </div>
          <PropertyCarousel priority slides={propertySlides.siluet} title={property.name + ' — фотографии'} />
        </section>
      )}
      <nav className="object-section-nav" aria-label="Разделы объекта">
        <a href={isKulman ? '#building' : '#retail'}>{isKulman ? 'Этажи' : 'Торговля'}</a>
        <a href={isKulman ? '#photos' : '#office'}>{isKulman ? 'Фото фасада' : 'Офис'}</a>
        <a href="#advantages">Преимущества</a>
        <a href="#details">Характеристики</a>
        <a href="#save-object">Карточка PDF</a>
        <a href="#map">На карте</a>
      </nav>
      <Advantages object={object} />
      <section id="details" className="section property-detail">
        <div>
          <h2>{isKulman ? 'Административный корпус 1к4' : 'Характеристики помещений'}</h2>
          <p>{property.description}</p>
          <p className="data-note">Характеристики и условия подтверждаются при обращении</p>
        </div>
        <dl className="facts">
          {property.facts.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
      {isKulman ? <KulmanGallery /> : <><RetailFloorPlans /><OfficeExplorer /></>}
      <ObjectDossier object={object} />
      <ObjectMap object={object} />
      <Faq />
      <div className="mobile-cta object-mobile-viewing">
        <a href="#map">На карте</a>
        <Inquiry object={object} purpose="viewing" usePageContext />
      </div>
    </>
  );
}
