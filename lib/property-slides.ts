import {withBasePath} from '@/lib/site-path';
export type Slide = {src: string; alt: string; caption: string; original?: string; aerial?: 'siluet'};

const siluetAerial:Slide={src:withBasePath('/media/district/district-aerial-v1-1200.webp'),alt:'Расположение ТЦ Силуэт на схематичном виде района сверху',caption:'Схема пеших маршрутов · расстояния ориентировочные',aerial:'siluet'};

export const officePhotos: Slide[] = [
  'Открытый зал и перегородки',
  'Рабочая зона у окон',
  'Зал со стороны входа',
  'Угловое остекление',
  'Вид из окна',
].map((description, index) => ({
  src: withBasePath('/media/siluet/units/593-') + (index + 1) + '.webp',
  alt: 'Офис № 593 · ' + description,
  caption: description + ' · предоставленный снимок',
}));

export const insidePhotos: Slide[] = [
  ['hall', 'Общий вид зала с колоннами'],
  ['windows', 'Зал со стороны окон'],
  ['partitions', 'Стеклянные перегородки'],
  ['skylight', 'Помещение с верхним светом'],
  ['stairs', 'Лестница'],
].map(([file, description]) => ({
  src: withBasePath('/media/kulman/inside/') + file + '.webp',
  alt: 'Кульман, 1к4 · ' + description,
  caption: description + ' · материалы объекта',
}));

export const facadePhotos: Slide[] = [
  {src:withBasePath('/media/kulman/facade-2-1536.webp'),original:withBasePath('/media/kulman/original-2.webp'),alt:'Фасад корпуса на Кульман 1к4',caption:'Обработанное фото'},
  {src:withBasePath('/media/kulman/facade-1-1536.webp'),original:withBasePath('/media/kulman/original-1.webp'),alt:'Вход и проезд корпуса Кульман 1к4',caption:'Обработанное фото'},
  {src:withBasePath('/media/kulman/facade-3-1536.webp'),original:withBasePath('/media/kulman/original-3.webp'),alt:'Двор перед корпусом Кульман 1к4',caption:'Обработанное фото'},
];

export const propertySlides: Record<'siluet' | 'kulman', Slide[]> = {
  siluet: [
      {src:withBasePath('/media/editorial/siluet-collage-v1-1200.webp'),alt:'Фасад и офис ТЦ «Силуэт» на фоне квартала',caption:'Коллаж · визуализация'},
      {src:withBasePath('/media/siluet/siluet-facade-ai-1280.webp'),alt:'Фасад ТЦ Силуэт',caption:'Визуализация фасада'},
      siluetAerial,
      officePhotos[0], officePhotos[3],
      {src:withBasePath('/media/concepts/office-3d-cutaway-v4-1536.webp'),alt:'Пустой офис, 3D-вид сверху',caption:'Объём помещения · 3D-визуализация'},
    ],
  kulman: [
      {src:withBasePath('/media/editorial/kulman-collage-v2-1200.webp'),alt:'Вид сверху с выделенным золотом корпусом и его фасад',caption:'Визуализация · контур условный'},
      {src:withBasePath('/media/hero/kulman-highlight-v4-1448.webp'),alt:'Вид сверху с условно выделенным корпусом Кульман 1к4',caption:'Визуализация · контур условный'},
      ...facadePhotos, insidePhotos[0],
    ],
};
