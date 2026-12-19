'use client';

import Link from 'next/link';
import {useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import Identity from './Identity';
import Inquiry from './Inquiry';
import SiteIcon from './SiteIcon';

const links = [
  ['/#choose', 'Объекты'],
  ['/pomeshcheniya/', 'Все предложения'],
  ['/#location', 'На карте'],
  ['/kontakty/', 'Контакты'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const close = () => setOpen(false);
  return (
    <header className="masthead" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }} onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        close();
        menu.current?.focus();
      }
    }}>
      <Identity onClick={close}/>
      <div className="contact-tools" onClick={close}>
        <Inquiry purpose="callback" label={<><SiteIcon name="phone"/><span>Заказать звонок</span></>} className="phone-action"/>
      </div>
      <button className="mast-toggle" ref={menu} aria-expanded={open} aria-controls="main-nav"
        aria-label={open ? 'Закрыть меню' : 'Меню'} onClick={() => setOpen(!open)}>
        <SiteIcon name={open ? 'close' : 'menu'}/>
      </button>
      <nav className="mast-nav" id="main-nav" aria-label="Основная навигация" data-open={open}>
        {links.map(([href, text]) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
          onClick={close}>{text}<SiteIcon name="arrow"/></Link>)}
      </nav>
    </header>
  );
}
