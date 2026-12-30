// Logo, tema claro/escuro e janelas soltas
(()=>{
const head=document.querySelector('header'),root=document.documentElement,pops=new Map();
head.querySelector('h1').replaceWith(el('img',{id:'logo',src:'img/logo.svg',alt:'VHS Studio'}));
const preview3d=document.querySelector('section');preview3d.hidden=true;
const panels=[['Tools',$('add'),380,760],['Layers',document.querySelector('aside'),340,760],['3D preview',preview3d,620,640]];

const lab=el('label',{className:'switch'}),sw=el('input',{type:'checkbox',ariaLabel:'Dark theme'});
function theme(t){root.dataset.theme=t;sw.checked=t==='dark';lab.lastChild.textContent=t==='dark'?'Black':'White';
 for(const w of pops.values())w.document.documentElement.dataset.theme=t;try{localStorage.vhsTheme=t}catch{}}

el('button',{textContent:'3D preview',onclick(){if(pops.has('3D preview'))return pops.get('3D preview').focus();preview3d.hidden=!preview3d.hidden;preview();draw()}},head);
const win=el('select',{ariaLabel:'Open a panel in its own window'},head);win.style.width='auto';
el('option',{value:'',textContent:'⧉ Open in new window…'},win);for(const[n]of panels)el('option',{value:n,textContent:n},win);

function popOut(name){
 if(pops.has(name))return pops.get(name).focus();
 const[,node,width,height]=panels.find(p=>p[0]===name);
 const w=window.open('','vhs-'+name.replace(/\W/g,''),`popup,width=${width},height=${height}`);
 if(!w)return say('Allow pop-ups to open this window.');
 const d=w.document;d.title='VHS Studio · '+name;d.head.innerHTML='';d.body.innerHTML='';
 for(const x of document.querySelectorAll('link[rel=stylesheet],link[rel=icon]')){const c=d.createElement('link');c.rel=x.rel;c.href=x.href;d.head.append(c)}
 d.documentElement.dataset.theme=root.dataset.theme;d.body.className='popbody';
 const mark=document.createComment(name),wasHidden=node.hidden;node.before(mark);node.hidden=false;d.body.append(node);
 popDocs.add(d);pops.set(name,w);
 d.onkeydown=window.onkeydown;d.oncopy=e=>document.oncopy(e);d.onpaste=e=>document.onpaste(e);d.onpointerdown=()=>closeEdit();
 d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();addFiles([...e.dataTransfer.files])};
 const back=()=>{if(!pops.delete(name))return;popDocs.delete(d);node.hidden=wasHidden;mark.replaceWith(node);ui();draw()};
 w.addEventListener('pagehide',back);
 ui();draw();if(node===preview3d)preview();
}
win.onchange=()=>{if(win.value)popOut(win.value);win.value=''};
addEventListener('beforeunload',()=>{for(const w of pops.values())w.close()});

lab.append(sw,el('span'));head.append(lab);sw.onchange=()=>theme(sw.checked?'dark':'light');
let saved;try{saved=localStorage.vhsTheme}catch{}theme(saved||'dark');
new ResizeObserver(()=>draw()).observe($('stage'));
})();

// Rodapé padrão da contracapa: entra em todo projeto novo
let footerReady;
const onFooter=l=>l.x>=XD&&l.x<=XE&&l.y>=184&&l.y<=Y1;
async function loadFooter(){let list=FOOTER;try{list=JSON.parse(localStorage.vhsBottom||'null')||FOOTER}catch{}
 return Promise.all(list.map(async o=>{const l={...o};for(const k of['bm','pic'])if(l[k]){const im=new Image;im.src=l[k];await im.decode();const c=el('canvas',{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);l[k]=c}return l}))}
footerReady=loadFooter();
footerReady.then(F=>{docs.cover.L=docs.cover.L.filter(l=>!onFooter(l)).concat(F.map(l=>({...l})));ui();draw()});
el('button',{textContent:'New project',onclick(){if(confirm('Start a new project? Unsaved changes will be lost.'))location.reload()}},document.querySelector('header'));
(()=>{const box=[...$('panels').children].find(d=>d.querySelector('h2')?.textContent==='Back cover');if(!box)return;
 [...box.querySelectorAll('button')].find(b=>b.textContent==='Save footer as my default')?.remove();
 el('button',{textContent:'Save current bottom as default',onclick(){const F=docs.cover.L.filter(l=>l.on&&onFooter(l));if(!F.length)return say('The bottom of the back cover is empty.');
  try{localStorage.vhsBottom=JSON.stringify(F,(k,v)=>(k==='bm'||k==='pic')&&v?v.toDataURL():v);footerReady=loadFooter();say('Saved for new projects.')}catch{say('Too big to save. Use a smaller logo image.')}}},box);
 el('button',{textContent:'Restore original bottom',async onclick(){try{delete localStorage.vhsBottom}catch{}footerReady=loadFooter();const F=await footerReady;snap();docs.cover.L=docs.cover.L.filter(l=>!onFooter(l)).concat(F.map(l=>({...l})));cur='cover';sel=null;ui();draw()}},box)})();

// Ctrl+C / Ctrl+V entre projetos, mantendo posição, tamanho e imagem
const TAG='VHSLAYERS:';
const typing=t=>editing||t.closest?.('textarea,[contenteditable=true],input[type=text],input[type=number],input[type=password],input:not([type])');
document.oncopy=e=>{if(typing(e.target))return;
 const list=sel?[sel]:D().L.filter(l=>l.on&&(!D().die||panelAt(l.x,l.y)===active));if(!list.length)return say('Nothing to copy.');
 e.preventDefault();e.clipboardData.setData('text/plain',TAG+JSON.stringify(list,(k,v)=>(k==='bm'||k==='pic')&&v?v.toDataURL():v));
 say(sel?'Copied: '+sel.name:`Copied ${list.length} items from ${D().die?active:D().n}.`)};
async function pasteLayers(text){try{const list=JSON.parse(text.slice(TAG.length)),target=D();
  for(const l of list){for(const k of['bm','pic'])if(l[k]){const im=new Image;im.src=l[k];await im.decode();const c=el('canvas',{width:im.width,height:im.height});c.getContext('2d').drawImage(im,0,0);l[k]=c}
   if(l.x>target.w||l.y>target.h){l.x=target.w/2;l.y=target.h/2}}
  snap();target.L.push(...list);sel=list.length===1?list[0]:null;ui();draw();say('Pasted.')}catch{say('Could not paste those items.')}}
document.onpaste=e=>{if(typing(e.target))return;const t=e.clipboardData.getData('text/plain');
 if(t.startsWith(TAG)){e.preventDefault();return pasteLayers(t)}addFiles([...e.clipboardData.files])};

// Nome do projeto: salvar sempre por cima do mesmo arquivo (Ctrl+S)
let fileHandle=null,saving=false;
const nameBox=el('input',{placeholder:'Project name',ariaLabel:'Project name'});nameBox.style.width='170px';$('bSave').before(nameBox);
$('bSave').textContent='Save (Ctrl+S)';
const fileName=()=>(nameBox.value.trim().replace(/[\\/:*?"<>|]/g,'-')||'vhs-project')+'.json';
const projectData=()=>new Blob([JSON.stringify(docs,(k,v)=>(k==='bm'||k==='pic')&&v?v.toDataURL():v)],{type:'application/json'});
const TYPES=[{description:'VHS project',accept:{'application/json':['.json']}}];
nameBox.onchange=()=>{fileHandle=null};
async function saveProject(){if(saving)return;closeEdit();saving=true;
 try{if(!window.showSaveFilePicker){await save(fileName(),projectData());return}
  if(!fileHandle){fileHandle=await showSaveFilePicker({suggestedName:fileName(),types:TYPES});nameBox.value=fileHandle.name.replace(/\.json$/i,'')}
  say('Saving…');const w=await fileHandle.createWritable();await w.write(projectData());await w.close();say('Saved: '+fileHandle.name)}
 catch(e){if(e.name!=='AbortError'){fileHandle=null;say('Could not save. Try again.')}}finally{saving=false}}
$('bSave').onclick=saveProject;
const loadFile=$('fPrj').onchange;
const useName=f=>nameBox.value=f.name.replace(/\.json$/i,'');
$('fPrj').onchange=e=>{const f=e.target.files[0];if(!f)return;fileHandle=null;useName(f);return loadFile(e)};
$('bOpen').onclick=async()=>{if(!window.showOpenFilePicker)return $('fPrj').click();
 try{const[h]=await showOpenFilePicker({types:TYPES}),f=await h.getFile();await loadFile({target:{files:[f],value:''}});fileHandle=h;useName(f)}catch(e){if(e.name!=='AbortError')say('Could not open that file.')}};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveProject()}});

// Assinatura
el('small',{textContent:'Created by MrDuddly'},$('foot'));
