const shapes = {
  arrow: <path d="M3 12h17M13 5l7 7-7 7"/>,
  diagonal: <path d="M5 19 19 5M6 5h13v13"/>,
  down: <path d="M12 3v17m-7-7 7 7 7-7"/>,
  phone: <path d="m8 3 2 5-2.6 2.4a15 15 0 0 0 6.2 6.2L16 14l5 2v3c0 1.4-1.1 2.6-2.6 2.4A18 18 0 0 1 2.6 5.6C2.4 4.1 3.6 3 5 3Z"/>,
  date: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18m-12 5 2 2 4-4"/></>,
  menu: <path d="M2 5h20M2 12h20M2 19h20"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  expand: <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>,
};
export default function SiteIcon({name}: {name: keyof typeof shapes}) {
  return <svg className="site-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" width="20" height="20" aria-hidden="true">{shapes[name]}</svg>;
}
