import type { Metadata } from 'next';
import type { Note } from '@/lib/notes';
import { site } from '@/content/site';
import heroes from '@/content/tool-heroes.json';
import { NoteHero } from '@/components/notes/NoteHero';
import { SiteFooter } from '@/components/site/SiteFooter';
import { ProjectDelayLab } from '@/components/tools/ProjectDelayLab';
import '@/components/tools/LabHero.css';

const title = "Project Delay Lab";
const seoTitle = "Critical Path Simulator for Project Delays";
const description = "Delay one of two parallel tasks, then cut two days from either one. See which change moves the testing start and the project finish.";
const url = '/tools/project-delay-lab/';
const hero = heroes['project-delay-lab'];
export const metadata: Metadata = {
  title: seoTitle, description,
  alternates: { canonical: url },
  openGraph: { title: seoTitle, description, url, type: 'website', images: [{ url: hero.src, width: hero.width, height: hero.height, alt: hero.alt }] },
  twitter: { card: 'summary_large_image', title: seoTitle, description, images: [{url:hero.src,alt:hero.alt}] },
};
const guide: Note = {
  slug:'project-delay-lab', title, seoTitle, seoDescription:description,
  date:'2026-12-03', updated:'2026-12-17', status:'published', topic:"Project management",
  summary:"Shorten a task and watch whether testing starts sooner or the finish date stays put.",
  html:'', readingMinutes:1, words:200, keywords:["project delay simulator", "critical path tool", "project schedule recovery"], toc:[], videos:[],
};
export default function Page() {
  const structured = {'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication',name:title,description,url:site.url+url,image:site.url+hero.src,applicationCategory:'EducationalApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},author:{'@type':'Person',name:site.name,url:site.url+'/about/'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Notes',item:site.url+'/notes/'},{'@type':'ListItem',position:2,name:title,item:site.url+url}]}
  ]};
  return <><div className="paper" data-nav-tone="light"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><ProjectDelayLab hero={<div className="lab-hero"><NoteHero note={guide} image={hero}/></div>}/></div><SiteFooter/></>;
}
