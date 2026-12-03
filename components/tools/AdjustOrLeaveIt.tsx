'use client';
import Link from 'next/link';

import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { averageMiss, DROP_COUNT, fixedDrops, FLIGHT_MS, mm, runSnapshot, simulate, type Choice, type Drop, type Setup } from './funnel-model';
import './adjust-or-leave-it.css';

const Scene = lazy(() => import('./FunnelScene'));

function TopView({ drops, color }: { drops: readonly Drop[]; color: string }) {
  return <svg className="al-topview" viewBox="0 0 300 230" role="img" aria-label={`${drops.length} marble landings around the target`}>
    <rect x="8" y="8" width="284" height="214" rx="20" fill="#e6dfd1" />
    {[20, 50, 90].map(r => <circle key={r} cx="150" cy="115" r={r} fill="none" stroke="#b8ad96" />)}
    <circle cx="150" cy="115" r="4" fill="#637139" />
    {drops.map(d => <circle key={d.number} cx={150 + d.landing.x * 17} cy={115 + d.landing.z * 17} r="5" fill={color}><title>Drop {d.number}: {mm(d.miss)} mm from centre</title></circle>)}
  </svg>;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function View({ drops, busy, progress, color }: { drops: readonly Drop[]; busy: boolean; progress: number; color: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const target = host.current;
    if (!target) return;
    if (!('IntersectionObserver' in window)) { const frame = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(frame); }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setReady(true); observer.disconnect();
    }, { rootMargin: '200px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  const fallback = <TopView drops={busy ? drops.slice(0, -1) : drops} color={color} />;
  return <div ref={host} className="al-view" aria-hidden="true">
    {ready ? <SceneBoundary fallback={fallback}><Suspense fallback={<div className="al-loading">Loading the 3D view…</div>}><Scene drops={drops} busy={busy} color={color} progress={progress} /></Suspense></SceneBoundary> : null}
    {ready && <span className="al-scene-label al-target-caption">Target</span>}
    {ready && drops.length === 0 && <span className="al-scene-label al-funnel-caption">Funnel</span>}
    {drops.some(d => d.shift.x !== 0) && <span className="al-scene-label al-push-caption">Sideways push →</span>}
  </div>;
}

function Plot({ fixed, yours }: { fixed: readonly Drop[]; yours: readonly Drop[] }) {
  const [inspected, setInspected] = useState<number | null>(null);
  const [width, setWidth] = useState(880);
  const plot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = plot.current;
    if (!element) return;
    const update = () => setWidth(Math.max(300, Math.round(element.getBoundingClientRect().width)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const count = yours.length;
  const selected = Math.max(0, Math.min(inspected ?? count - 1, count - 1));
  const ceiling = Math.max(4, Math.ceil(Math.max(0, ...fixed.map(d => d.miss), ...yours.map(d => d.miss))));
  const right = width - 20;
  const span = right - 42;
  const x = (n: number) => 42 + (n - 1) / (DROP_COUNT - 1) * span;
  const y = (v: number) => 127 - v / ceiling * 105;
  const path = (drops: readonly Drop[]) => drops.map((d, i) => `${i ? 'L' : 'M'}${x(d.number)},${y(d.miss)}`).join(' ');
  const a = fixed[selected], b = yours[selected];
  return <section className="al-plot" aria-labelledby="al-plot-title">
    <div className="al-plot-heading"><h3 id="al-plot-title">Distance from centre</h3><span>Lower is closer</span></div>
    <div className="al-legend"><span><i className="al-key-fixed" />Copper funnel</span><span><i className="al-key-yours" />Blue funnel</span></div>
    <div ref={plot} className="al-plot-interaction" tabIndex={0} role="group" aria-label="Inspect the drops with the left and right arrow keys"
      onKeyDown={event => {
        if (!count) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault(); setInspected(Math.max(0, Math.min(count - 1, selected + (event.key === 'ArrowLeft' ? -1 : 1))));
        }
      }}
      onPointerDown={event => {
        if (!count) return;
        const box = event.currentTarget.getBoundingClientRect();
        const fraction = ((event.clientX - box.left) / box.width * width - 42) / span;
        setInspected(Math.max(0, Math.min(count - 1, Math.round(fraction * (DROP_COUNT - 1)))));
      }}
      onPointerMove={event => {
        if (!count) return;
        const box = event.currentTarget.getBoundingClientRect();
        const fraction = ((event.clientX - box.left) / box.width * width - 42) / span;
        setInspected(Math.max(0, Math.min(count - 1, Math.round(fraction * (DROP_COUNT - 1)))));
      }} onPointerLeave={() => setInspected(null)}>
      <svg viewBox={`0 0 ${width} 155`} role="img" aria-label={`${count} of 20 drops. Each line shows the distance of each marble from the target in millimetres.`}>
        {[0, ceiling / 2, ceiling].map(v => <g key={v}><line x1="42" x2={right} y1={y(v)} y2={y(v)} stroke="#24282b" strokeOpacity=".12" /><text x="30" y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        <text x="42" y="12">mm</text><text x="42" y="150">Drop 1</text><text x={right} y="150" textAnchor="end">20</text>
        <path d={path(fixed)} fill="none" stroke="#a65f3b" strokeWidth="2.5" strokeDasharray="5 4" />
        <path d={path(yours)} fill="none" stroke="#28647b" strokeWidth="3" />
        {a && b && <g><line x1={x(b.number)} x2={x(b.number)} y1="20" y2="127" stroke="#24282b" strokeOpacity=".25" /><circle cx={x(a.number)} cy={y(a.miss)} r="4" fill="#a65f3b" /><circle cx={x(b.number)} cy={y(b.miss)} r="5" fill="#28647b" /></g>}
      </svg>
    </div>
    <p className="al-plot-readout" aria-live="polite">{a && b ? <>Drop {b.number}<span>Copper {mm(a.miss)} mm</span><span>Blue {mm(b.miss)} mm</span></> : 'Each landing appears here after the marble drops.'}</p>
  </section>;
}

export function AdjustOrLeaveIt({ hero }: { hero: ReactNode }) {
  const [setup, setSetup] = useState<Setup>('steady');
  const [strategy, setStrategy] = useState<Choice>('correct');
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);
  const [reduced, setReduced] = useState(false);
  const moduleRef = useRef<HTMLElement>(null);
  const choices = useMemo(() => Array.from({length: DROP_COUNT}, (_, i) => i ? strategy : 'leave' as Choice), [strategy]);
  const yours = useMemo(() => simulate(choices, setup), [choices, setup]);
  const fixed = useMemo(() => fixedDrops(DROP_COUNT, setup), [setup]);
  const snapshot = runSnapshot(time, started);
  const { completed, done } = snapshot;
  const busy = snapshot.active;
  const shownYours = yours.slice(0, completed), shownFixed = fixed.slice(0, completed);
  const blueAverage = averageMiss(shownYours), copperAverage = averageMiss(shownFixed);
  const difference = (blueAverage ?? 0) - (copperAverage ?? 0);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!running || done) return;
    if (reduced) { const frame = requestAnimationFrame(() => { setTime(DROP_COUNT * FLIGHT_MS); setRunning(false); }); return () => cancelAnimationFrame(frame); }
    let frame = 0;
    let previous: number | null = null;
    const tick = (now: number) => {
      if (previous !== null) setTime(current => Math.min(DROP_COUNT * FLIGHT_MS, current + Math.min(100, now - previous!)));
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, done, reduced]);

  function restart(nextSetup = setup, nextStrategy = strategy, play = false) {
    setSetup(nextSetup); setStrategy(nextStrategy); setTime(0); setStarted(play); setRunning(play);
  }
  function toggle() {
    if (done) { restart(setup, strategy, true); return; }
    setStarted(true); setRunning(current => !current);
  }

  return <div className="al-page">
    {hero}
    <section className="al-intro" aria-label="What this experiment shows">
      <h2>Fixing every small miss can make things worse</h2>
      <p>A machine’s results vary a little even when nothing changes. If you adjust its setting after every result, you can add more variation.</p>
      <p>The funnel represents the machine’s setting. Aim for the green centre. Each pair of marbles gets the same small random nudge as it falls.</p>
      <a className="al-jump" href="#funnel-experiment" onClick={event => { event.preventDefault(); moduleRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' }); }}>See the comparison <span aria-hidden="true">↘</span></a>
    </section>

    <section id="funnel-experiment" data-tool-module ref={moduleRef} className="al-module" aria-label="Compare leaving a setting alone with adjusting after every result">
      <div className="al-toolbar">
        <div className="al-toolbar-top">
          <button type="button" className="al-run" onClick={toggle}><span aria-hidden="true">{running && !done ? 'Ⅱ' : '▶'}</span>{reduced ? 'Show results' : done ? 'Run again' : running ? 'Pause' : started ? 'Continue' : 'Run 20 drops'}</button>
          <strong className="al-count">{completed}<span> / {DROP_COUNT} drops</span></strong>
          <button type="button" className="al-restart" disabled={!started} onClick={() => restart()}>Start again</button>
        </div>
        <div className="al-settings">
          <label>Blue funnel<select aria-label="Blue funnel" value={strategy} onChange={event => restart(setup, event.target.value as Choice, running && !done)}><option value="correct">Move after each miss</option><option value="leave">Keep it still</option></select></label>
          <label>Drops<select aria-label="Drop conditions" value={setup} onChange={event => restart(event.target.value as Setup, strategy, running && !done)}><option value="steady">Same conditions</option><option value="shift">Sideways push after 10</option></select></label>
        </div>
        <p className="al-status" role="status">{!started ? 'Press Run. The copper funnel stays still; watch what the blue one does.' : done ? 'All 20 drops are down. Compare the average distances below.' : !running ? 'Paused. Press Continue to watch the remaining drops.' : setup === 'shift' && snapshot.visible >= 11 ? 'A sideways push now affects both funnels on every drop.' : strategy === 'correct' ? 'The blue funnel moves to cancel its last miss. The next marble gets a fresh random nudge.' : 'Both funnels stay still. Their drops will match.'}</p>
      </div>

      <div className="al-visual-key"><span><i className="al-target-key"/>Aim for the green centre</span><span><i className="al-last-key"/>Ring marks the latest marble</span></div>
      <div className="al-lanes">
        {[{ name: 'Leave it alone', hint: 'Copper funnel stays still', drops: fixed, shown: shownFixed, color: '#b46e45', style: 'fixed' }, { name: strategy === 'correct' ? 'Adjust each time' : 'Leave it alone', hint: strategy === 'correct' ? 'Blue funnel moves after each miss' : 'Blue funnel stays still too', drops: yours, shown: shownYours, color: '#357a95', style: 'yours' }].map(lane => <section key={lane.style} className={`al-lane al-${lane.style}`} aria-label={lane.style === 'fixed' ? 'Copper funnel, no adjustments' : 'Blue funnel, your selected approach'}>
          <header><div><h2>{lane.name}</h2><p>{lane.hint}</p></div><div className="al-score"><span>Average distance</span><strong>{averageMiss(lane.shown) === null ? 'Not started' : <>{mm(averageMiss(lane.shown)!)}<small> mm</small></>}</strong></div></header>
          <View drops={lane.drops.slice(0, snapshot.visible)} busy={busy} progress={snapshot.progress} color={lane.color} />
          <p className="al-lane-note">{lane.style === 'fixed' || strategy === 'leave' ? 'No adjustments between drops.' : !started ? 'Watch the funnel move before the next marble falls.' : completed < 1 ? 'The first drop gives it a miss to react to.' : 'Each move tries to cancel the previous miss.'}</p>
        </section>)}
      </div>
      <p className="al-score-help">Smaller average distance means the marbles landed closer to the target.</p>
      {done && <div className="al-result" role="status"><h3>{strategy === 'leave' ? 'Both funnels stayed still. Their results match.' : difference > .05 ? `Adjusting increased the average miss by ${mm(difference)} mm.` : difference < -.05 ? `Adjusting reduced the average miss by ${mm(-difference)} mm.` : 'The average distances were close.'}</h3>
        <p>{setup === 'steady' ? strategy === 'correct' ? 'The blue funnel tried to fix the last marble’s miss. The next marble got a different nudge, so that move could send it farther away. Try leaving the blue funnel still with the same drops.' : 'Now run the same drops with the blue funnel moving after every miss. Watch how its adjustments change the result.' : 'The sideways push was a lasting change. That is different from one stray result. Look for a pattern before deciding how to adjust a real machine.'}</p>
        <button type="button" onClick={() => restart(setup, strategy === 'correct' ? 'leave' : 'correct', true)}>{strategy === 'correct' ? 'Try keeping both still' : 'Try moving the blue funnel'}</button>
      </div>}
      <Plot fixed={shownFixed} yours={shownYours} />
    </section>

    <section className="al-explanation">
      <h2>Look for a change before changing the setting</h2>
      <p>For a filling machine, the funnel’s position is its setting and the marble landings represent the differences between bottles. One bottle below the target does not tell you how to adjust the machine. Look at several results before changing the setting.</p>
      <p>This is a small version of <a href="https://deming.org/explore/the-funnel-experiment/">Deming’s funnel experiment</a>. At work, a <Link href="/notes/control-charts-explained/" prefetch={false}>control chart</Link> helps you look for a change across several observations. Once you act, <Link href="/notes/did-it-hold/" prefetch={false}>check whether the improvement lasts</Link>.</p>
      <details className="al-method"><summary>How the drops are calculated</summary>
        <p>These are 20 simulated drops, reused on every replay. Both funnels receive the same independent random offsets, with a standard deviation of 1.15 mm in each direction. The second setup adds a lasting 3 mm sideways shift from drop 11.</p>
        <p>A landing equals the funnel position plus the offset and any shift. “Move after each miss” moves the blue funnel by the same distance as its last miss, in the opposite direction. It starts from its current position. This follows <a href="https://support.minitab.com/en-us/minitab/macro-library/macro-files/educational-macros/funnel/">the second adjustment rule</a>. The average miss is the mean straight-line distance from the centre. The rings are not acceptance limits.</p>
        <p>One short run can favour a correction by chance. Compare the pattern across drops before drawing a conclusion about a real process.</p>
      </details>
      {completed > 0 && <details className="al-values"><summary>See the {completed} completed {completed === 1 ? 'drop' : 'drops'}</summary><div className="al-table-scroll"><table><caption>Distance from centre, in millimetres</caption><thead><tr><th>Drop</th><th>Blue funnel</th><th>Copper distance</th><th>Blue distance</th></tr></thead><tbody>{shownYours.map((d, i) => <tr key={d.number}><td>{d.number}</td><td>{d.number === 1 ? 'First drop' : d.choice === 'correct' ? 'Moved' : 'Kept still'}</td><td>{mm(shownFixed[i].miss)}</td><td>{mm(d.miss)}</td></tr>)}</tbody></table></div></details>}
      <nav className="al-more" aria-label="More free operations tools"><span>More tools</span><Link href="/tools/batch-vs-flow/" prefetch={false}>Batch vs Flow</Link><Link href="/tools/queue-capacity/" prefetch={false}>Queue and Capacity</Link><Link href="/tools/bottleneck-finder/" prefetch={false}>Bottleneck Finder</Link></nav>
    </section>
  </div>;
}
