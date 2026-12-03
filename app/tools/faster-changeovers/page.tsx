import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import { FasterChangeovers } from '@/components/tools/FasterChangeovers';
import '@/components/tools/LabHero.css';

const title = "Faster Changeovers";
const seoTitle = "Faster Changeovers: a free 3D SMED simulator";
const description = "Prepare the next job while a machine runs. Try a 3D changeover comparison, move preparation before the stop and see how much downtime remains.";
const url = '/tools/faster-changeovers/';
const hero = heroes['faster-changeovers'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'faster-changeovers', title, seoTitle, seoDescription:description,
  date:'2026-12-03', updated:'2026-12-03', status:'published', topic:"Continuous improvement",
  summary:"Prepare the next job before the machine stops. See how the same work can leave it idle for less time.",
  html:'', readingMinutes:1, words:200, keywords:["SMED simulator", "changeover time reduction", "external setup"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><FasterChangeovers hero={<div className="lab-hero"><NoteHero note={guide} image={hero}/></div>}/></div><SiteFooter/></>;
}
