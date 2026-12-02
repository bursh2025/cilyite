import RetailFloorPlans from '@/components/RetailFloorPlans';
import KulmanImage from '@/components/KulmanImage';
import KulmanPropertyMedia from '@/components/KulmanPropertyMedia';
import OfficeExplorer from '@/components/OfficeExplorer';import ObjectDossier from '@/components/ObjectDossier';
import ObjectMap from '@/components/ObjectMap';
import Advantages from '@/components/Advantages';import KulmanGallery from '@/components/KulmanGallery';
import StructuredData from '@/components/StructuredData';import {notFound} from 'next/navigation';import Link from 'next/link';import {properties,getProperty} from '@/lib/content';import {metadata} from '@/lib/seo';import PropertyCarousel from '@/components/PropertyCarousel';import {propertySlides} from '@/lib/property-slides';import Inquiry from '@/components/Inquiry';import Faq from '@/components/Faq';import LegacyOfficeRedirect from '@/components/LegacyOfficeRedirect';
export function generateStaticParams(){return [...properties.map(p=>({slug:p.slug})),{slug:'open-space'}]}export const dynamicParams=false;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='open-space')return {...metadata('Офис в ТЦ «Силуэт»','Офис Open Space на Веры Хоружей, 1А','/obekty/siluet/'),robots:{index:false,follow:true}};const p=getProperty(slug);return p?metadata(p.name+' · '+p.address,p.intro,'/obekty/'+slug+'/'):{}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='open-space')return <LegacyOfficeRedirect/>;const p=getProperty(slug);if(!p)notFound();return <><StructuredData name={p.name} path={"/obekty/"+p.slug+"/"} property={p}/>{p.id === 'kulman' ? (
<section className="object-opening kulman-opening">
  <div className="kulman-intro">
    <nav className="object-crumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><Link href="/pomeshcheniya/">Объекты</Link></nav>
    <p className="kulman-city">Минск</p>
    <h1>{p.address}</h1>
    <p className="kulman-subtitle">{p.name}</p>
    <dl className="kulman-overview-facts">
      {p.facts.filter(([label]) => label === 'Площадь' || label === 'Этажность').map(([label, value]) => (
        <div key={label}><dt className="sr-only">{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
    <Inquiry object={p.id} className="listing-primary kulman-cta"/>
    <a className="kulman-facade-preview" href="#photos">
      <KulmanImage facade/>
      <span>Фото фасада <span aria-hidden="true">↓</span></span>
    </a>
  </div>
  <KulmanPropertyMedia/>
</section>
) : <section className="object-opening listing-hero listing-paper">
  <div className="listing-intro">
    <nav className="object-crumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><Link href="/pomeshcheniya/">Объекты</Link></nav>
    <p className="listing-kicker">Минск · {p.address}</p>
    <h1>{p.name}</h1>
    <p className="listing-lead">Торговые помещения от 4,4 до 90,2 м² и офис Open Space.</p>
    <div className="listing-actions"><Inquiry object={p.id} className="listing-primary"/><a href="#details" className="listing-link">Характеристики ↓</a></div>
  </div>
  <PropertyCarousel priority slides={propertySlides.siluet} title={p.name + ' — фотографии'}/>
</section>}<nav className="object-section-nav" aria-label="Разделы объекта"><a href="#advantages">Преимущества</a><a href="#details">Характеристики</a><a href={p.id==='kulman'?'#photos':'#office'}>{p.id==='kulman'?'Фото фасада':'Офис и планы'}</a><a href="#save-object">Карточка PDF</a><a href="#map">На карте</a></nav><Advantages object={p.id==='siluet'?'siluet':'kulman'}/><section id="details" className="section property-detail"><div><span className="eyebrow">О пространстве</span><h2>{p.id==='siluet'?'Торговля и офис по одному адресу':'Административный корпус 1к4'}</h2><p>{p.description}</p><p className="data-note">Характеристики и условия подтверждаются при обращении</p></div><dl className="facts">{p.facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>{p.id==='siluet'&&<><section className="section siluet-formats"><div id="retail" className="format-panel"><span className="eyebrow">01 / Торговля</span><h2>Торговые помещения</h2><p>1-й и 2-й этажи · 4,4–90,2 м²</p><a className="text-button" href="#retail-plans">Планы этажей ↓</a><Inquiry object="siluet" format="retail" label="Запросить торговые площади"/></div><div id="office" className="format-panel"><span className="eyebrow">02 / Офис</span><h2>Open Space</h2><p>Административное помещение для команды</p><Inquiry object="siluet" format="office" label="Запросить офис"/></div></section><RetailFloorPlans/><OfficeExplorer home/></>}{p.id==='kulman'&&<KulmanGallery/>}<ObjectDossier object={p.id}/><ObjectMap object={p.id as 'siluet'|'kulman'}/><Faq/></>}
