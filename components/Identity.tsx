import Link from 'next/link';

export default function Identity({onClick}: {onClick?: () => void}) {
  return (
    <Link href="/" className="identity" aria-label="Недвижимость в центре Минска — главная" onClick={onClick}>
      <svg viewBox="0 0 42 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" aria-hidden="true">
        <path d="M3 38V12L22 3l10 5v12M9 35V15l13-6v31M15 32V18l7-3M22 18l17 8v14M28 40V21m5 19V24"/>
      </svg>
      <span>Недвижимость<small>в центре Минска</small></span>
    </Link>
  );
}
