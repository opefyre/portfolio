import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import { AdjustOrLeaveIt } from '@/components/tools/AdjustOrLeaveIt';
import '@/components/tools/LabHero.css';

const title = "Adjust or Leave It?";
const seoTitle = "Deming Funnel Experiment Simulator";
const description = "Run Deming’s funnel experiment. Compare adjusting after every miss with leaving the setting alone, then see what happens when the process shifts.";
const url = '/tools/adjust-or-leave-it/';
const hero = heroes['adjust-or-leave-it'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'adjust-or-leave-it', title, seoTitle, seoDescription:description,
  date:'2026-12-03', updated:'2026-12-17', status:'published', topic:"Continuous improvement",
  summary:"Adjusting after every small miss can make a steady process less consistent. Watch it happen.",
  html:'', readingMinutes:1, words:200, keywords:["Deming funnel experiment", "process variation", "overadjustment"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><AdjustOrLeaveIt hero={<div className="lab-hero"><NoteHero note={guide} image={hero}/></div>}/></div><SiteFooter/></>;
}
