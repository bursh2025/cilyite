'use client';

import {useState} from 'react';
import Link from 'next/link';
import Inquiry from './Inquiry';
import FeatureIcon from './FeatureIcon';
import SiteIcon from './SiteIcon';
import PropertyCarousel from './PropertyCarousel';
import {propertySlides} from '@/lib/property-slides';
import {getProperty} from '@/lib/content';

const choices = [
  {id: 'siluet', label: 'ТЦ «Силуэт»', property: getProperty('siluet')!},
  {id: 'kulman', label: 'Кульман, 1к4', property: getProperty('kulman-1-4')!},
] as const;

export default function QuickMatch() {
  const [choice, setChoice] = useState<(typeof choices)[number]>(choices[0]);
  const {id, property} = choice;
  const href = '/obekty/' + property.slug + '/';
  const factNames = id === 'siluet' ? ['Торговые помещения', 'Административные помещения'] : ['Этажность', 'Высота потолков'];
  const details = property.facts.filter(([label]) => factNames.includes(label));
  return (
    <section className="listing-picker listing-paper" id="choose" aria-labelledby="choose-title">
      <div className="picker-heading">
        <h2 id="choose-title">Выберите объект</h2>
        <div className="listing-tabs" role="group" aria-label="Выбор объекта">
          {choices.map(item => (
            <button key={item.id} aria-pressed={choice === item} onClick={() => setChoice(item)}>{item.label}</button>
          ))}
        </div>
      </div>
      <div className="listing-result">
        <PropertyCarousel key={id} slides={propertySlides[id]} title={property.name + ' — фотографии'} />
        <div className="listing-details">
          <h3 aria-live="polite">{property.name}</h3>
          <p className="listing-address"><FeatureIcon name="pin"/>{property.address}</p>
          <dl className="listing-specs">
            <div><dt>{id === 'siluet' ? 'Площадь торговых помещений' : 'Общая площадь'}</dt><dd>{property.area} м²</dd></div>
            {details.map(([label, value]) => <div key={label}><dt>{label === 'Административные помещения' ? 'Офисы' : label}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="listing-actions">
            <Link className="listing-primary" href={href}>Об объекте<SiteIcon name="arrow"/></Link>
            <Inquiry key={id} object={id} className="listing-link" />
          </div>
          <Link className="save-link" href={href + '#save-object'}>Сохранить карточку в PDF</Link>
        </div>
      </div>
    </section>
  );
}
