'use client';

import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {getProperty} from '@/lib/content';
import {officePhotos, officeVolume, propertySlides, siluetRetailSlides} from '@/lib/property-slides';
import FeatureIcon from './FeatureIcon';
import Inquiry from './Inquiry';
import PropertyCarousel from './PropertyCarousel';

const siluet = getProperty('siluet')!;
const kulman = getProperty('kulman-1-4')!;

const formats = {
  retail: {
    label: 'Торговля',
    title: 'Торговые помещения в ТЦ «Силуэт»',
    details: 'Смотреть планы и площади',
    property: siluet,
    facts: siluet.facts.filter(([label]) => label === 'Площади торговых помещений' || label === 'Торговые этажи'),
    slides: siluetRetailSlides,
  },
  office: {
    label: 'Офис',
    title: 'Офис в ТЦ «Силуэт»',
    details: 'Подробнее об офисе',
    property: siluet,
    facts: [],
    slides: [propertySlides.siluet[0], ...officePhotos],
  },
  building: {
    label: 'Отдельное здание',
    title: kulman.name,
    details: 'Смотреть этажи и 3D',
    property: kulman,
    facts: kulman.facts.filter(([label]) => label !== 'Модернизация'),
    slides: propertySlides.kulman,
  },
};

const formatOptions = ['retail', 'office', 'building'] as const;
const deals = [
  {id: 'all', label: 'Оба варианта'},
  {id: 'sale', label: 'Покупка'},
  {id: 'rent', label: 'Аренда'},
] as const;
const officeViews = [
  {id: 'volume', label: '3D-вид'},
  {id: 'photos', label: 'Фотографии'},
] as const;

export default function QuickMatch() {
  const [format, setFormat] = useState<(typeof formatOptions)[number]>('retail');
  const [deal, setDeal] = useState<(typeof deals)[number]['id']>('all');
  const [officeView, setOfficeView] = useState<(typeof officeViews)[number]['id']>('volume');
  const choice = formats[format];
  const query = new URLSearchParams({format});
  if (deal !== 'all') query.set('deal', deal);
  const href = '/obekty/' + choice.property.slug + '/?' + query + '#' + format;

  return (
    <section className="listing-picker listing-paper" id="choose" aria-labelledby="choose-title">
      <h2 id="choose-title">Какое помещение вы ищете?</h2>
      <div className="listing-tabs" role="group" aria-label="Формат помещения">
        {formatOptions.map(id => (
          <button type="button" key={id} aria-pressed={format === id} onClick={() => setFormat(id)}>
            {formats[id].label}
          </button>
        ))}
      </div>
      <div className="listing-deals" role="group" aria-label="Вид сделки">
        {deals.map(({id, label}) => (
          <button type="button" key={id} aria-pressed={deal === id} onClick={() => setDeal(id)}>
            {label}
          </button>
        ))}
      </div>
      <article className="listing-result" aria-labelledby="match-title">
        <div className="listing-details">
          <div aria-live="polite">
            <h3 id="match-title">{choice.title}</h3>
            <p className="listing-address"><FeatureIcon name="pin" />{choice.property.address}</p>
            {choice.facts.length > 0 && (
              <dl className="listing-specs">
                {choice.facts.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            )}
          </div>
          <div className="listing-actions">
            <Link className="listing-primary" href={href}>
              {choice.details} <span aria-hidden="true">→</span>
            </Link>
            <Inquiry key={format + deal} object={choice.property.id} format={format} deal={deal}
              purpose="viewing" label="Записаться на просмотр" className="listing-link" />
          </div>
        </div>
        <div className="listing-media">
          {format === 'office' && (
            <div className="listing-media-modes" role="group" aria-label="Материалы офиса">
              {officeViews.map(({id, label}) => (
                <button type="button" key={id} aria-pressed={officeView === id} onClick={() => setOfficeView(id)}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {format === 'office' && officeView === 'volume' ? (
            <figure className="listing-volume">
              <Image src={officeVolume.src} alt={officeVolume.alt} width={1536} height={1024} />
              <figcaption>{officeVolume.caption}</figcaption>
            </figure>
          ) : (
            <PropertyCarousel key={format} slides={choice.slides} title={choice.title + ' — фотографии'} />
          )}
        </div>
      </article>
    </section>
  );
}
