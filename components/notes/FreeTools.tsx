import { TLink } from '@/components/shell/transitions';
import heroes from '@/content/tool-heroes.json';
import './FreeTools.css';

const tools = [
  {slug:'batch-vs-flow',title:'Batch vs Flow',summary:'Change how many pieces move together between steps.'},
  {slug:'queue-capacity',title:'Queue and Capacity',summary:'Send jobs together or space them out. Compare the waiting.'},
  {slug:'bottleneck-finder',title:'Bottleneck Finder',summary:'Choose a step to speed up and see when the order finishes.'},
  {slug:'adjust-or-leave-it',title:'Adjust or Leave It?',summary:'Compare a steady setting with adjustments after each miss.'},
  {slug:'faster-changeovers',title:'Faster Changeovers',summary:'Prepare before the stop and compare the gap between products.'},
  {slug:'project-delay-lab',title:'Project Delay Lab',summary:'Choose which task to shorten and watch the finish date.'},
  {slug:'ai-inspection-lab',title:'AI Inspection Lab',summary:'Adjust the camera and count missed cracks and good parts held for review.'},
  {slug:'move-less',title:'Move Less',summary:'Move supplies beside a packing bench and compare the walking distance per order.'},
  {slug:'shared-stock',title:'Shared Stock',summary:'Give two shops the same orders and compare separate shelves with one shared stock.'},
] as const;

export function FreeTools() {
  return <section className="free-tools frame" aria-labelledby="free-tools-title">
    <header><h2 id="free-tools-title">Free interactive tools</h2><p>Change a setting and watch what happens.</p></header>
    <ul>{tools.map(tool=><li key={tool.slug}><TLink href={`/tools/${tool.slug}/`}><img src={heroes[tool.slug].smallSrc} alt="" width={160} height={90} loading="lazy" decoding="async"/><span><strong>{tool.title}</strong><span>{tool.summary}</span></span></TLink></li>)}</ul>
  </section>;
}
