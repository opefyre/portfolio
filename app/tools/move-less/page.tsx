import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import Simulation from '@/components/tools/move-less/Simulation';
import '@/components/tools/LabHero.css';

const title = "Move Less";
const seoTitle = "Packing Station Layout Simulator for 5S";
const description = "Move boxes, tape and labels closer to the packing station. Play the pick route and compare metres walked per order.";
const url = '/tools/move-less/';
const hero = heroes['move-less'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'move-less', title, seoTitle, seoDescription:description,
  date:'2026-12-07', updated:'2026-12-17', status:'published', topic:"Continuous improvement",
  summary:"Rearrange a packing station and see how much walking you save.",
  html:'', readingMinutes:1, words:200, keywords:["Move Less"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><div className="lab-hero"><NoteHero note={guide} image={hero}/></div><Simulation/></div><SiteFooter/></>;
}
