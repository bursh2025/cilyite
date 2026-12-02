'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useState} from 'react';
import Inquiry from './Inquiry';

const navigation = [
  ['/#choose', 'Помещения'],
  ['/#location', 'На карте'],
  ['/#district-future', 'Перед просмотром'],
  ['/kontakty/', 'Контакты'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname.startsWith('/obekty/')) return null;

  return (
    <header className="header">
      <Link href="/" className="brand" onClick={() => setOpen(false)} aria-label="Коммерческая недвижимость — главная">
        <span className="brand-mark" aria-hidden="true" />
        <span className="site-description">НЕДВИЖИМОСТЬ<small>В ЦЕНТРЕ МИНСКА</small></span>
      </Link>
      <nav id="site-nav" aria-label="Основная навигация" className={open ? 'nav open' : 'nav'}>
        {navigation.map(([url, text]) => (
          <Link key={url} href={url} aria-current={pathname === url ? 'page' : undefined} onClick={() => setOpen(false)}>
            {text}
          </Link>
        ))}
      </nav>
      <div className="header-end">
        {pathname !== '/' && <Inquiry label="Консультация" className="header-consult" />}
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? 'Закрыть' : 'Меню'} <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
      </div>
    </header>
  );
}
