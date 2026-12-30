const popDocs=new Set(),$=id=>document.getElementById(id)||[...popDocs].map(d=>d.getElementById(id)).find(Boolean),cv=$('cv'),cx=cv.getContext('2d'),PX=300/25.4;
const DIE={W:104.775,D:26.9875,H:188.9125,TUCK:18,DUST:22,GLUE:14,R:12,BT:14};
const{W:PW_,D:PD,H:PH_}=DIE,Y0=PD+DIE.TUCK,Y1=Y0+PH_,XB=PD,XC=PD+PW_,XD=XC+PD,XE=XD+PW_;
const PANELS={Front:[XB,PW_,Y0,PH_],Back:[XD,PW_,Y0,PH_],Spine:[XC,PD,Y0,PH_],'Side spine':[0,PD,Y0,PH_],Top:[XB,PW_,DIE.TUCK,PD],Bottom:[XB,PW_,Y1,PD]};
const HIDE={bottom:'Bottom',side:'Side spine'};
const live=f=>Object.entries(PANELS).filter(([n])=>n!==HIDE[f]);
const panelAt=(x,y)=>live(docs.cover.fmt).map(e=>e[0]).find(k=>{const[a,w,t,h]=PANELS[k];return x>=a&&x<=a+w&&y>=t&&y<=t+h});
let active='Front';
const isBack=l=>l.isBg||((l.type==='img'||l.type==='rect'||l.type==='frame')&&l.w>=PW_*.9&&l.h>=PH_*.9);
function setBg(l){const L=D().L,k=!D().die||l.free?null:panelAt(l.x,l.y),[a,w,t,h]=k?PANELS[k]:[0,D().w,0,D().h],x=a+w/2,y=t+h/2;
 D().L=L.filter(o=>o===l||!(o.isBg&&Math.abs(o.x-x)<1&&Math.abs(o.y-y)<1));
 if(l.type==='img'){const z=Math.max(w/l.w,h/l.h);l.w*=z;l.h*=z}else{l.w=w;l.h=h}
 Object.assign(l,{x,y,rot:0,isBg:true,free:!k});D().L.splice(D().L.indexOf(l),1);D().L.unshift(l)}
function migrate(L){for(const l of L){l.x=l.x<103?l.x+XD:l.x<128?l.x-103+XC:l.x-128+XB;l.y+=Y0}return L}
function cutPath(f,gr='moon'){const{D,GLUE,R,DUST,BT}=DIE,b=XB,c=XC,d=XD,e=XE,y3=Y1+D+BT,m=Y0+PH_/2,
 notch=x=>gr!=='moon'?'':`L ${x+10.5} ${Y1} A 12.1875 12.1875 0 0 0 ${x-10.5} ${Y1}`,
 lid=`L ${b} ${R} Q ${b} 0 ${b+R} 0 L ${c-R} 0 Q ${c} 0 ${c} ${R} L ${c} ${Y0-DUST} L ${d-6} ${Y0-DUST} L ${d} ${Y0-7} L ${d} ${Y0} L ${e} ${Y0}`,
 foot=`L ${d} ${Y1} L ${d} ${Y1+7} L ${d-6} ${Y1+DUST} L ${c} ${Y1+DUST} L ${c} ${y3-R} Q ${c} ${y3} ${c-R} ${y3} L ${b+R} ${y3} Q ${b} ${y3} ${b} ${y3-R}`;
 if(f==='side')return new Path2D(`M ${b} ${Y0} ${lid} ${gr==='moon'?`V ${m-13.5} L ${e-8.8} ${m-11} V ${m+11} L ${e} ${m+13.5}`:''} V ${Y1} ${foot} L ${b} ${Y1} ${gr==='moon'?`V ${m+13.5} L ${b+8.8} ${m+11} V ${m-11} L ${b} ${m-13.5}`:''} Z`);
 const top=`M 0 ${Y0-7} L 6 ${Y0-DUST} L ${b} ${Y0-DUST} ${lid} L ${e+GLUE} ${Y0+5} L ${e+GLUE} ${Y1-12} L ${e} ${Y1}`;
 return new Path2D(f==='bottom'?`${top} ${notch((c+d)/2)} ${notch(b/2)} L 0 ${Y1} Z`:`${top} ${foot} L ${b} ${Y1+DUST} L 6 ${Y1+DUST} L 0 ${Y1+7} Z`)}
const holes=(f,gr)=>gr==='holes'?[XC+PD/2,...(f==='side'?[]:[PD/2])].map(x=>[x,Y1-28,8]):[];
const slits=f=>new Path2D(`M ${XB} ${Y0} v ${-DIE.DUST} M ${XC} ${Y0} v ${-DIE.DUST} M ${XB} ${DIE.TUCK} h 8 M ${XC} ${DIE.TUCK} h -8`+(f==='bottom'?'':` M ${XB} ${Y1} v ${DIE.DUST} M ${XC} ${Y1} v ${DIE.DUST} M ${XB} ${Y1+PD} h 8 M ${XC} ${Y1+PD} h -8`));
function slitPath(f,gr){const q=slits(f);for(const[x,y,z]of holes(f,gr)){q.moveTo(x+z,y);q.arc(x,y,z,0,7)}return q}
const foldPath=f=>new Path2D(`M ${XC} ${Y0} V ${Y1} M ${XD} ${Y0} V ${Y1} M ${XB} ${DIE.TUCK} H ${XC} `+(f==='side'?`M ${XB} ${Y0} H ${XD} M ${XB} ${Y1} H ${XD} M ${XB} ${Y1+PD} H ${XC}`:`M ${XB} ${Y0} V ${Y1} M ${XE} ${Y0} V ${Y1} M 0 ${Y0} H ${XD}`+(f==='bottom'?'':` M 0 ${Y1} H ${XD} M ${XB} ${Y1+PD} H ${XC}`)));
const docs={cover:{n:'Box cover',die:true,fmt:'closed',grip:'moon',w:XE+DIE.GLUE,h:Y1+PD+DIE.BT,bg:'#1d1930',L:[]},face:{n:'Face label',w:77.8,h:46,bg:'#f4f1e6',L:[]},spine:{n:'Spine label',w:147,h:18,bg:'#f4f1e6',L:[]}};
let cur='cover',sel=null,hist=[],S=1,Z=1,raf=0,view='box',rx=-12,ry=-30;
const D=()=>docs[cur],cache=new WeakMap;
function mk(o){return{name:'Layer',x:D().w/2,y:D().h/2,w:50,h:20,rot:0,op:100,blend:'source-over',on:true,br:100,ct:100,sat:100,hue:0,blur:0,sep:0,gray:0,cl:0,cr:0,ctop:0,cb:0,flip:false,...o}}
const txt=(t,o)=>mk({type:'text',name:t,text:t,gap:1.15,align:'center',bold:false,mode:'auto',size:14,color:'#f7c531',font:'Bungee',w:90,h:18,...o});
function snap(){hist.push({k:cur,bg:D().bg,bgs:{...D().bgs},fx:{...D().fx},L:D().L.map(l=>({...l}))});if(hist.length>25)hist.shift()}
function add(l){snap();if(D().die&&!l.free&&l.x===D().w/2&&l.y===D().h/2){const[a,w,t,h]=PANELS[active],k=Math.min(1,w*.95/l.w,h*.95/l.h);l.x=a+w/2;l.y=t+h/2;l.w*=k;l.h*=k;if(l.size)l.size*=k}D().L.push(l);sel=l;ui();draw()}
function filtered(l){const f=`brightness(${l.br}%) contrast(${l.ct}%) saturate(${l.sat}%) hue-rotate(${l.hue}deg) blur(${l.blur}px) sepia(${l.sep}%) grayscale(${l.gray}%)`;
 let c=cache.get(l.bm);if(!c||c.f!==f){const n=document.createElement('canvas');n.width=l.bm.width;n.height=l.bm.height;const g=n.getContext('2d');g.filter=f;g.drawImage(l.bm,0,0);c={f,n};cache.set(l.bm,c)}return c.n}
const fontOf=(l,z)=>`${l.bold?'700 ':''}${z*20}px "${l.font}",sans-serif`;
const asked=new Set(['Bungee','Archivo','Oswald','Impact','Georgia','Courier New','Arial']);
function useFont(n){if(asked.has(n))return;asked.add(n);const k=document.createElement('link');k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(n).replace(/%20/g,'+')+'&display=swap';
 k.onload=()=>document.fonts.load(`40px "${n}"`).then(draw);k.onerror=()=>{asked.delete(n);k.remove();say('Font not found: '+n)};document.head.append(k)}
const sty=(l,r,z)=>`${(r.b??l.bold)?'700 ':''}${z*(r.k||1)*20}px "${r.f||l.font}",sans-serif`;
function layout(g,l){const runs=l.runs||[{t:l.text}],gap=+l.gap||1.15;useFont(l.font);runs.forEach(r=>r.f&&useFont(r.f));
 let z=l.size,lines,wide,height;
 for(let n=0;n<60;n++){const W=a=>a.reduce((t,x)=>{g.font=sty(l,x.r,z);return t+g.measureText(x.t).width/20},0);lines=[];
  const paras=[[[]]];for(const r of runs)for(const part of r.t.split(/( |\n)/)){const P=paras.at(-1);if(part==='\n')paras.push([[]]);else if(part===' ')P.push([]);else if(part)P.at(-1).push({t:part,r})}
  for(const P of paras){let line=[];P.forEach((word,i)=>{const sp=i?[{t:' ',r:(word[0]||line.at(-1)||{r:{}}).r}]:[];const next=line.length?[...line,...sp,...word]:word;
     if(W(next)<=l.w){line=next;return}if(line.length)lines.push(line);line=[];
     if(l.mode==='fit'||W(word)<=l.w){line=word;return}
     for(const x of word)for(const ch of x.t){const c={t:ch,r:x.r};if(line.length&&W([...line,c])>l.w){lines.push(line);line=[]}line.push(c)}});lines.push(line)}
  wide=Math.max(...lines.map(W));const hs=lines.map(a=>z*gap*Math.max(...a.map(x=>x.r.k||1),a.length?0:1));height=hs.reduce((x,y)=>x+y,0);
  if(l.mode!=='fit'){l.h=height+z*.2}if(l.mode!=='fit'||(height<=l.h&&wide<=l.w))return{size:z,lines,hs,height,W};z*=.95}
 return{size:z,lines,hs:lines.map(()=>z*gap),height,W:()=>0}}
function drawText(g,l,T){g.textAlign='left';g.textBaseline='middle';let y=-T.height/2;g.scale(.05,.05);
 T.lines.forEach((line,i)=>{const w=T.W(line);let x=l.align==='left'?-l.w/2:l.align==='right'?l.w/2-w:-w/2;y+=T.hs[i]/2;
  for(const s of line){g.font=sty(l,s.r,T.size);g.fillStyle=s.r.c||l.color;g.fillText(s.t,x*20,y*20);x+=g.measureText(s.t).width/20}y+=T.hs[i]/2})}
let editing=null,showGuides=true;function unstyle(l,k){if(l.runs)l.runs=l.runs.map(r=>{const c={...r};delete c[k];return c})}
const SHAPES={rect:'Rectangle',round:'Rounded',ellipse:'Circle / oval',arch:'Arch',hexagon:'Hexagon',star:'Star',heart:'Heart',ticket:'Ticket'},
BORDERS={none:'No border',solid:'Solid',double:'Double',dashed:'Dashed',neon:'Neon glow',retro:'Retro stripes',polaroid:'Polaroid',film:'Film strip',tape:'Taped photo'},
SIZES={'31x21':'Collage 31×21','30x36':'Polaroid 30×36','30x30':'Square 30×30','27x40':'Poster 27×40','45x25':'Wide 45×25','95x54':'Big banner 95×54'};
let panning=null;
function shapePath(g,k,w,h,R){const a=w/2,b=h/2,poly=pts=>{pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};g.beginPath();
 if(k==='round')g.roundRect(-a,-b,w,h,Math.min(R,a,b));else if(k==='ellipse')g.ellipse(0,0,a,b,0,0,7);
 else if(k==='arch'){const c=Math.min(a,h);g.moveTo(-a,b);g.lineTo(-a,-b+c);g.ellipse(0,-b+c,a,c,0,Math.PI,2*Math.PI);g.lineTo(a,b);g.closePath()}
 else if(k==='hexagon')poly([[-a/2,-b],[a/2,-b],[a,0],[a/2,b],[-a/2,b],[-a,0]]);
 else if(k==='star')poly([...Array(10)].map((_,i)=>{const t=i*Math.PI/5-Math.PI/2,q=i%2?.5:1;return[Math.cos(t)*a*q,Math.sin(t)*b*q]}));
 else if(k==='heart'){g.moveTo(0,b);g.bezierCurveTo(-a*1.6,-b*.1,-a*.7,-b*1.5,0,-b*.45);g.bezierCurveTo(a*.7,-b*1.5,a*1.6,-b*.1,0,b)}
 else if(k==='ticket'){const c=Math.min(a,b)*.3;g.moveTo(-a,-b);g.lineTo(a,-b);g.arc(a,0,c,-Math.PI/2,Math.PI/2,true);g.lineTo(a,b);g.lineTo(-a,b);g.arc(-a,0,c,Math.PI/2,-Math.PI/2,true);g.closePath()}
 else g.rect(-a,-b,w,h)}
function drawFrame(g,l){const{w,h}=l,t=+l.bw,st=l.border,paper=st==='polaroid'||st==='film',shape=paper?'rect':l.shape,path=()=>shapePath(g,shape,w,h,+l.radius),m=g.getTransform(),px=Math.hypot(m.a,m.b);
 g.save();path();if(+l.shadow){g.shadowColor='#000a';g.shadowBlur=l.shadow*px;g.shadowOffsetY=l.shadow*px*.4}g.fillStyle=st==='film'?'#111':st==='polaroid'?l.color:'#3b3350';g.fill();g.restore();
 g.save();path();g.clip();let x=-w/2,y=-h/2,W=w,H=h;if(st==='polaroid'){x+=t;y+=t;W-=t*2;H-=t*5}if(st==='film'){y+=t*3;H-=t*6}
 g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.fillStyle='#3b3350';g.fillRect(x,y,W,H);
 if(l.pic){const k=Math.max(W/l.pic.width,H/l.pic.height)*l.zoom/100,iw=l.pic.width*k,ih=l.pic.height*k,lim=(v,d)=>Math.max(-Math.abs(d)/2,Math.min(Math.abs(d)/2,v));
  l.ix=lim(l.ix*w,iw-W)/w;l.iy=lim(l.iy*h,ih-H)/h;g.drawImage(filtered({...l,bm:l.pic}),x+(W-iw)/2+l.ix*w,y+(H-ih)/2+l.iy*h,iw,ih)}
 else{g.fillStyle='#fff';g.textAlign='center';g.scale(.05,.05);g.font=`${Math.min(W/8,H/4)*20}px Bungee,sans-serif`;g.fillText('PHOTO',0,(y+H/2)*20)}g.restore();
 const line=(width,color)=>{path();g.lineWidth=width*2;g.strokeStyle=color;g.stroke()};
 if(st==='solid'||st==='tape')line(t,l.color);else if(st==='double'){line(t*1.8,l.color);line(t*1.2,'#fff');line(t*.6,l.color)}
 else if(st==='dashed'){g.setLineDash([t*3,t*2]);line(t,l.color)}else if(st==='retro'){line(t*3,'#f7c531');line(t*2,'#ee4b2b');line(t,'#2aa7c9')}
 else if(st==='film'){g.fillStyle='#eee';for(let i=-w/2+t;i<w/2;i+=t*2.4)for(const yy of[-h/2+t*.8,h/2-t*2.2])g.fillRect(i,yy,t*1.3,t*1.4)}g.restore();
 if(st==='neon'){g.save();g.shadowColor=l.color;g.shadowBlur=t*4*px;path();g.lineWidth=t;g.strokeStyle=l.color;g.stroke();g.stroke();g.lineWidth=t*.3;g.strokeStyle='#fff';g.stroke();g.restore()}
 if(st==='tape'){g.fillStyle='#f3e7a8b0';for(const d of[-1,1]){g.save();g.translate(d*w/2,-h/2);g.rotate(d*.7);g.fillRect(-w*.14,-t*2,w*.28,t*4);g.restore()}}}
function labelPath(d){const q=new Path2D(),k=d.shape||'round';q.roundRect(0,0,d.w,d.h,k==='square'?0:k==='arch'?[d.h*.3,d.h*.3,3,3]:3);return q}
const FX0={fill:'none',c1:'#2b0a57',c2:'#e0338a',c3:'#ffb13b',angle:90,effect:'none',color:'#ffffff',size:6,strength:50,vignette:0,blur:0,bright:100,op:100};
let noise;const seeded=n=>()=>(n=(n*16807)%2147483647)/2147483647;
function drawBg(g,d){for(const n of['Whole sheet',...(d.die?Object.keys(PANELS):[])]){const f=d.fx?.[n],bm=d.bgs?.[n]?.bm;if(!f&&!bm)continue;const o={...FX0,...f},[x,w,y,h]=n==='Whole sheet'?[0,d.w,0,d.h]:PANELS[n],cx_=x+w/2,cy=y+h/2;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(o.fill!=='none'){const t=o.angle*Math.PI/180,L=(Math.abs(w*Math.cos(t))+Math.abs(h*Math.sin(t)))/2,q=o.fill==='radial'?g.createRadialGradient(cx_,cy,0,cx_,cy,Math.hypot(w,h)/2):o.fill==='conic'?g.createConicGradient(t,cx_,cy):g.createLinearGradient(cx_-Math.cos(t)*L,cy-Math.sin(t)*L,cx_+Math.cos(t)*L,cy+Math.sin(t)*L);
  q.addColorStop(0,o.c1);q.addColorStop(.5,o.c2);q.addColorStop(1,o.fill==='conic'?o.c1:o.c3);g.fillStyle=q;g.fillRect(x,y,w,h)}
 if(bm){const k=Math.max(w/bm.width,h/bm.height),m=g.getTransform(),px=Math.hypot(m.a,m.b),e=o.blur*2;g.globalAlpha=o.op/100;g.filter=`blur(${o.blur*px}px) brightness(${o.bright}%)`;g.drawImage(bm,(bm.width-w/k)/2,(bm.height-h/k)/2,w/k,h/k,x-e,y-e,w+e*2,h+e*2);g.filter='none';g.globalAlpha=1}
 effect(g,o,x,y,w,h);
 if(+o.vignette){const v=g.createRadialGradient(cx_,cy,Math.min(w,h)*.25,cx_,cy,Math.hypot(w,h)/2);v.addColorStop(0,'#0000');v.addColorStop(1,`rgba(0,0,0,${o.vignette/100})`);g.fillStyle=v;g.fillRect(x,y,w,h)}g.restore()}}
function effect(g,o,x,y,w,h){const k=o.effect;if(k==='none')return;const z=+o.size,R=seeded(7),dot=(a,b,c)=>{g.beginPath();g.arc(a,b,c,0,7);g.fill()};g.save();g.globalAlpha=o.strength/100;g.fillStyle=g.strokeStyle=o.color;g.lineWidth=z/10;
 if(k==='stripes')for(let i=-h;i<w;i+=z*2){g.beginPath();g.moveTo(x+i,y+h);g.lineTo(x+i+h,y);g.lineTo(x+i+h+z,y);g.lineTo(x+i+z,y+h);g.fill()}
 else if(k==='dots')for(let j=0,r=0;j<h;j+=z,r++)for(let i=r%2*z/2;i<w;i+=z)dot(x+i,y+j,z*.22);
 else if(k==='checker')for(let j=0,r=0;j<h;j+=z,r++)for(let i=r%2*z;i<w;i+=z*2)g.fillRect(x+i,y+j,z,z);
 else if(k==='grid'){for(let i=0;i<=w;i+=z)g.fillRect(x+i,y,z/12,h);for(let j=0;j<=h;j+=z)g.fillRect(x,y+j,w,z/12)}
 else if(k==='neon'){const top=y+h*.6;g.shadowColor=o.color;g.shadowBlur=12;g.beginPath();for(let i=-10;i<=10;i++){g.moveTo(x+w/2+i*z/2,top);g.lineTo(x+w/2+i*z*2,y+h)}for(let j=0,s=1;top+j<y+h;j+=s,s+=z/5){g.moveTo(x,top+j);g.lineTo(x+w,top+j)}g.stroke()}
 else if(k==='sunburst'){const a=x+w/2,b=y+h/2,L=Math.hypot(w,h),n=Math.max(8,Math.round(120/z));for(let i=0;i<n;i++){g.beginPath();g.moveTo(a,b);g.arc(a,b,L,i*2*Math.PI/n,(i+.5)*2*Math.PI/n);g.fill()}}
 else if(k==='stars')for(let i=0,n=w*h/z/2;i<n;i++)dot(x+R()*w,y+R()*h,R()**3*z/8+.1);
 else if(k==='scanlines')for(let j=0;j<h;j+=z/4)g.fillRect(x,y+j,w,z/10);
 else if(k==='glitch')for(let i=0;i<60;i++){g.fillStyle=['#00e5ff','#ff2bd6',o.color][i%3];g.fillRect(x+R()*w-10,y+R()*h,R()*z*8,R()*z/5+.2)}
 else if(k==='grain'){if(!noise){noise=document.createElement('canvas');noise.width=noise.height=256;const c=noise.getContext('2d'),im=c.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=R()*255;im.data.set([v,v,v,255],i)}c.putImageData(im,0,0)}
  g.globalCompositeOperation='overlay';const t=z*4;for(let i=0;i<w;i+=t)for(let j=0;j<h;j+=t)g.drawImage(noise,x+i,y+j,t,t)}
 g.restore()}
function render(g,d,s){g.save();g.scale(s,s);if(!d.die){g.clearRect(0,0,d.w,d.h);g.clip(labelPath(d))}g.fillStyle=d.bg;g.fillRect(0,0,d.w,d.h);
 drawBg(g,d);
 for(const l of d.L){if(!l.on||(l.guide&&g!==cx))continue;g.save();const T=l.type==='text'?layout(g,l):null;if(d.die&&!l.free){const k=panelAt(l.x,l.y);if(k){const[a,w,t,h]=PANELS[k];g.beginPath();g.rect(a,t,w,h);g.clip()}}g.globalAlpha=l.op/100;g.globalCompositeOperation=l.blend;g.translate(l.x,l.y);g.rotate(l.rot*Math.PI/180);if(l.flip)g.scale(-1,1);
  g.beginPath();const a=l.w/100,b=l.h/100;g.rect(-l.w/2+l.cl*a,-l.h/2+l.ctop*b,Math.max(0,l.w-(l.cl+l.cr)*a),Math.max(0,l.h-(l.ctop+l.cb)*b));g.clip();
  if(l.type==='frame'){g.restore();g.save();if(d.die&&!l.free){const k=panelAt(l.x,l.y);if(k){const[a,w,t,h]=PANELS[k];g.beginPath();g.rect(a,t,w,h);g.clip()}}g.globalAlpha=l.op/100;g.globalCompositeOperation=l.blend;g.translate(l.x,l.y);g.rotate(l.rot*Math.PI/180);if(l.flip)g.scale(-1,1);drawFrame(g,l)}
  else if(l.type==='img')g.drawImage(filtered(l),-l.w/2,-l.h/2,l.w,l.h);
  else if(l.type==='rect'){g.fillStyle=l.color;g.fillRect(-l.w/2,-l.h/2,l.w,l.h)}
  else if(l!==editing)drawText(g,l,T);
  g.restore()}
 if(d.die){const q=cutPath(d.fmt,d.grip),hole=new Path2D();hole.addPath(q);for(const[,[x,w,y,h]]of live(d.fmt))hole.rect(x,y,w,h);g.save();g.clip(hole,'evenodd');g.fillStyle='#fff';g.fillRect(0,0,d.w,d.h);
  const screen=g===cx;g.strokeStyle=screen?'#ff3d8b':'#ccc';g.lineWidth=screen?1.8:.5;g.beginPath();for(let i=-d.h;i<d.w;i+=screen?5:4){g.moveTo(i,d.h);g.lineTo(i+d.h,0)}g.stroke();g.restore();g.fillStyle='#fff';for(const[x,y,z]of holes(d.fmt,d.grip)){g.beginPath();g.arc(x,y,z,0,7);g.fill()}}
 g.restore()}
function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;const d=D(),st=$('stage'),r=devicePixelRatio||1;
 S=Math.min((st.clientWidth-30)/d.w,(st.clientHeight-30)/d.h)*Z;cv.style.width=d.w*S+'px';cv.style.height=d.h*S+'px';
 const W=Math.round(d.w*S*r),H=Math.round(d.h*S*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 cv.style.background=d.die?'#fff':'transparent';cv.style.boxShadow=d.die?'':'none';render(cx,d,S*r);cx.save();cx.scale(S*r,S*r);
 if(d.die&&showGuides){cx.save();cx.globalAlpha=.45;const out=new Path2D();out.rect(0,0,d.w,d.h);out.addPath(cutPath(d.fmt,d.grip));cx.fillStyle='#8888';cx.fill(out,'evenodd');cx.lineWidth=1/S;cx.strokeStyle='#e00';cx.stroke(cutPath(d.fmt,d.grip));cx.stroke(slitPath(d.fmt,d.grip));cx.setLineDash([2,1.5]);cx.strokeStyle='#0bd';cx.stroke(foldPath(d.fmt));cx.setLineDash([]);
  cx.font=`${11/S}px sans-serif`;cx.textAlign='left';cx.textBaseline='top';for(const[n,[a,w,t]]of live(d.fmt)){cx.fillStyle=n===active?'#8b3dff':'#000a';const tw=Math.min(w,cx.measureText(n).width+2);cx.fillRect(a,t,tw,13/S);cx.fillStyle='#fff';cx.fillText(n,a+1,t+1/S,w-2)}cx.restore()}
 cx.setLineDash([]);cx.strokeStyle='#ff2bd6';cx.lineWidth=1/S;if(drag?.gx!=null){cx.beginPath();cx.moveTo(drag.gx,0);cx.lineTo(drag.gx,d.h);cx.stroke()}if(drag?.gy!=null){cx.beginPath();cx.moveTo(0,drag.gy);cx.lineTo(d.w,drag.gy);cx.stroke()}
 if(sel&&$('tool').value==='move'){cx.translate(sel.x,sel.y);cx.rotate(sel.rot*Math.PI/180);cx.setLineDash([]);cx.strokeStyle='#8b3dff';cx.fillStyle='#fff';cx.lineWidth=1.5/S;cx.strokeRect(-sel.w/2,-sel.h/2,sel.w,sel.h);
  for(const[x,y]of[[sel.w/2,sel.h/2],[-sel.w/2,sel.h/2],[sel.w/2,-sel.h/2],[-sel.w/2,-sel.h/2],[0,-sel.h/2-18/S]]){cx.beginPath();cx.arc(x,y,6/S,0,7);cx.fill();cx.stroke()}}
 cx.restore();floatBar();clearTimeout(draw.t);draw.t=setTimeout(preview,150)})}
const local=(l,p)=>{const a=-l.rot*Math.PI/180,x=p.x-l.x,y=p.y-l.y;return{x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)}};
const pos=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/S,y:(e.clientY-b.top)/S}};
let drag=null;
function paint(p){const l=sel,q=local(l,p),g=l.bm.getContext('2d'),k=l.bm.width/l.w,x=((l.flip?-q.x:q.x)+l.w/2)*k,y=(q.y+l.h/2)*l.bm.height/l.h,o=drag.last||{x,y};
 g.save();g.globalCompositeOperation=$('tool').value==='erase'?'destination-out':'source-over';g.strokeStyle=$('bcol').value;g.lineCap='round';g.lineWidth=$('bsize').value*k;g.beginPath();g.moveTo(o.x,o.y);g.lineTo(x+.01,y);g.stroke();g.restore();drag.last={x,y};cache.delete(l.bm);draw()}
cv.onpointerdown=e=>{const p=pos(e);cv.setPointerCapture(e.pointerId);
 {const n=D().die&&panelAt(p.x,p.y);if(n){active=n;where.value=n}}
 if($('tool').value!=='move'){if(sel?.type!=='img')return say('Select an image layer first.');snap();const c=document.createElement('canvas');c.width=sel.bm.width;c.height=sel.bm.height;c.getContext('2d').drawImage(sel.bm,0,0);sel.bm=c;drag={m:'paint'};return paint(p)}
 if(panning&&panning===sel){const q=local(sel,p);if(Math.abs(q.x)<sel.w/2&&Math.abs(q.y)<sel.h/2){snap();drag={m:'pan',p,o:{...sel}};return}panning=null}
 let m='move';if(sel){const q=local(sel,p);if(Math.hypot(Math.abs(q.x)-sel.w/2,Math.abs(q.y)-sel.h/2)<12/S)m='size';else if(Math.hypot(q.x,q.y+sel.h/2+18/S)<12/S)m='rot'}
 if(m==='move'){sel=[...D().L].reverse().find(l=>{const q=local(l,p);return l.on&&!l.lock&&Math.abs(q.x)<l.w/2&&Math.abs(q.y)<l.h/2})||null;ui()}
 if(sel&&!sel.lock){snap();drag={m,p,o:{...sel}}}draw()};
cv.onpointermove=e=>{if(!drag)return;const p=pos(e),{m,o}=drag;if(m==='paint')return paint(p);
 if(m==='pan'){const a=local(o,drag.p),b=local(o,p);sel.ix=o.ix+(b.x-a.x)*(o.flip?-1:1)/o.w;sel.iy=o.iy+(b.y-a.y)/o.h;return draw()}
 if(m==='move'){sel.x=o.x+p.x-drag.p.x;sel.y=o.y+p.y-drag.p.y;snapTo(sel,drag)}
 else if(m==='rot'){let a=Math.round(Math.atan2(p.y-sel.y,p.x-sel.x)*180/Math.PI+90);if(a>180)a-=360;const n=Math.round(a/45)*45;sel.rot=Math.abs(a-n)<5?n:a}
 else{const k=Math.max(.05,Math.hypot(p.x-o.x,p.y-o.y)/Math.hypot(o.w/2,o.h/2));sel.w=o.w*k;sel.h=o.h*k;if(o.size)sel.size=o.size*k}draw()};
cv.onpointerup=cv.onpointercancel=()=>{drag=null;ui();draw()};
function el(t,props,par){const e=Object.assign(document.createElement(t),props);par?.append(e);return e}
function say(t){$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',5000)}
function ui(){$('tabs').replaceChildren(...Object.entries(docs).map(([k,d])=>el('button',{textContent:d.n,className:k===cur?'on':'',onclick(){cur=k;sel=null;ui();draw()}})));
 $('bg').value=D().bg;const box=$('layers');box.replaceChildren();
 [...D().L].reverse().forEach(l=>{const r=el('div',{className:'ly'},box),act=(t,title,f)=>el('button',{textContent:t,title,onclick(){snap();f();ui();draw()}},r);
  el('button',{textContent:l.name,className:l===sel?'on':'',onclick(){sel=l;ui();draw()}},r);
  const move=n=>()=>{const L=D().L,i=L.indexOf(l),j=i+n;if(L[j])[L[i],L[j]]=[L[j],L[i]]};
  act(l.on?'👁':'–','Show or hide',()=>l.on=!l.on);act('↑','Move up',move(1));act('↓','Move down',move(-1));
  act('⧉','Duplicate',()=>D().L.push(sel={...l,x:l.x+4,y:l.y+4}));act('✕','Delete',()=>{D().L.splice(D().L.indexOf(l),1);if(sel===l)sel=null})});
 if(!D().L.length)box.textContent='Add an element or drop a file to start.';
 const P=$('props');P.replaceChildren();if(!sel)return;el('h2',{textContent:'Layer settings'},P);const l=sel;
 const area=cur==='cover'?el('select',{},el('label',{textContent:'Align to'},P)):null,A={Page:[0,D().w,0,D().h],...PANELS};
 if(area){for(const k in A)el('option',{textContent:k},area);area.value=panelAt(l.x,l.y)||'Page'}
 for(const[n,fx,fy]of[['Center',.5,.5],['Center ↔',.5],['Center ↕',null,.5],['Left',0],['Right',1],['Top',null,0],['Bottom',null,1]])el('button',{textContent:n,onclick(){snap();const[a,w,t,h]=area?A[area.value]:[0,D().w,0,D().h];if(fx!=null)l.x=a+l.w/2+(w-l.w)*fx;if(fy!=null)l.y=t+l.h/2+(h-l.h)*fy;draw()}},P);
 el('button',{textContent:'Fill area',onclick(){snap();const[a,w,t,h]=area?A[area.value]:[0,D().w,0,D().h];l.x=a+w/2;l.y=t+h/2;l.rot=0;const k=Math.max(w/l.w,h/l.h);if(l.type==='img'){l.w*=k;l.h*=k}else{l.w=w;l.h=h}ui();draw()}},P);
 const field=(n,k,type,min,max)=>{const w=el('label',{textContent:n},P),i=el(type==='area'?'textarea':'input',type==='area'?{}:{type,min,max},w);i.value=l[k];let p;
  i.oninput=()=>{if(!p){snap();p=1}l[k]=type==='range'||type==='number'?+i.value:i.value;if(k==='text')delete l.runs;if(k==='color')unstyle(l,'c');if(k==='text'&&!['Credits','Specs','Disclaimer'].includes(l.name))l.name=l.text.slice(0,20);draw()};i.onchange=()=>{p=0}};
 const pick=(n,k,opts)=>{const s=el('select',{},el('label',{textContent:n},P));for(const[v,t]of opts)el('option',{value:v,textContent:t},s);s.value=l[k];s.onchange=()=>{snap();l[k]=s.value;if(k==='font')unstyle(l,'f');draw()}};
 if(l.type==='text'){field('Text','text','area');field('Size','size','range',2,60);pick('Font','font',fonts.map(f=>[f,f]))}
 if(l.type!=='img')field('Color','color','color');
 field('Width','w','range',2,300);field('Height','h','range',2,250);
 field('Rotate','rot','range',-180,180);field('Opacity','op','range',0,100);
 pick('Blend','blend',[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['difference','Difference']]);
 field('Crop left','cl','range',0,90);field('Crop right','cr','range',0,90);field('Crop top','ctop','range',0,90);field('Crop bottom','cb','range',0,90);
 if(l.type==='img'&&!l.frame)el('button',{textContent:'Put inside a frame',onclick(){snap();Object.assign(l,{type:'frame',pic:l.bm,bm:null,shape:'rect',border:'solid',bw:1.2,radius:4,shadow:0,zoom:100,ix:0,iy:0,color:'#f0207a'});ui();draw()}},P);
 if(l.type==='frame'){el('button',{textContent:'Change photo',onclick:e=>pickFiles(e.target.ownerDocument)},P);pick('Shape','shape',Object.entries(SHAPES));pick('Border','border',Object.entries(BORDERS));pick('Thickness','bw',[.4,.8,1.2,2,3,4.5].map(v=>[v,v+' mm']));field('Corners','radius','range',0,20);field('Shadow','shadow','range',0,8);field('Photo zoom','zoom','range',100,500);
  for(const[n,k,a,b]of[['Brightness','br',0,200],['Contrast','ct',0,200],['Saturation','sat',0,200],['Grayscale','gray',0,100],['Sepia','sep',0,100]])field(n,k,'range',a,b)}
 if(l.type==='text'){pick('Line spacing','gap',[['0.95','Tight'],['1.15','Normal'],['1.4','Loose'],['1.8','Very loose']]);pick('Align','align',[['left','Left'],['center','Center'],['right','Right']]);pick('Box','mode',[['auto','Grow with text'],['fit','Shrink to fit']]);
  el('button',{textContent:'Bold',onclick(){snap();unstyle(l,'b');l.bold=!l.bold;draw()}},P);
  const g=el('input',{placeholder:'Any Google Font name',ariaLabel:'Google Font name'},P);el('button',{textContent:'Add Google Font',onclick(){const n=g.value.trim();if(!n)return;snap();if(!fonts.includes(n))fonts.push(n);l.font=n;ui();draw()}},P)}
 if(l.type!=='text')el('button',{textContent:l.guide?'Stop using as guide':'Use as guide (never prints)',onclick(){snap();l.guide=!l.guide;l.lock=l.guide;l.op=l.guide?30:100;ui();draw()}},P);
 if(l.type!=='text')el('button',{textContent:'Set as background',onclick(){snap();setBg(l);ui();draw()}},P);
 if(D().die)el('button',{textContent:l.free?'Crosses folds: ON':'Crosses folds: OFF',onclick(){snap();l.free=!l.free;ui();draw()}},P);
 el('button',{textContent:'Flip',onclick(){snap();l.flip=!l.flip;draw()}},P);
 if(l.type==='img')[['Brightness','br',0,200],['Contrast','ct',0,200],['Saturation','sat',0,200],['Hue','hue',-180,180],['Blur','blur',0,20],['Sepia','sep',0,100],['Grayscale','gray',0,100]].forEach(([n,k,a,b])=>field(n,k,'range',a,b))}
async function addFiles(files){for(const f of files){
 if(/\.txt$/i.test(f.name)){const t=(await f.text()).slice(0,3000);add(txt(t,{mode:'fit',name:f.name,w:Math.min(D().w*.9,95),h:D().h*.7,size:Math.max(2.5,D().h/40),font:'Archivo',color:cur==='cover'?'#ffffff':'#1d1930'}));continue}
 if(/\.(ttf|otf|woff2?)$/i.test(f.name)){try{const n=f.name.replace(/\.\w+$/,''),ff=new FontFace(n,await f.arrayBuffer());document.fonts.add(await ff.load());fonts.push(n);asked.add(n);if(sel?.type==='text'){snap();sel.font=n}ui();draw();say('Font added: '+n)}catch{say('Could not load that font.')}continue}if(!f.type.startsWith('image/'))continue;try{const im=await createImageBitmap(f),k=Math.min(1,2400/Math.max(im.width,im.height)),c=el('canvas',{width:Math.round(im.width*k),height:Math.round(im.height*k)});c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 if(sel?.type==='frame'){snap();Object.assign(sel,{pic:c,zoom:100,ix:0,iy:0});if(files.length>1)sel=D().L.find(l=>l.type==='frame'&&!l.pic)||sel;ui();draw();continue}
 if(sel?.frame){snap();sel.bm=frameArt(sel.frame,sel.studio?'STUDIO LOGO':'',c);ui();draw();continue}
 const s=Math.min(D().w/c.width,D().h/c.height)*.8;add(mk({type:'img',name:f.name||'Image',bm:c,w:c.width*s,h:c.height*s}))}catch{say('Could not open that file. Try PNG, JPG, TXT or TTF.')}}}
$('bImg').onclick=()=>$('fImg').click();$('fImg').onchange=e=>{addFiles([...e.target.files]);e.target.value=''};
document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();addFiles([...e.dataTransfer.files])};document.onpaste=e=>addFiles([...e.clipboardData.files]);
const T=(n,t,o)=>[n,()=>{const d=D(),k=d.die?1:d.h/187;add(txt(t,{x:d.w/2,y:d.h/2,w:Math.min(d.w*.9,95),size:Math.max(3,o.s*Math.max(k,.35)),h:Math.max(5,o.s*Math.max(k,.35)*(t.split('\n').length+.3)),color:cur==='cover'?'#ffffff':'#1d1930',font:o.f||'Archivo',name:n}))}];
const B=(n,t,bg,fg,w,h,sz,rot=0)=>[n,()=>{snap();const q=PANELS[active],x=D().die?q[0]+q[1]/2:D().w/2,y=D().die?q[2]+q[3]/2:D().h/2,k=D().die?Math.min(1,q[1]/55,q[3]/22):Math.min(1,D().h/60);D().L.push(mk({type:'rect',name:n+' base',color:bg,x,y,w:w*k,h:h*k,rot}),sel=txt(t,{name:n,color:fg,x,y,w:w*k*.92,h:h*k,size:sz*k,rot}));ui();draw()}];
for(const[title,items]of[['Text',[T('Title','MOVIE TITLE',{s:15,f:'Bungee'}),T('Tagline','Some tapes should never be rewound.',{s:6}),T('Synopsis','Type or import your synopsis here. Long lines wrap inside the box.',{s:5}),T('Credits','DIRECTED BY  YOUR NAME\nSTARRING  YOUR FRIENDS',{s:4})]],
['Stickers',[B('Rewind','BE KIND\nREWIND','#f7c531','#1d1930',34,18,6,-8),B('New release','NEW RELEASE','#ee4b2b','#ffffff',48,11,5.5),B('VHS badge','VHS','#000000','#ffffff',28,12,9),B('Rating','PG-13','#ffffff','#000000',22,10,6),B('Price','$2.99','#2aa7c9','#000000',24,12,7,10)]],
['Shapes',[['Rectangle',()=>add(mk({type:'rect',name:'Rectangle',color:'#ee4b2b',w:D().w*.4,h:D().h*.2}))],['Full background',()=>{snap();const l=mk({type:'rect',name:'Full background',color:'#5b2bd9',free:true});D().L.push(l);setBg(l);sel=l;ui();draw()}]]]]){
 el('h2',{textContent:title},$('add'));for(const[n,f]of items)el('button',{textContent:n,onclick:f},$('add'))}
$('bPdf').onclick=()=>{if(!window.jspdf)return say('PDF tool did not load. Use Export PNG.');const d=D(),c=el('canvas',{width:Math.round(d.w*PX),height:Math.round(d.h*PX)});render(c.getContext('2d'),d,PX);
 const p=new jspdf.jsPDF({orientation:'l',unit:'mm',format:'a3'}),x=(420-d.w)/2,y=(297-d.h)/2;p.addImage(c.toDataURL('image/jpeg',.95),'JPEG',x,y,d.w,d.h);p.setLineWidth(.2);
 for(const gx of cur==='cover'?[0,103,128,231]:[0,d.w]){p.line(x+gx,y-8,x+gx,y-2);p.line(x+gx,y+d.h+2,x+gx,y+d.h+8)}for(const gy of[0,d.h]){p.line(x-8,y+gy,x-2,y+gy);p.line(x+d.w+2,y+gy,x+d.w+8,y+gy)}
 save(`vhs-${cur}-a3.pdf`,p.output('blob'))};
const fonts=['Oswald','Bungee','Archivo','Anton','Bebas Neue','Bangers','Luckiest Guy','Permanent Marker','Rock Salt','Creepster','Nosifer','Monoton','Press Start 2P','VT323','Orbitron','Audiowide','Righteous','Lobster','Pacifico','Caveat','Shrikhand','Rubik Glitch','Special Elite','Playfair Display','Cinzel','Fredoka','Montserrat','Roboto Condensed','Impact','Georgia','Courier New'];
onkeydown=e=>{if(editing||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();return $('bUndo').click()}if(!sel)return;
 const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();snap();const k=e.shiftKey?5:.5;sel.x+=m[0]*k;sel.y+=m[1]*k;ui();draw()}
 else if(e.key==='Delete'||e.key==='Backspace'){snap();D().L.splice(D().L.indexOf(sel),1);sel=null;ui();draw()}};
$('bg').oninput=e=>{D().bg=e.target.value;draw()};$('tool').onchange=draw;
$('bUndo').onclick=()=>{const h=hist.pop();if(!h)return say('Nothing to undo.');cur=h.k;D().bg=h.bg;D().bgs=h.bgs;D().fx=h.fx;D().L=h.L;sel=null;ui();draw()};
const dl=window.claude?.use?window.claude.use('downloads'):Promise.resolve(null);
async function save(filename,data){try{const d=await dl;if(d)await d.save({filename,data});else{const a=el('a',{href:URL.createObjectURL(data),download:filename});a.click()}}catch{say('The file was not saved.')}}
$('bPng').onclick=()=>{const d=D(),c=el('canvas',{width:Math.round(d.w*PX),height:Math.round(d.h*PX)});render(c.getContext('2d'),d,PX);c.toBlob(b=>save(`vhs-${cur}-${d.w}x${d.h}mm.png`,b))};
$('bSave').onclick=()=>save('vhs-project.json',new Blob([JSON.stringify(docs,(k,v)=>(k==='bm'||k==='pic')&&v?v.toDataURL():v)],{type:'application/json'}));
$('bOpen').onclick=()=>$('fPrj').click();
$('fPrj').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());for(const k in docs){for(const l of (j[k]||=j[{cover:'capa',spine:'lomb'}[k]]).L)for(const n of['bm','pic'])if(l[n]){const im=new Image;im.src=l[n];await im.decode();const c=el('canvas',{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);l[n]=c}docs[k].L=k==='cover'&&!j[k].die?migrate(j[k].L):j[k].L;docs[k].bg=j[k].bg;docs[k].bgs=await reviveBgs(j[k].bgs);docs[k].fx=j[k].fx||{};if(k==='cover'){docs[k].fmt=j[k].fmt||'closed';$('fmt').value=docs[k].fmt;docs[k].grip=j[k].grip||'moon';$('grip').value=docs[k].grip}if(k==='face'){docs[k].shape=j[k].shape||'round';$('shape').value=docs[k].shape}}sel=null;hist=[];ui();draw()}catch{say('That file is not a valid project.')}e.target.value=''};
const K=2;
function face(par,w,h,tf,doc,sx=0,sw,sy=0){const c=el('canvas',{width:w*K*2,height:h*K*2},par);c.style.cssText=`width:${w*K}px;height:${h*K}px;transform:translate(-50%,-50%) ${tf}`;const g=c.getContext('2d');
 if(doc){const s=c.width/(sw||doc.w);g.translate(-sx*s,-sy*s);render(g,doc,s)}return[c,g]}
function preview(){const b=el('div',{className:'box'}),t=view==='box',W=t?PW_:187,H=t?PH_:103,d=t?PD:25,C=docs.cover;
 const z=v=>`translateZ(${v*K}px)`;
 const solid=(c,g)=>{g.fillStyle='#16151a';g.beginPath();g.roundRect(0,0,c.width,c.height,t?0:c.width*.025);g.fill()};
 if(t){const f=(w,h,tf,n)=>{if(n===HIDE[C.fmt])return solid(...face(b,w,h,tf));const[x,pw,y]=PANELS[n];face(b,w,h,tf,C,x,pw,y)};f(W,H,z(d/2),'Front');f(W,H,'rotateY(180deg) '+z(d/2),'Back');f(d,H,'rotateY(-90deg) '+z(W/2),'Side spine');f(d,H,'rotateY(90deg) '+z(W/2),'Spine');f(W,d,'rotateX(90deg) '+z(H/2),'Top');f(W,d,'rotateX(-90deg) '+z(H/2),'Bottom')}
 else{const[c,g]=face(b,W,H,z(d/2));solid(c,g);const u=c.width/W;g.fillStyle='#4a4754';for(const x of[38,149]){g.beginPath();g.arc(x*u,50*u,17*u,0,7);g.fill()}
  const lab=el('canvas',{width:78*u,height:46*u});render(lab.getContext('2d'),docs.face,u);g.drawImage(lab,54.5*u,28*u);
  const[tc,tg]=face(b,W,d,'rotateX(90deg) '+z(H/2));solid(tc,tg);const lb=el('canvas',{width:147*u,height:18*u});render(lb.getContext('2d'),docs.spine,u);tg.drawImage(lb,20*u,3.5*u);
  solid(...face(b,W,H,'rotateY(180deg) '+z(d/2)));solid(...face(b,W,d,'rotateX(-90deg) '+z(H/2)));for(const a of[90,-90])solid(...face(b,d,H,`rotateY(${a}deg) `+z(W/2)))}
 $('pv').replaceChildren(b);turn()}
function turn(){const b=$('pv').firstChild;if(b)b.style.transform=`scale(${Math.min(1,$('pv').clientWidth/(view==='box'?280:430))}) rotateX(${rx}deg) rotateY(${ry}deg)`}
let od=null;$('pv').onpointerdown=e=>{od=e;$('pv').setPointerCapture(e.pointerId)};$('pv').onpointerup=$('pv').onpointercancel=()=>od=null;
$('pv').onpointermove=e=>{if(!od)return;ry+=(e.clientX-od.clientX)/2;rx-=(e.clientY-od.clientY)/2;od=e;turn()};
for(const[id,v]of[['vBox','box'],['vTape','tape']])$(id).onclick=()=>{view=v;$('vBox').className=v==='box'?'on':'';$('vTape').className=v==='tape'?'on':'';preview()};
onresize=draw;
docs.cover.L=[mk({type:'rect',name:'Stripe',x:179.5,y:150,w:103,h:14,color:'#ee4b2b'}),txt('MY MOVIE',{x:179.5,y:40}),txt('MY MOVIE',{x:115.5,y:93,rot:90,size:10,w:150,h:14}),txt('Synopsis goes here',{x:51,y:50,size:7,color:'#ffffff'})];
docs.face.L=[txt('MY MOVIE',{x:39,y:23,size:9,w:70,color:'#1d1930'})];docs.spine.L=[txt('MY MOVIE',{x:73,y:9,size:9,w:130,color:'#1d1930'})];
function snapTo(l,g){const d=D(),size=o=>Math.abs(o.rot)%180===90?[o.h,o.w]:[o.w,o.h],P=d.die?[[0,XB],[XB,XC],[XC,XD],[XD,XE]]:[[0,d.w]],mine=size(l);
 for(const[i,key,guide]of[[0,'x','gx'],[1,'y','gy']]){const spans=i?(d.die?[[DIE.TUCK,Y0],[Y0,Y1],[Y1,Y1+PD]]:[[0,d.h]]):P,t=[];
  for(const[a,b]of spans)t.push(a,(a+b)/2,b,a+3,b-3);
  for(const o of d.L)if(o!==l&&o.on){const c=o[key],h=size(o)[i]/2;t.push(c-h,c,c+h);const sp=spans.find(([a,b])=>c>=a&&c<=b);if(sp)t.push(sp[0]+sp[1]-c)}
  let best=6/S,move=0;g[guide]=undefined;for(const v of t)for(const off of[-mine[i]/2,0,mine[i]/2]){const df=v-(l[key]+off);if(Math.abs(df)<best){best=Math.abs(df);move=df;g[guide]=v}}l[key]+=move}}
const nav=$('add'),rail=el('div',{id:'rail'}),panels=el('div',{id:'panels'}),P={};
for(const node of[...nav.children]){if(node.tagName==='H2')P[node.textContent]=el('div',{},panels);P[Object.keys(P).at(-1)].append(node)}
P.Images=el('div',{},panels);P.Uploads=el('div',{},panels);nav.append(rail,panels);
function tab(n){for(const k in P)P[k].hidden=k!==n;for(const b of rail.children)b.className=b.textContent===n?'on':''}
for(const n of['Images','Text','Stickers','Shapes','Uploads'])el('button',{textContent:n,onclick:()=>tab(n)},rail);
el('h2',{textContent:'Uploads'},P.Uploads);el('button',{textContent:'Upload files',onclick:e=>pickFiles(e.target.ownerDocument)},P.Uploads);el('p',{textContent:'Images, .txt and fonts. You can also drag files in or paste a copied image.'},P.Uploads);
const I=P.Images;el('h2',{textContent:'Google Images'},I);
const q=el('input',{placeholder:'Movie, cartoon or series',ariaLabel:'Search'},I);
const kind=el('select',{ariaLabel:'Image type'},I);for(const[t,v]of[['All',''],['Title logo (PNG)','logo png transparent'],['Posters','movie poster high resolution'],['VHS covers','VHS cover'],['Characters (PNG)','character png transparent'],['Scenes / backgrounds','wallpaper HD']])el('option',{textContent:t,value:v},kind);
const go=el('button',{textContent:'Search'},I),key=el('input',{type:'password',placeholder:'Serper API key',ariaLabel:'Serper API key'},I);
el('a',{textContent:'Get a Serper key',href:'https://serper.dev/api-key',target:'_blank',rel:'noopener'},I);
const msg=el('p',{},I),res=el('div',{id:'res'},I),more=el('button',{textContent:'More results',hidden:true},I);
try{key.value=localStorage.serper||''}catch{}
key.onchange=()=>{try{localStorage.serper=key.value.trim()}catch{}};
let page=1,term='';
async function search(next){if(!next){page=1;term=`${q.value.trim()} ${kind.value}`;res.replaceChildren()}if(!q.value.trim())return msg.textContent='Type a title.';if(!key.value.trim())return msg.textContent='Paste your Serper key.';
 msg.textContent='Searching…';more.hidden=true;
 try{const r=await fetch('https://google.serper.dev/images',{method:'POST',headers:{'X-API-KEY':key.value.trim(),'content-type':'application/json'},body:JSON.stringify({q:term,page})});if(!r.ok)throw 0;const{images=[]}=await r.json();
  for(const im of images){const b=el('button',{title:`${im.title} (${im.imageWidth}×${im.imageHeight})`},res);el('img',{src:im.thumbnailUrl,alt:im.title,loading:'lazy'},b);
   b.onclick=async()=>{msg.textContent='Importing…';try{const x=await fetch('https://wsrv.nl/?output=png&w=2000&we&url='+encodeURIComponent(im.imageUrl));if(!x.ok)throw 0;const blob=await x.blob();await addFiles([new File([blob],im.title.slice(0,30),{type:blob.type})]);msg.textContent='Added.'}catch{msg.textContent='That site blocked the download. Try another image.'}}}
  msg.textContent=images.length?'Click an image to add it.':'No results.';more.hidden=!images.length}catch{msg.textContent='Search failed. Check your key and connection, and open this file in your browser.'}}
go.onclick=()=>search();more.onclick=()=>{page++;search(true)};q.onkeydown=e=>{if(e.key==='Enter')search()};
tab('Images');
const ft=el('div',{id:'ft',hidden:true},$('stage'));
for(const[t,title,f]of[['🔒','Lock or unlock',()=>sel.lock=!sel.lock],['⧉','Duplicate',()=>D().L.push(sel={...sel,x:sel.x+4,y:sel.y+4,lock:false})],['⬆ Forward','Bring forward',()=>shift(1)],['⬇ Back','Send backward',()=>shift(-1)],['🗑','Delete',()=>{D().L.splice(D().L.indexOf(sel),1);sel=null}]])
 el('button',{textContent:t,title,onclick(){if(!sel)return;snap();f();ui();draw()}},ft);
function shift(n){const L=D().L,i=L.indexOf(sel);if(L[i+n])[L[i],L[i+n]]=[L[i+n],L[i]]}
function floatBar(){ft.hidden=!sel||!!drag||!!editing;if(ft.hidden)return;const a=sel.rot*Math.PI/180,h=(Math.abs(sel.w*Math.sin(a))+Math.abs(sel.h*Math.cos(a)))/2;
 ft.style.left=Math.max(4,cv.offsetLeft+sel.x*S-ft.offsetWidth/2)+'px';let top=cv.offsetTop+(sel.y-h)*S-72;if(top<4)top=cv.offsetTop+(sel.y+h)*S+14;ft.style.top=top+'px'}
const foot=el('div',{id:'foot'});document.querySelector('main').after(foot);foot.append($('tabs'));
const zoom=el('input',{type:'range',min:50,max:300,value:100,ariaLabel:'Zoom'},foot),pct=el('span',{textContent:'100%'},foot);
zoom.oninput=()=>{Z=zoom.value/100;pct.textContent=zoom.value+'%';draw()};
const bar=el('div',{id:'tb',hidden:true},$('stage')),ed=el('div',{id:'ed',hidden:true,contentEditable:'true',spellcheck:false},$('stage'));
let range=null;
document.addEventListener('selectionchange',()=>{const x=getSelection();if(editing&&x.rangeCount&&ed.contains(x.anchorNode))range=x.getRangeAt(0).cloneRange()});
function apply(cmd,val){ed.focus();if(range){const x=getSelection();x.removeAllRanges();x.addRange(range)}
 document.execCommand('styleWithCSS',false,cmd!=='fontSize');document.execCommand(cmd,false,cmd==='fontSize'?7:val);
 if(cmd==='fontSize')for(const f of ed.querySelectorAll('font[size="7"]')){f.removeAttribute('size');f.style.fontSize=val+'em'}}
const fs=el('select',{ariaLabel:'Font for selected text',onchange(){useFont(fs.value);apply('fontName',`"${fs.value}"`)}},bar),
 fc=el('input',{type:'color',ariaLabel:'Color for selected text',onchange(){apply('foreColor',fc.value)}},bar);
for(const[t,f]of[['B',()=>apply('bold')],['A+',()=>apply('fontSize',1.25)],['A−',()=>apply('fontSize',.8)]])el('button',{textContent:t,onmousedown:e=>e.preventDefault(),onclick:f},bar);
el('button',{textContent:'Done',onclick:()=>closeEdit()},bar);
function openEdit(l){const T=layout(cx,l);snap();editing=l;drag=null;fs.replaceChildren(...fonts.map(f=>el('option',{textContent:f,value:f})));fs.value=l.font;fc.value=l.color;
 ed.replaceChildren();for(const r of l.runs||[{t:l.text}]){const x=el('span',{textContent:r.t},ed);if(r.f)x.style.fontFamily=`"${r.f}"`;if(r.c)x.style.color=r.c;if(r.b!=null)x.style.fontWeight=r.b?700:400;if(r.k)x.style.fontSize=r.k+'em'}
 ed.style.cssText=`left:${cv.offsetLeft+(l.x-l.w/2)*S}px;top:${cv.offsetTop+l.y*S}px;width:${l.w*S+2}px;font:${l.bold?700:400} ${T.size*S}px "${l.font}",sans-serif;line-height:${l.gap||1.15};color:${l.color};text-align:${l.align||'center'};transform:translateY(-50%) rotate(${l.rot}deg)`;
 ed.hidden=bar.hidden=false;ed.focus();getSelection().selectAllChildren(ed);draw()}
const hex=c=>'#'+c.match(/\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');
function closeEdit(){const l=editing;if(!l)return;const base=parseFloat(getComputedStyle(ed).fontSize),runs=[];
 const walk=n=>{if(n.nodeType===3){const p=n.parentElement,c=getComputedStyle(p),f=c.fontFamily.split(',')[0].replace(/["']/g,''),col=hex(c.color),b=+c.fontWeight>=600,k=Math.round(parseFloat(c.fontSize)/base*100)/100,x={t:n.data.replace(/\u00a0/g,' ')};
    if(f!==l.font)x.f=f;if(col!==l.color.toLowerCase())x.c=col;if(b!==!!l.bold)x.b=b;if(k!==1)x.k=k;runs.push(x)}
  else if(n.nodeName==='BR')runs.push({t:'\n'});else{if(n!==ed&&/DIV|P/.test(n.nodeName)&&runs.length&&!runs.at(-1).t.endsWith('\n'))runs.push({t:'\n'});n.childNodes.forEach(walk)}};
 walk(ed);l.runs=runs;l.text=runs.map(r=>r.t).join('');editing=null;ed.hidden=bar.hidden=true;ui();draw()}
document.addEventListener('pointerdown',e=>{if(editing&&!ed.contains(e.target)&&!bar.contains(e.target))closeEdit()},true);
ed.onpaste=e=>{e.preventDefault();e.stopPropagation();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
ed.onkeydown=e=>{if(e.key==='Escape')closeEdit()};
cv.onwheel=e=>{if(!panning||panning!==sel)return;e.preventDefault();sel.zoom=Math.max(100,Math.min(500,sel.zoom-Math.sign(e.deltaY)*8));draw()};
cv.ondblclick=()=>{if(sel?.type==='frame'&&sel.pic){panning=sel;return say('Drag to move the photo, scroll to zoom. Click outside to finish.')}if(sel?.type==='text'&&!sel.lock)openEdit(sel)};
function art(w,h,f){const c=el('canvas',{width:w,height:h});f(c.getContext('2d'),w,h);return c}
const frameArt=(logo,label,im)=>art(logo==='logo'?900:640,logo==='logo'?(label==='STUDIO LOGO'?810:260):440,(g,w,h)=>{
 if(logo!=='logo'){g.fillStyle='#f0207a';g.fillRect(0,0,w,h);g.beginPath();g.rect(20,20,w-40,h-40);g.clip();g.fillStyle='#3b3350';g.fillRect(0,0,w,h)}
 if(im){const k=(logo==='logo'?Math.min:Math.max)(w/im.width,h/im.height);g.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k)}
 else{g.fillStyle='#fff';g.font='60px Bungee,sans-serif';g.textAlign='center';g.fillText(label,w/2,h/2+20,w-40)}});
const studioLogo=()=>art(900,810,g=>{['#f7c531','#ee4b2b','#2aa7c9'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();const x=120+i*90;g.moveTo(x,40);g.lineTo(x+90,40);g.lineTo(450+(i-1)*30,520);g.lineTo(750-i*90,40);g.lineTo(840-i*90,40);g.lineTo(450,640);g.fill()});g.fillStyle='#fff';g.textAlign='center';g.font='130px Bungee,sans-serif';g.fillText('VHS STUDIO',450,780,880)});
const sky=()=>art(618,1122,(g,w,h)=>{g.fillStyle='#0b0812';g.fillRect(0,0,w,h);for(const[x,y,r]of[[420,250,420],[120,650,300]]){const n=g.createRadialGradient(x,y,0,x,y,r);n.addColorStop(0,'#6b2a86cc');n.addColorStop(1,'#6b2a8600');g.fillStyle=n;g.fillRect(0,0,w,h)}g.fillStyle='#fff';for(let i=0;i<350;i++){g.globalAlpha=Math.random();g.fillRect(Math.random()*w,Math.random()*h,2,2)}});
function backTemplate(){let std={};try{std=JSON.parse(localStorage.vhsFooter||'{}')}catch{}
 cur='cover';snap();D().L=D().L.filter(l=>isBack(l)||panelAt(l.x,l.y)!=='Back');const L=[],img=(name,bm,x,y,w,h,o)=>L.push(mk({type:'img',name,bm,x,y,w,h,...o})),
 text=(name,t,x,y,w,h,size,o)=>L.push(txt(t,{mode:'fit',name,x,y,w,h,size,font:'Archivo',color:'#ffffff',...o}));
 
 text('Quote','“Write your favorite\nline from the movie\nright here!”\n- CHARACTER',31,16,52,20,4,{bold:true,color:'#ffd9f2'});
 text('Synopsis','"MOVIE TITLE: THE MOVIE" follows our heroes as they set off on an epic adventure. Select this text and paste your own synopsis, or import a .txt file.\n\nAlong the way they learn about friendship, responsibility and the consequences of their actions.',31,70,50,82,2.8,{align:'left'});
 [-6,5,-4,6,-5].forEach((r,i)=>{const x=i%2?83:76,y=17+i*22;L.push(mk({type:'rect',name:'Accent '+(i+1),color:'#c23fbd',x:x+5,y:y+2,w:29,h:21,rot:-r*2}));L.push(mkFrame({name:'Photo '+(i+1),x,y,rot:r}))});
 img('Title logo',frameArt('logo','TITLE LOGO'),51.5,128,76,22,{frame:'logo'});
 text('Credits',std.Credits||'STARRING  ACTOR ONE  ACTOR TWO  ACTOR THREE  ACTOR FOUR\nWRITTEN BY  YOUR NAME   MUSIC BY  YOUR FRIEND\nPRODUCED BY  VHS STUDIO\nDIRECTED BY  YOUR NAME',51.5,145,94,11,2.1,{font:'Oswald'});
 text('Specs',std.Specs||'Color, Animated, Digital Stereo, 90 Minutes, 2026',51.5,155,94,5,3);
 L.push(mk({type:'rect',name:'Divider',color:'#ffffff',x:51.5,y:160,w:95,h:.7}));
 img('Studio logo',studioLogo(),14,173,20,18,{frame:'logo',studio:true});
 text('Disclaimer',std.Disclaimer||'This is a fan-made VHS art piece by VHS Studio. I do not claim to own the original movie or its characters. Made for fun, not for sale. Edit this text to tell your own story.',63,173,70,20,2.3,{align:'left'});
 if(std.logo){const l=L.find(l=>l.studio),im=new Image;im.onload=()=>{l.bm=frameArt('logo','STUDIO LOGO',im);draw()};im.src=std.logo}
 migrate(L);D().L=D().L.filter(o=>!(o.name==='Background'&&o.type==='img'&&o.lock));footerReady.then(F=>{const own=['Credits','Specs','Divider','Studio logo','Disclaimer'];D().L=D().L.filter(l=>!own.includes(l.name)&&!onFooter(l)).concat(F.map(l=>({...l})));ui();draw()});D().L.push(...L);sel=null;ui();draw()}
P.Templates=el('div',{},panels);el('h2',{textContent:'Back cover'},P.Templates);
el('button',{textContent:'Use photo collage back',onclick:backTemplate},P.Templates);
el('p',{textContent:'Select a photo or logo box, then pick an image in Images or Uploads to fill it.'},P.Templates);
el('button',{textContent:'Save footer as my default',onclick(){const s={};for(const l of docs.cover.L){if(['Credits','Specs','Disclaimer'].includes(l.name)||(l.type==='text'&&l.font==='Oswald'))s[l.font==='Oswald'?'Credits':l.name]=l.text;if(l.studio)s.logo=l.bm.toDataURL()}
 try{localStorage.vhsFooter=JSON.stringify(s);say('Footer saved.')}catch{say('Could not save. Use a smaller logo.')}}},P.Templates);
el('button',{textContent:'Templates',onclick:()=>tab('Templates')},rail);tab('Templates');
const mkFrame=o=>mk({type:'frame',name:'Frame',w:31,h:21.3,color:'#f0207a',shape:'rect',border:'solid',bw:1.2,radius:4,shadow:0,zoom:100,ix:0,iy:0,...o});
P.Frames=el('div',{},panels);el('h2',{textContent:'Frames'},P.Frames);
const size=el('select',{ariaLabel:'Frame size'},P.Frames);for(const[v,t]of Object.entries(SIZES))el('option',{value:v,textContent:t},size);
const dims=()=>{const[w,h]=size.value.split('x').map(Number),k=Math.min(1,D().w/w,D().h/h);return{w:w*k,h:h*k}};
function setFrame(o){if(sel?.type==='frame'){snap();Object.assign(sel,o);ui();draw()}else add(mkFrame({x:D().w/2,y:D().h/2,...dims(),...o}))}
size.onchange=()=>{if(sel?.type==='frame')setFrame(dims())};
el('button',{textContent:'+ New frame',onclick(){sel=null;setFrame({})}},P.Frames);
el('p',{textContent:'With a frame selected, these change it. Otherwise they add one. Double-click a photo to move it.'},P.Frames);
for(const[title,key,list]of[['Borders','border',BORDERS],['Shapes','shape',SHAPES]]){el('h2',{textContent:title},P.Frames);for(const[v,t]of Object.entries(list))el('button',{textContent:t,onclick:()=>setFrame({[key]:v})},P.Frames)}
el('button',{textContent:'Frames',onclick:()=>tab('Frames')},rail);tab('Frames');
function dieSheet(blank,C=docs.cover){const k=el('canvas',{width:Math.ceil((C.w+2)*PX),height:Math.ceil((C.h+2)*PX)}),g=k.getContext('2d');g.scale(PX,PX);g.translate(1,1);const cut=cutPath(C.fmt,C.grip);
 if(!blank){const src=el('canvas',{width:Math.round(C.w*PX),height:Math.round(C.h*PX)});render(src.getContext('2d'),C,PX);g.save();g.clip(cut);g.drawImage(src,0,0,C.w,C.h);g.restore()}
 g.lineWidth=.25;g.strokeStyle='#000';g.stroke(cut);g.stroke(slitPath(C.fmt,C.grip));g.setLineDash([2,1.5]);g.strokeStyle='#888';g.stroke(foldPath(C.fmt));return{canvas:k,w:k.width/PX,h:k.height/PX}}
const paper=el('select',{ariaLabel:'Paper and template'});for(const[v,t]of[['a3','A3'],['tabloid','Tabloid 11×17'],['a3 blank','A3 test (lines only)'],['tabloid blank','Tabloid test (lines only)']])el('option',{value:v,textContent:t},paper);
paper.style.width='auto';$('bPdf').after(paper);$('bPdf').textContent='Print PDF';
const labelPdf=$('bPdf').onclick;
$('bPdf').onclick=()=>{if(cur!=='cover'){if(!window.jspdf)return say('PDF tool did not load.');const d=D(),c=el('canvas',{width:Math.round(d.w*PX),height:Math.round(d.h*PX)}),g=c.getContext('2d');render(g,d,PX);g.setTransform(PX,0,0,PX,0,0);g.lineWidth=.3;g.strokeStyle='#888';g.stroke(labelPath(d));
  const q=new jspdf.jsPDF({unit:'mm',format:'a4'});q.addImage(c.toDataURL('image/png'),'PNG',(210-d.w)/2,30,d.w,d.h);q.setFontSize(8);q.text('Print at 100% (actual size).',10,287);return save(`vhs-${cur}-label.pdf`,q.output('blob'))}if(!window.jspdf)return say('PDF tool did not load. Check your connection.');
 const[format,blank]=paper.value.split(' '),S=dieSheet(blank),pdf=new jspdf.jsPDF({orientation:'l',unit:'mm',format}),PW=pdf.internal.pageSize.getWidth(),PH=pdf.internal.pageSize.getHeight();
 pdf.addImage(S.canvas.toDataURL('image/png'),'PNG',(PW-S.w)/2,(PH-S.h)/2,S.w,S.h,undefined,'FAST');
 pdf.setFontSize(8);pdf.text(['Print at 100%.','Solid = cut','Dashed = fold','Line = 100 mm'],5,12);pdf.line(5,30,5,130);
 save(`vhs-slipbox-${format}${blank?'-test':''}.pdf`,pdf.output('blob'))};
async function reviveBgs(b={}){for(const o of Object.values(b)){const im=new Image;im.src=o.bm;await im.decode();const c=el('canvas',{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);o.bm=c}return b}
async function readCover(file){const j=JSON.parse(await file.text()),d=j.cover||j.capa;
 for(const l of d.L)for(const n of['bm','pic'])if(l[n]){const im=new Image;im.src=l[n];await im.decode();const c=el('canvas',{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);l[n]=c}if(!d.die){migrate(d.L);Object.assign(d,{die:true,w:docs.cover.w,h:docs.cover.h})}d.bgs=await reviveBgs(d.bgs);return d}
function wrapSheet(C){const{W,D,H}=DIE,w=2*W+D,src=el('canvas',{width:Math.round(C.w*PX),height:Math.round(C.h*PX)});render(src.getContext('2d'),C,PX);
 const k=el('canvas',{width:Math.round(w*PX),height:Math.round(H*PX)}),g=k.getContext('2d');g.scale(PX,PX);for(const[from,to,tw]of[[XD,0,W],[XC,W,D],[XB,W+D,W]])g.drawImage(src,from*PX,Y0*PX,tw*PX,H*PX,to,0,tw,H);return{canvas:k,w,h:H}}
const rot=S=>{const c=el('canvas',{width:S.canvas.height,height:S.canvas.width}),g=c.getContext('2d');g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(S.canvas,0,0);return{canvas:c,w:S.h,h:S.w}};
const MODES={'boxa2':['2 full boxes · A2',[594,420],false],'wrapa3':['2 wraps, no flaps · A3',[420,297],true],'wraptab':['2 wraps, no flaps · Tabloid',[431.8,279.4],true]};
P.Print=el('div',{},panels);el('h2',{textContent:'Print 2 on one sheet'},P.Print);
const slots=[null,null];
slots.forEach((_,i)=>{el('p',{textContent:`Project ${i+1}`},P.Print);const info=el('small',{textContent:'Using: design on screen'},P.Print),f=el('input',{type:'file',accept:'.json',hidden:true},P.Print);
 el('button',{textContent:'Choose saved project',onclick:()=>f.click()},P.Print);el('button',{textContent:'Use design on screen',onclick(){slots[i]=null;info.textContent='Using: design on screen';show()}},P.Print);
 f.onchange=async()=>{try{slots[i]=await readCover(f.files[0]);info.textContent='Using: '+f.files[0].name;show()}catch{say('That file is not a valid project.')}f.value=''}});
el('p',{textContent:'Sheet'},P.Print);const mode=el('select',{ariaLabel:'Sheet layout'},P.Print);for(const[v,m]of Object.entries(MODES))el('option',{value:v,textContent:m[0]},mode);
const view2=el('canvas',{},P.Print);view2.style.cssText='width:100%;background:#fff;border:1px solid var(--ln)';
function sheet(){const[,[PW,PH],wrap]=MODES[mode.value],items=slots.map(d=>rot(wrap?wrapSheet(d||docs.cover):dieSheet(false,d||docs.cover))),gap=wrap?12:4,x0=(PW-items[0].w*2-gap)/2;
 return{PW,PH,wrap,items:items.map((S,i)=>({...S,x:x0+i*(S.w+gap),y:(PH-S.h)/2}))}}
function show(){const S=sheet(),k=2;view2.width=S.PW*k;view2.height=S.PH*k;const g=view2.getContext('2d');for(const i of S.items)g.drawImage(i.canvas,i.x*k,i.y*k,i.w*k,i.h*k)}
mode.onchange=show;el('button',{textContent:'Refresh preview',onclick:show},P.Print);
el('button',{textContent:'Download 2-up PDF',onclick(){if(!window.jspdf)return say('PDF tool did not load. Check your connection.');const S=sheet(),pdf=new jspdf.jsPDF({orientation:'l',unit:'mm',format:[S.PH,S.PW]});pdf.setLineWidth(.2);
 for(const i of S.items){pdf.addImage(i.canvas.toDataURL('image/png'),'PNG',i.x,i.y,i.w,i.h,undefined,'FAST');if(S.wrap)for(const x of[i.x,i.x+i.w])for(const y of[i.y,i.y+i.h]){pdf.line(x,y+(y===i.y?-6:1),x,y+(y===i.y?-1:6));pdf.line(x+(x===i.x?-5:1),y,x+(x===i.x?-1:5),y)}}
 pdf.setFontSize(8);pdf.text('Print at 100% (actual size).',8,S.PH-5);save(`vhs-2up-${mode.value}.pdf`,pdf.output('blob'))}},P.Print);
el('button',{textContent:'Print',onclick(){tab('Print');show()}},rail);
migrate(docs.cover.L);{const sp=docs.cover.L.find(l=>l.rot===90);if(sp)docs.cover.L.push({...sp,x:PD/2})}
const where=el('select',{ariaLabel:'Add new items to panel'});for(const n in PANELS)el('option',{value:n,textContent:'Add to: '+n},where);where.style.width='auto';foot.append(where);el('button',{textContent:'Guides: ON',onclick(){showGuides=!showGuides;this.textContent='Guides: '+(showGuides?'ON':'OFF');draw()}},foot);where.onchange=()=>{active=where.value;draw()};
{const box=el('div',{}),area=el('select',{ariaLabel:'Background image area'},box),file=el('input',{type:'file',accept:'image/*',hidden:true},box);
for(const n of['Whole sheet',...Object.keys(PANELS)])el('option',{value:n,textContent:n},area);
el('button',{textContent:'Choose background image',onclick:()=>file.click()},box);
el('button',{textContent:'Remove background image',onclick(){const n=D().die?area.value:'Whole sheet';if(!D().bgs?.[n])return say('No background image on '+n+'.');snap();delete D().bgs[n];draw()}},box);
file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;try{const im=await createImageBitmap(f),k=Math.min(1,3500/Math.max(im.width,im.height)),c=el('canvas',{width:Math.round(im.width*k),height:Math.round(im.height*k)});c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 snap();const n=D().die?area.value:'Whole sheet';
 D().L=D().L.filter(l=>!((l.isBg||/^(Full b|B)ackground$/.test(l.name))&&(n==='Whole sheet'||panelAt(l.x,l.y)===n)));
 D().bgs={...D().bgs,[n]:{bm:c}};sel=null;ui();draw()}catch{say('Could not open that image. Try PNG or JPG.')}};
$('bg').parentElement.after(box)}
{const T=P.Background=el('div',{},panels);el('h2',{textContent:'Background studio'},T);
const pick=(label,list)=>{const s=el('select',{ariaLabel:label},el('label',{textContent:label},T));for(const[v,t]of list)el('option',{value:v,textContent:t},s);return s};
const area=pick('Area',['Whole sheet',...Object.keys(PANELS)].map(n=>[n,n])),name=()=>D().die?area.value:'Whole sheet',cfg=()=>({...FX0,...D().fx?.[name()]}),inputs={};
let pending=false;
const set=o=>{if(!pending)snap();D().fx={...D().fx,[name()]:{...cfg(),...o}};draw()};
const sync=()=>{const c=cfg();for(const k in inputs)inputs[k].value=c[k]};
el('h2',{textContent:'Ready styles'},T);
for(const[t,o]of[['Synthwave',{fill:'linear',c1:'#14053d',c2:'#8a1c9c',c3:'#ff7a45',effect:'neon',color:'#2ff3ff',size:8,strength:80}],['Sunset rays',{fill:'radial',c1:'#ffe27a',c2:'#ff6a3d',c3:'#7a1452',effect:'sunburst',color:'#ffffff',size:6,strength:18}],['Galaxy',{fill:'radial',c1:'#6b2a86',c2:'#1d1140',c3:'#05030c',effect:'stars',size:5,strength:90}],['Horror',{fill:'radial',c1:'#8c0f0f',c2:'#2a0505',c3:'#000000',effect:'grain',size:8,strength:80,vignette:80}],['Old tape',{fill:'linear',c1:'#202228',c2:'#3a3d46',c3:'#15161a',effect:'glitch',size:4,strength:55,vignette:40}],['Comic pop',{fill:'linear',c1:'#ffd93b',c2:'#ff9f1c',c3:'#ef476f',effect:'dots',color:'#000000',size:4,strength:30}]])
 el('button',{textContent:t,onclick(){set({...FX0,...o});sync()}},T);
const add_=(k,label,type,list)=>{let i;if(list)i=pick(label,list);else i=el('input',{type:type[0],min:type[1],max:type[2]},el('label',{textContent:label},T));
 i.oninput=()=>{set({[k]:i.value});pending=true};i.onchange=()=>{if(!pending)set({[k]:i.value});pending=false};inputs[k]=i};
el('h2',{textContent:'Gradient'},T);add_('fill','Type',0,[['none','None'],['linear','Linear'],['radial','Radial'],['conic','Conic']]);
for(const[k,l]of[['c1','Color 1'],['c2','Color 2'],['c3','Color 3']])add_(k,l,['color']);add_('angle','Angle',['range',0,360]);
el('h2',{textContent:'Effect'},T);add_('effect','Pattern',0,[['none','None'],['stripes','Stripes'],['dots','Dots'],['checker','Checkerboard'],['grid','Grid'],['neon','Neon floor'],['sunburst','Sunburst'],['stars','Stars'],['scanlines','Scanlines'],['glitch','VHS glitch'],['grain','Film grain']]);
add_('color','Color',['color']);add_('size','Size',['range',2,20]);add_('strength','Strength',['range',0,100]);add_('vignette','Dark edges',['range',0,100]);
el('h2',{textContent:'Background image'},T);add_('blur','Blur (mm)',['range',0,5]);add_('bright','Brightness',['range',20,180]);add_('op','Opacity',['range',0,100]);
el('button',{textContent:'Clear effects on this area',onclick(){snap();const f={...D().fx};delete f[name()];D().fx=f;sync();draw()}},T);
area.onchange=sync;sync();
el('button',{textContent:'Background',onclick(){tab('Background');sync()}},rail);}
const fmt=el('select',{id:'fmt',ariaLabel:'Box format'},foot);for(const[v,t]of[['closed','Box: closed top and bottom'],['bottom','Box: open bottom'],['side','Box: side opening']])el('option',{value:v,textContent:t},fmt);
fmt.style.width='auto';fmt.onchange=()=>{docs.cover.fmt=fmt.value;draw()};
for(const[id,title,doc,key,list]of[['grip','Finger grip','cover','grip',[['moon','Grip: half-moon notch'],['holes','Grip: finger holes'],['none','Grip: none']]],['shape','Face label shape','face','shape',[['round','Label: rounded corners'],['arch','Label: curved top'],['square','Label: square']]]]){
 const x=el('select',{id,ariaLabel:title},foot);for(const[v,t]of list)el('option',{value:v,textContent:t},x);x.style.width='auto';x.onchange=()=>{docs[doc][key]=x.value;if(doc!==cur){cur=doc;sel=null;ui()}draw()}}
ui();draw();document.fonts.ready.then(draw);

function pickFiles(doc){const i=doc.createElement('input');i.type='file';i.multiple=true;i.accept=$('fImg').accept;i.onchange=()=>addFiles([...i.files]);i.click()}
