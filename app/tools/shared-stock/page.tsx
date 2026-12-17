import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import Simulation from '@/components/tools/shared-stock/Simulation';
import '@/components/tools/LabHero.css';

const title = "Shared Stock";
const seoTitle = "Inventory Risk Pooling Simulator";
const description = "Compare separate stock with shared inventory across two shops. Change their orders and see how many each setup can fill with the same 12 units.";
const url = '/tools/shared-stock/';
const hero = heroes['shared-stock'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'shared-stock', title, seoTitle, seoDescription:description,
  date:'2026-12-07', updated:'2026-12-17', status:'published', topic:"Supply chain",
  summary:"Compare separate stock and shared inventory across two shops.",
  html:'', readingMinutes:1, words:200, keywords:["Shared Stock"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><div className="lab-hero"><NoteHero note={guide} image={hero}/></div><Simulation/></div><SiteFooter/></>;
}
