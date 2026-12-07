export function start(root){
// Each visible carton represents one of the twelve starting boxes.
function allocate(a,b,shared){
  const used=[[],[]], remaining=[6,6];
  let pool=12;
  for(let turn=0;turn<Math.max(a,b);turn++){
    for(const shop of [0,1]){
      if(turn>=[a,b][shop])continue;
      if(shared ? pool>0 : remaining[shop]>0){
        used[shop].push(shop);
        pool--;
        remaining[shop]--;
      }
    }
  }
  return used;
}
function carton(x,y,shop){
  const palette=[['#87a8b0','#527580','#375964'],['#e1ae83','#ba805b','#925f40'],['#e2ddcf','#c8c0af','#aca493']][shop];
  return '<g transform="translate('+x+' '+y+')"><path d="M0 0l15 -7 15 7 -15 7z" fill="'+palette[0]+'"/><path d="M0 0l15 7v14L0 14z" fill="'+palette[1]+'"/><path d="M15 7l15 -7v14l-15 7z" fill="'+palette[2]+'"/></g>';
}
function tray(x,width,title,boxes){
  let drawing='<g transform="translate('+x+' 0)"><rect x="0" y="27" width="'+width+'" height="89" rx="8" fill="#d2cbbb"/><text x="6" y="19">'+title+'</text>';
  const columns=boxes.length/2;
  boxes.forEach((shop,i)=>{drawing+=carton(8+(i%columns)*33,47+Math.floor(i/columns)*32,shop)});
  return drawing+'</g>';
}
function render(a,b,shared){
  const used=allocate(a,b,shared), n=used.map(row=>row.length), filled=n[0]+n[1];
  const pad=(boxes,size)=>boxes.concat(Array(size-boxes.length).fill(2));
  const drawing=shared?tray(10,216,'One stock for both shops',pad(used.flat(),12)):tray(4,113,'Shop A',pad(used[0],6))+tray(125,113,'Shop B',pad(used[1],6));
  const row=(name,value)=>'<div class="line"><span>'+name+'</span><b>'+value+'</b></div>';
  root.querySelector(shared?'#shared':'#separate').innerHTML='<svg aria-hidden="true" viewBox="0 0 242 125" style="font:11px Funnel,sans-serif">'+drawing+'</svg><p><small>Blue: sent to A / Copper: sent to B / Grey: unused</small></p><p class="total">'+filled+' of '+(a+b)+' orders filled</p>'+row('Shop A',n[0]+' of '+a)+row('Shop B',n[1]+' of '+b)+row('Orders unfilled',a+b-filled)+row('Boxes left',12-filled);
  return filled;
}
function update(value){
  const [a,b]=value.split(',').map(Number);
  const own=render(a,b,false), pooled=render(a,b,true);
  const busy=a>b?'A':'B', quiet=a>b?'B':'A';
  let message;
  if(pooled>own){
    const extra=pooled-own;
    message='Separate shelves leave '+extra+' orders waiting at '+busy+' while '+extra+' boxes sit unused at '+quiet+'. Sharing those boxes fills all '+pooled+' orders.';
  }else if(own===a+b){
    message='Each shop has six orders and six boxes. Both layouts fill all twelve orders.';
  }else{
    message='Customers order '+(a+b)+' boxes, but only 12 are available. Both layouts leave '+(a+b-pooled)+' orders waiting.';
  }
  root.querySelector('#message').textContent=message;
}
root.querySelectorAll('input').forEach(input=>input.onchange=()=>update(input.value));
update('9,3');

}