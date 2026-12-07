export function start(root){
const bench=[0,0], near=[[1,0],[0,1],[-1,0]], racks=[[6,0],[0,8],[-4,0]];
const names=['Boxes','Tape','Labels'], sequence=[0,2,1,2,0,2];
const choices=[...root.querySelectorAll('fieldset input')];
const play=root.querySelector('#play'),speed=root.querySelector('#speed');
let walked=0,running=false,last=0,frame=0;
function project([x,y],z=0){return [295+x*38+y*7,180-x*9+y*17-z*27]}
function polygon(points,color){return '<polygon points="'+points.map(p=>project(p,p[2]).join(',')).join(' ')+'" fill="'+color+'"/>'}
function block(x,y,w,d,h,colors,base=0){
 const a=[x-w/2,y-d/2],b=[x+w/2,y-d/2],c=[x+w/2,y+d/2],e=[x-w/2,y+d/2];
 const face=(pts,z)=>pts.map(p=>[...p,z]);
 return polygon([...face([e,c],base),...face([c,e],base+h)],colors[1])+polygon([...face([c,b],base),...face([b,c],base+h)],colors[2])+polygon(face([a,b,c,e],base+h),colors[0]);
}
function pos(i){return choices[i].checked?near[i]:racks[i]}
function distance(i){return Math.hypot(...pos(i))}
function draw(){
 const total=sequence.reduce((n,i)=>n+2*distance(i),0);
 let left=walked,step=0;
 while(step<5&&left>=2*distance(sequence[step])){left-=2*distance(sequence[step]);step++}
 const i=sequence[step],d=distance(i),target=pos(i),fraction=Math.max(0,1-Math.abs(1-left/d));
 const [px,py]=project(target.map(v=>v*fraction)),[bx,by]=project(bench),[tx,ty]=project(target);
 let art=polygon([[-5,-2],[7,-2],[7,9],[-5,9]],'#d6d1bf');
 art+='<path d="M'+bx+' '+by+' L'+tx+' '+ty+'" fill="none" stroke="#a75432" stroke-width="5" stroke-dasharray="7 4"/>';
 const stations=[{p:bench,label:'Bench',j:-1},...names.map((label,j)=>({p:pos(j),label,j}))].sort((a,b)=>project(a.p)[1]-project(b.p)[1]);
 for(const {p:[x,y],label,j} of stations){const [sx,sy]=project([x,y]);art+=block(x,y,1.3,1,.75,['#769699','#47676b','#344f52']);art+=block(x,y,.8,.66,.42,['#d7ad80','#ab7957','#885e43'],.75);if(j>=0&&choices[j].checked)continue;let offset=j<0?-50:38;art+='<text x="'+sx+'" y="'+(sy+offset)+'" text-anchor="middle">'+label+'</text>'}
 art+='<ellipse cx="'+px+'" cy="'+py+'" rx="9" ry="4" fill="#554e4460"/><rect x="'+(px-6)+'" y="'+(py-22)+'" width="12" height="22" rx="5" fill="#963e27"/><circle cx="'+px+'" cy="'+(py-25)+'" r="6" fill="#ba8965"/>';
 root.querySelector('#scene').innerHTML=art;
 const selected=names.map((name,index)=>({name,index})).filter(item=>choices[item.index].checked);
 const layout=selected.map(item=>item.name).join(' + ') || 'Usual shelves';
 const result=root.querySelector('#result');
 if(result.dataset.layout!==layout){
   result.dataset.layout=layout;
   result.textContent=(64-total)+' m saved per order';
   root.querySelector('#layout').textContent=selected.length?layout+' nearby':layout;
   root.querySelector('#routeTitle').textContent=selected.length?'Route with '+layout.toLowerCase()+' nearby':'Route with the usual shelves';
   root.querySelector('#total').textContent=total+' m';
   root.querySelector('#bar').style.width=(total/64*100)+'%';
   root.querySelector('#math').textContent=selected.map(({name,index})=>{
     const trips=sequence.filter(i=>i===index).length;
     const shorter=2*(Math.hypot(...racks[index])-distance(index));
     return name+' saves '+shorter+' m per trip × '+trips+' = '+(shorter*trips)+' m.';
   }).join(' ') || 'All supplies are on their usual shelves.';
 }
 root.querySelector('#counter').textContent=walked.toFixed(1)+' of '+total+' m walked';
 root.querySelector('#status').textContent=walked>=total?'Order packed. All six pickups complete.':'Pickup '+(step+1)+' of 6: '+names[i].toLowerCase()+(left>d?' back to the bench.':' from the shelf.');
 return total;
}
function tick(now){const total=sequence.reduce((n,i)=>n+2*distance(i),0);walked=Math.min(total,walked+(last?Math.min(now-last,100):0)*.004*Number(speed.value));last=now;draw();if(walked>=total){running=false;play.textContent='Replay route'}else frame=requestAnimationFrame(tick)}
for(const choice of choices) choice.onchange=()=>{walked=0;last=0;draw();play.textContent=running?'Pause':'Play route'};
play.onclick=()=>{running=!running;if(running){if(walked>=draw())walked=0;last=0;frame=requestAnimationFrame(tick)}else cancelAnimationFrame(frame);play.textContent=running?'Pause':'Play route'};
draw();

return ()=>cancelAnimationFrame(frame);
}