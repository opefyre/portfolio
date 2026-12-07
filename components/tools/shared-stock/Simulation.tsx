'use client';
import {useEffect,useRef} from 'react';
import {start} from './run';
import './style.css';
const markup="<h2>Can we fill more orders with the boxes we already have?</h2><p>Both shops sell the same item. Compare keeping six boxes for each shop with letting either shop use any of the twelve. Each order needs one box.</p><fieldset><legend>Choose the orders for today</legend><label><input type=\"radio\" name=\"day\" value=\"9,3\" checked> A: 9 / B: 3</label><label><input type=\"radio\" name=\"day\" value=\"3,9\"> A: 3 / B: 9</label><label><input type=\"radio\" name=\"day\" value=\"6,6\"> A: 6 / B: 6</label><label><input type=\"radio\" name=\"day\" value=\"9,9\"> A: 9 / B: 9</label></fieldset><p id=\"message\" aria-live=\"polite\"></p><div class=\"boards\"><div class=\"board\"><h3>Separate shelves</h3><p>Each shop starts with six boxes and can use only its own.</p><div id=\"separate\"></div></div><div class=\"board\"><h3>Shared shelf</h3><p>Both shops draw from the same 12 boxes. Either can use any box.</p><div id=\"shared\"></div></div></div><article><h2>When does sharing help?</h2><p>Sharing helps when one shop has spare boxes and the other still has orders. Choose nine orders at each shop to see what happens when both run short.</p><details><summary>How the orders are filled</summary><p>Orders alternate between A and B, starting with A, until each shop has placed its orders. Each available box fills one order. The example assumes both shops can use shared stock immediately and there are no deliveries during the day.</p></details><a href=\"https://abosh.io/notes/inventory-risk-pooling/\">Read the inventory risk pooling example</a></article>";
export default function Simulation(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(root.current)return start(root.current)},[]);
 return <div className="packing-tool" data-tool-module="shared-stock" ref={root} dangerouslySetInnerHTML={{__html:markup}}/>;
}
