/* ================= V73: Kopfzeile, Keks-Bereich und Reiterleiste ================= */
/* Rand-Verlauf, wenn die Reiterleiste wischt, der gewählte Reiter rückt ins Bild,
   und am Handy hochkant ein kleiner Zähler oben, sobald der große Zähler aus dem Bild gescrollt ist. */
var v73KopfReady=false;
const v73Rows=[document.querySelector('.tabs')].filter(Boolean);
const v73Still=()=>!animOk();   /* animOk() in 43zd: Aus, oder Gerät will weniger Bewegung und der Spieler hat nicht selbst „An“ gewählt */
function v73Cls(el,c,on){if(el.classList.contains(c)!==on) el.classList.toggle(c,on);}
/* scrolls: breiter als sichtbar; fl/fr: links/rechts geht es weiter (dort blendet der Rand aus) */
function v73Edge(el){
  const sw=el.scrollWidth,cw=el.clientWidth,sl=Math.abs(el.scrollLeft),on=sw>cw+1;
  v73Cls(el,'scrolls',on);v73Cls(el,'fl',on&&sl>2);v73Cls(el,'fr',on&&sl+cw<sw-2);
}
let v73EdgeQ=0;
function v73EdgeAll(){if(v73EdgeQ) return;v73EdgeQ=requestAnimationFrame(()=>{v73EdgeQ=0;v73Rows.forEach(v73Edge);});}
/* Der gewählte Reiter wird ganz sichtbar, wenn die Leiste wischt */
function v73TabShow(){
  const bar=v73Rows[0],t=bar&&tabs.find(x=>x.getAttribute('aria-selected')==='true');
  if(!t||bar.scrollWidth<=bar.clientWidth+1||!t.getClientRects().length) return;
  const r=t.getBoundingClientRect(),b=bar.getBoundingClientRect(),pad=24;
  let d=0;if(r.left<b.left+pad) d=r.left-b.left-pad;else if(r.right>b.right-pad) d=r.right-b.right+pad;
  if(Math.abs(d)>1) bar.scrollBy({left:d,behavior:v73Still()?'instant':'smooth'});
}
if(window.ResizeObserver){const ro=new ResizeObserver(v73EdgeAll);v73Rows.forEach(el=>ro.observe(el));}
addEventListener('resize',v73EdgeAll);
if(window.ResizeObserver){const ro2=new ResizeObserver(v73EdgeAll);v73Rows.forEach(el=>el.querySelectorAll('.tab').forEach(t=>ro2.observe(t)));}   /* ein breiterer Zähler ändert die Reiterbreite */
v73Rows.forEach(el=>{
  el.addEventListener('scroll',v73EdgeAll,{passive:true});
  /* freigeschaltete Reiter, andere Sprache: neu messen */
  const inBadge=n=>{const e=n&&n.nodeType===1?n:n&&n.parentElement;return !!(e&&e.closest('.badge,.dot'));};
  new MutationObserver(ms=>{
    let sel=false;
    ms=ms.filter(m=>!inBadge(m.target));   /* render() schreibt die Zähler ständig neu: nur Reiter selbst zählen */
    if(!ms.length) return;
    for(const m of ms){if(m.attributeName==='aria-selected'&&m.target.getAttribute('aria-selected')==='true') sel=true;}
    v73EdgeAll();if(sel) requestAnimationFrame(v73TabShow);
  }).observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','style','aria-selected']});
});
v73EdgeAll();

/* Mini-Zähler: Kekse und pro Sekunde, im selben Zahlenformat wie der große Zähler; tippen bringt zum Keks */
const v73Mini=document.createElement('button');
v73Mini.type='button';v73Mini.id='v73Mini';v73Mini.className='v73mini';v73Mini.tabIndex=-1;v73Mini.setAttribute('aria-hidden','true');
v73Mini.innerHTML='<span class="mck" aria-hidden="true">'+art('cookie')+'</span><b></b><span class="mkps"></span>';
document.body.appendChild(v73Mini);
const v73MiniC=v73Mini.querySelector('b'),v73MiniK=v73Mini.querySelector('.mkps');
let v73MiniOn=false,v73MiniRaf=0;
const v73Upright=()=>document.documentElement.dataset.device==='phone'&&document.documentElement.dataset.orient==='portrait';
function v73MiniFill(){
  setTxt(v73MiniC,els.count.textContent);setTxt(v73MiniK,els.kps.textContent+'/s');
  const lb=tt('Zurück zum Keks','Back to the cookie');if(v73Mini.getAttribute('aria-label')!==lb) v73Mini.setAttribute('aria-label',lb);
}
function v73MiniTick(){v73MiniRaf=0;if(!v73MiniOn) return;v73MiniFill();v73MiniRaf=requestAnimationFrame(v73MiniTick);}
function v73MiniSet(on){
  on=on&&v73Upright();if(on===v73MiniOn) return;v73MiniOn=on;
  v73Cls(v73Mini,'on',on);v73Mini.tabIndex=on?0:-1;
  if(on){v73Mini.removeAttribute('aria-hidden');v73MiniFill();if(!v73MiniRaf) v73MiniRaf=requestAnimationFrame(v73MiniTick);}
  else v73Mini.setAttribute('aria-hidden','true');
}
let v73CountOut=false;
if(window.IntersectionObserver){
  /* nur wenn der Zähler nach oben weggescrollt ist (nicht, wenn er unten noch kommt) */
  new IntersectionObserver(es=>{const e=es[es.length-1];v73CountOut=!e.isIntersecting&&e.boundingClientRect.bottom<=0;v73MiniSet(v73CountOut);}).observe(els.count);
}
/* Gerät oder Ausrichtung gewechselt (data-device/data-orient am <html>) */
new MutationObserver(()=>{v73MiniSet(v73CountOut);v73EdgeAll();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-device','data-orient']});
v73Mini.addEventListener('click',()=>{$id('stage').scrollIntoView({block:'start',behavior:v73Still()?'instant':'smooth'});});
v73KopfReady=true;
