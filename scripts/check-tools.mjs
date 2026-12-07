import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { load } from 'cheerio';

const heroes = JSON.parse(readFileSync('content/tool-heroes.json','utf8'));
const sitemap = readFileSync('out/sitemap.xml','utf8');
const hub = load(readFileSync('out/notes/index.html','utf8'));
const newTools = ['adjust-or-leave-it','faster-changeovers','project-delay-lab','ai-inspection-lab','move-less','shared-stock'];
const incoming = ['control-charts-explained','smed-changeover-smaller-batches','fast-tracking-vs-crashing','ai-visual-inspection-roi','spaghetti-diagram-example','inventory-risk-pooling'];
const banned = /\b(?:delve|tap|leverage|unlock|navigate|testament|beacon|landscape|revolution|synergy|framework|crucial|vital|paramount|transforming|pioneering|revolutionary|seamlessly|meticulously|fostering|tapestry|game.changer|robust|seamless|cutting.edge|furthermore|moreover)\b|[\u2014\u00b7]/i;
assert.equal(Object.keys(heroes).length,9);
for (const [slug,hero] of Object.entries(heroes)) {
  const url=`https://abosh.io/tools/${slug}/`;
  assert.ok(sitemap.includes(`<loc>${url}</loc>`),`${slug}: sitemap`);
  assert.equal(hub(`a[href="/tools/${slug}/"]`).length,1,`${slug}: discoverable from Notes`);
  const $=load(readFileSync(`out/tools/${slug}/index.html`,'utf8'));
  assert.equal($('h1').length,1,`${slug}: one title`);
  for (const [src,budget] of [[hero.src,250000],[hero.smallSrc,150000]]) {
    assert.ok(statSync(`out${src}`).size<budget,`${slug}: hero size`);
    assert.ok($(`.note-hero img[srcset*="${src}"],.note-hero img[src="${src}"]`).length,`${slug}: responsive hero`);
  }
  if (!newTools.includes(slug)) continue;
  const main=$('main').clone();main.find('script,style').remove();
  const labels=$('[alt],[aria-label],meta[content]').map((_,el)=>$(el).attr('alt')||$(el).attr('aria-label')||$(el).attr('content')).get().join(' ');
  assert.ok(!banned.test(main.text()+' '+labels),`${slug}: reader-facing wording`);
  assert.equal($('[data-tool-module]').length,1,`${slug}: controls have a collection boundary`);
  const graphs=$('script[type="application/ld+json"]').map((_,el)=>JSON.parse($(el).text())).get();
  const app=graphs.flatMap(g=>g['@graph']??[g]).find(g=>g['@type']==='WebApplication');
  assert.equal(app?.url,url);assert.equal(app?.isAccessibleForFree,true);
  const note=load(readFileSync(`out/notes/${incoming[newTools.indexOf(slug)]}/index.html`,'utf8'));
  assert.ok(note(`a[href="/tools/${slug}/"]`).length,`${slug}: contextual incoming link`);
}
console.log('Verified nine tool pages and hub links; new tool copy, schema and contextual links passed.');
