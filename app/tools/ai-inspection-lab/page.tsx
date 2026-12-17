import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import Simulation from '@/components/tools/ai-inspection-lab/Simulation';
import '@/components/tools/LabHero.css';

const title = "AI Inspection Lab";
const seoTitle = "AI Visual Inspection Threshold Simulator";
const description = "Change the inspection threshold for a batch of parts. Count missed cracks and good parts sent for review as you make the camera more or less strict.";
const url = '/tools/ai-inspection-lab/';
const hero = heroes['ai-inspection-lab'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'ai-inspection-lab', title, seoTitle, seoDescription:description,
  date:'2026-12-07', updated:'2026-12-17', status:'published', topic:"Industrial AI",
  summary:"Set the camera’s inspection threshold and see which parts need review.",
  html:'', readingMinutes:1, words:200, keywords:["AI Inspection Lab"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><div className="lab-hero"><NoteHero note={guide} image={hero}/></div><Simulation/></div><SiteFooter/></>;
}
