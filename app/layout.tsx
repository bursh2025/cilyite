import PageEvents from '@/components/PageEvents';
import type {Metadata} from 'next';import localFont from 'next/font/local';import Header from '@/components/Header';import Footer from '@/components/Footer';import './globals.css';import './midnight.css';import './static-revision.css';import './discovery.css';import './district.css';import './office-tools.css';import './listing-home.css';import './property-pages.css';
import './kulman-overview.css';
import './site.css';
import './cover.css';
const display=localFont({src:'./fonts/Prata-Regular.ttf',variable:'--font-display',weight:'400',display:'swap'});const text=localFont({src:'./fonts/GolosText.ttf',variable:'--font-text',display:'swap'});
export const metadata:Metadata={title:{default:'Коммерческая недвижимость в центре Минска',template:'%s'},description:'Торговые помещения, офис Open Space и отдельное здание в центре Минска. Покупка и аренда, планировки и индивидуальные условия.',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ru" data-scroll-behavior="smooth"><body className={display.variable+' '+text.variable}><a className="skip-link" href="#main">К содержимому</a><Header/><PageEvents/><main id="main">{children}</main><Footer/></body></html>}