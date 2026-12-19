'use client';

import {Suspense} from 'react';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {track} from '@/lib/analytics';
import {properties, type Property} from '@/lib/content';
import Photo from './Photo';
import FeatureIcon from './FeatureIcon';
import './catalog.css';
import KulmanImage from './KulmanImage';

const sections = [
  {id: 'all', label: 'Все предложения', href: '/pomeshcheniya/'},
  {id: 'sale', label: 'Покупка', href: '/prodazha/'},
  {id: 'rent', label: 'Аренда', href: '/arenda/'},
] as const;

type Deal = (typeof sections)[number]['id'];

function selectFormat(format: string) {
  const url = new URL(window.location.href);
  if (format === 'all') url.searchParams.delete('format');
  else url.searchParams.set('format', format);
  window.history.replaceState(null, '', url);
  track('filter_change');
}

export default function Catalog({initial = 'all'}: {initial?: Deal}) {
  return (
    <Suspense fallback={<CatalogView initial={initial} format="all"/>}>
      <FilteredCatalog initial={initial}/>
    </Suspense>
  );
}

function FilteredCatalog({initial}: {initial: Deal}) {
  const requested = useSearchParams().get('format') ?? 'all';
  const format = properties.some(p => p.formats.includes(requested)) ? requested : 'all';
  return <CatalogView initial={initial} format={format}/>;
}

function CatalogView({initial, format}: {initial: Deal; format: string}) {
  const section = sections.find(item => item.id === initial)!;
  const filtered = properties.filter(p => format === 'all' || p.formats.includes(format));

  return (
    <section className="offers-page listing-paper offers-index" aria-labelledby="offers-heading">
      <nav className="object-crumbs" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span aria-hidden="true">/</span><span>{section.label}</span>
      </nav>
      <div className="offers-heading-row">
        <h1 id="offers-heading">{section.label}</h1>
        <p aria-live="polite">{filtered.length} {filtered.length === 1 ? 'объект' : 'объекта'} в центре Минска</p>
      </div>
      <div className="catalog-toolbar">
        <nav className="offers-tabs" aria-label="Тип сделки">
          {sections.map(item => (
            <Link key={item.id} href={format === 'all' ? item.href : item.href + '?format=' + format}
              aria-current={initial === item.id ? 'page' : undefined}
              onClick={() => track('deal_change', {dealType: item.id})}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="offers-filter">
          <label className="type-filter">
            <span>Тип помещения</span>
            <select value={format} onChange={event => selectFormat(event.target.value)}>
              <option value="all">Все форматы</option>
              <option value="retail">Торговые</option>
              <option value="office">Офис</option>
              <option value="building">Здание целиком</option>
            </select>
          </label>
          {format !== 'all' && <button type="button" onClick={() => selectFormat('all')}>Сбросить фильтр</button>}
        </div>
      </div>
      <div className="property-grid">
        {filtered.map((property, index) => {
          const siluet = property.id === 'siluet';
          const office = siluet && format === 'office';
          const anchor = office ? '#office' : siluet && format === 'retail' ? '#retail' : '';
          const facts = catalogFacts(property, format);

          return (
            <Link className="property-card" key={property.id} href={'/obekty/' + property.slug + '/' + anchor}>
              <figure className="card-visual">
                {siluet ? <Photo kind={office ? 'office' : 'facade'} hero={index === 0}/> : <KulmanImage facade hero={index === 0}/>}
                <figcaption>{office ? 'Фото офиса' : siluet ? 'Визуализация фасада' : 'Обработанное фото'}</figcaption>
              </figure>
              <div className="offer-summary">
                <div className="offer-name">
                  <div>
                    <h2>{property.name}</h2>
                    <p><FeatureIcon name="pin"/>{property.address}</p>
                  </div>
                  <span className="offer-arrow" aria-hidden="true">↗</span>
                </div>
                <dl>
                  {facts.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="catalog-note">Доступность и условия — по запросу</p>
    </section>
  );
}

function catalogFacts(property: Property, format: string) {
  const values = Object.fromEntries(property.facts);
  if (property.id === 'kulman') {
    return [['Общая площадь', values['Площадь']], ['Этажность', values['Этажность']]];
  }
  if (format === 'office') {
    return [['Офисы', values['Административные помещения']], ['Офис № 593', values['Офис № 593']]];
  }
  const retailArea = ['Торговые площади', values['Площадь торговых помещений']];
  return format === 'retail'
    ? [retailArea, ['Помещения', values['Торговые помещения']]]
    : [retailArea, ['Офисы', values['Административные помещения']]];
}
