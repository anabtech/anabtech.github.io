/* AnabTech · site · troca a cena do fundo conforme a seção e na escolha do visitante. Usa app/fundos.js. */
(function(){
'use strict';
const D=document,$=s=>D.querySelector(s),R=matchMedia('(prefers-reduced-motion: reduce)').matches,fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
const AF=window.AnabFundos,cv=$('#vv'),ve=$('#vv2');if(!AF||!cv)return;
const M=AF.motor(cv);if(!M.ok)cv.classList.add('sem');
/* cena de cada seção e quanto véu vai atrás do texto */
const S=[['.mq','seda',.42],['.man','seda',.42],['.cmp','seda',.42],['.pil','neblina',.62],['.ent','velocidade',.5],['.app','seda',.5],['.cen',null,0],['.ia','cromo',.72],['.tec','cromo',.72],['.d3','cromo',.72],['.como','seda',.42],['.res','floresta',.66],['.eq','floresta',.66],['.pl','velocidade',.56],['.ind','seda',.42],['.faq','seda',.42]]
 .map(x=>[$(x[0]),x[1]==='neblina'?'floresta':x[1],x[2]]).filter(x=>x[0]);
let esc='aurora',at=null,raf=0,ult=0,t=14,k=1,som=0,n=0,mx=0,my=0,ax=0,ay=0,vivo=0,visto=false;
const lim=()=>fino?1e6:5.2e5;
function pinta(){const w=innerWidth,h=Math.max(innerHeight,cv.clientHeight),e=Math.min(Math.min(devicePixelRatio||1,1.5),Math.sqrt(lim()*k/(w*h)));M.pinta(Math.max(2,w*e|0),Math.max(2,h*e|0),t,{mx,my,en:.55})}
function quadro(ts){raf=0;if(!visto||D.hidden||!at||!M.ok)return;const d=ts-ult;if(d>=31){ult=ts;const g=Math.min(80,d);if(!R)t+=g/1000*(fino?1:Math.max(0,Math.min(1,(vivo-ts)/1400)));if(d<200){som+=d;if(++n===24){if(som/n>48&&k>.3)k*=.75;som=n=0}}mx+=(ax-mx)*.05;my+=(ay-my)*.05;pinta()}
 if(!R&&(fino||ts<vivo))raf=requestAnimationFrame(quadro)}
/* no celular e no tablet a cena se move ao trocar e depois descansa, para a rolagem ficar leve */
const anda=ms=>{vivo=Math.max(vivo,performance.now()+(ms||1500));if(!raf)raf=requestAnimationFrame(quadro)};
function cena(id,veu){const T=AF.tema(id);if(!T)return;const r=D.documentElement.style;r.setProperty('--vf',T.fundo);r.setProperty('--veu',veu==null?Math.min(.8,T.veu+.1):veu);D.body.classList.toggle('claro',T.claro);
 if(at===id||!M.ok)return;if(at&&!R){pinta();try{ve.width=cv.width;ve.height=cv.height;ve.getContext('2d').drawImage(cv,0,0);ve.getAnimations().forEach(a=>a.cancel());ve.animate([{opacity:1,transform:'scale(1)',filter:'blur(0px)'},{opacity:0,transform:'scale(1.05)',filter:'blur(16px)'}],{duration:1100,easing:'cubic-bezier(.3,0,.2,1)'})}catch(e){}}
 at=M.cena(id);anda(5000)}
let ped=false;function onde(){ped=false;const m=innerHeight*.5,hero=$('#topo').getBoundingClientRect(),fin=$('#final').getBoundingClientRect();visto=hero.bottom<innerHeight+20&&fin.top>-20;let x=null;for(const s of S){const r=s[0].getBoundingClientRect();if(r.top<=m&&r.bottom>=m){x=s;break}}
 if(x)cena(x[1]||esc,x[1]?x[2]:null);else if(hero.bottom>m)cena('seda',.42);else if(fin.top<m)D.body.classList.remove('claro');if(visto&&!raf&&fino)anda()}
addEventListener('scroll',()=>{if(!ped){ped=true;requestAnimationFrame(onde)}},{passive:true});addEventListener('resize',()=>{onde();anda(400)});D.addEventListener('visibilitychange',()=>anda(600));
if(fino)addEventListener('pointermove',e=>{ax=e.clientX/innerWidth*2-1;ay=1-e.clientY/innerHeight*2},{passive:true});
/* escolha do cenário */
const b=$('#cenb'),dv=[...D.querySelectorAll('.dv')];
function telas(id){dv.forEach(f=>{const s=f.querySelector('span'),q=f.dataset.d;let i=s.querySelector(`img[data-k="${id}"]`);const mostra=()=>{s.querySelectorAll('img').forEach(x=>x.classList.toggle('on',x===i))};if(!i){i=new Image();i.dataset.k=id;i.alt=q==='pc'?'App da AnabTech no computador, com o fundo '+AF.tema(id).nome:'';i.decoding='async';i.onload=()=>{void i.offsetWidth;if(esc===id)mostra()};i.src=`site/telas/${q}-${id}.webp`;s.append(i)}else mostra()})}
function escolhe(id,foca){esc=id;for(const x of b.children){const o=x.dataset.k===id;x.setAttribute('aria-pressed',o);if(o&&foca)b.scrollTo({left:x.offsetLeft-b.clientWidth/2+x.offsetWidth/2,behavior:R?'auto':'smooth'})}telas(id);onde()}
if(b){AF.TEMAS.forEach(T=>{const x=D.createElement('button');x.type='button';x.dataset.k=T.id;x.style.backgroundImage=`url(app/cenas/vivos/${T.id}.webp)`;x.innerHTML='<span></span>';x.firstChild.textContent=T.nome;x.onclick=()=>escolhe(T.id,true);b.append(x)});
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();escolhe(esc)}},{rootMargin:'900px'}).observe($('.cen'))}
onde();window.__vivo={cena,escolhe,para:x=>{t=x}};
})();
