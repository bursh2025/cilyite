import Link from 'next/link';
import {getProperty} from '@/lib/content';
import units from '@/content/siluet-units.json';
import SiteIcon from './SiteIcon';

const siluet = getProperty('siluet')!;
const kulman = getProperty('kulman-1-4')!;
const links = [
  {
    title: 'Торговые помещения',
    detail: units.filter(u => u.bounds).length + ' помещений · ' + siluet.area + ' м²',
    href: '/obekty/siluet/#retail',
    sign: <path d="M4 42h40M8 42V20m32 0v22M4 16l5-9h30l5 9v1a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0v-1Zm10 0 3-9m7 9V7m10 9-3-9M8 35h17V25H8m21 17V25h7v17"/>,
  },
  {
    title: 'Офисы',
    detail: units.filter(u => !u.bounds).length + ' офиса · планы и 3D',
    href: '/obekty/siluet/#office',
    sign: <path d="M4 42h40M7 39V7h34v32M7 12h34M19 12v11m10-11v8M6 27h19v3H6zm2 3v12m15-12v12m6-11h7l3-9h4l-3 13H29v-4zm5 4v7M14 27l-2-6h7l2 6"/>,
  },
  {
    title: 'Здание целиком',
    detail: kulman.facts.find(([fact]) => fact === 'Этажность')?.[1] + ' · ' + kulman.area + ' м²',
    href: '/obekty/kulman-1-4/#floors',
    sign: <path d="M3 42h42M7 42V6h22v36M29 17h12v25M12 12h3m5 0h3m-11 6h3m5 0h3m-11 6h3m5 0h3m-11 6h3m5 0h3m11-7h2m-2 6h2m-2 6h2M15 42v-7h6v7"/>,
  },
];

export default function FormatLinks() {
  return (
    <nav className="formats" aria-label="Перейти к планировкам">
      {links.map(item => (
        <Link key={item.href} href={item.href}>
          <svg width="48" height="48" viewBox="0 0 48 48" stroke="currentColor" fill="none" strokeWidth="1.55"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.sign}</svg>
          <span>{item.title}<small>{item.detail}</small></span>
          <SiteIcon name="diagonal"/>
        </Link>
      ))}
    </nav>
  );
}
