'use client';
import {withBasePath} from '@/lib/site-path';


import {useState} from 'react';
import {facadePhotos, insidePhotos} from '@/lib/property-slides';
import PropertyCarousel from './PropertyCarousel';
import PlanViewer from './PlanViewer';
import styles from './Plans.module.css';

const floors = [408, 398, 769, 996, 963];
const galleries = {Интерьер: insidePhotos, Фасад: facadePhotos};

export default function KulmanGallery() {
  const [floor, setFloor] = useState(1);
  const [gallery, setGallery] = useState<keyof typeof galleries>('Интерьер');

  return (
    <>
      <section className={'listing-paper ' + styles.section} id="photos" aria-labelledby="gallery-title">
        <h2 id="gallery-title">Фотографии корпуса</h2>
        <div className={styles.tabs} role="group" aria-label="Фотографии корпуса">
          {(['Интерьер', 'Фасад'] as const).map(item =>
            <button key={item} aria-pressed={gallery === item} onClick={() => setGallery(item)}>{item}</button>
          )}
        </div>
        <div className="kulman-photo-gallery">
          <PropertyCarousel key={gallery} slides={galleries[gallery]} title={'Кульман, 1к4 · ' + gallery}/>
        </div>
      </section>
      <section className={'listing-paper ' + styles.section} id="floors" aria-labelledby="floor-heading">
        <h2 id="floor-heading">Планы этажей</h2>
        <div className={styles.tabs} role="group" aria-label="Этаж корпуса">
          {floors.map((height, index) =>
            <button key={height} aria-pressed={floor === index + 1} onClick={() => setFloor(index + 1)}>{index + 1}-й</button>
          )}
        </div>
        <PlanViewer key={floor} src={withBasePath('/media/kulman/inside/floor-') + floor + '.webp'}
          alt={'Кульман, 1к4 · ' + floor + '-й этаж'} width={2681} height={floors[floor - 1]}/>
      </section>
    </>
  );
}
