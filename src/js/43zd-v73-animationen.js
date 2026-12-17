/* ======================= V73: Animationen (Fenster, Belohnungen, Kaufen, Reiter) ======================= */
var v73Ready=false;

/* ---------- Ein Schalter für Bewegung ----------
   animOk(): aus bei „Animationen: Aus“ (data-motion="off") und wenn das Gerät „weniger Bewegung“ will.
   Nur wer selbst „An“ gewählt hat, bekommt sie trotz Systemeinstellung (S.opt.motion 'on' mit motv, siehe sanitize). */
const MOT={out:'cubic-bezier(.2,.8,.2,1)',pop:'cubic-bezier(.3,1.5,.5,1)',fast:140,mid:260};   /* wie --ease-out, --ease-pop, --d-fast, --d-mid */
function animOk(){
  if(document.documentElement.dataset.motion==='off') return false;
  return !(mqRM&&mqRM.matches)||(!!S&&!!S.opt&&S.opt.motion==='on');
}
/* Systemeinstellung geändert: „Wie System“ folgt sofort */
if(mqRM){const f=()=>{try{applyLook();}catch(e){}};if(mqRM.addEventListener) mqRM.addEventListener('change',f);else if(mqRM.addListener) mqRM.addListener(f);}

/* ---------- Glanz-Hüpfer ----------
   .pop spielt einmal (CSS 13-v73-animationen.css) und geht bei animationend wieder weg.
   Unsichtbare Elemente (Reiter zu) behalten .pop, bis sie erscheinen: dann spielt der Hüpfer dort. */
function popShine(el){
  if(!el||!animOk()) return;
  el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  if(!el._v73pop){el._v73pop=1;el.addEventListener('animationend',e=>{if(e.target===el&&/^v73pop/.test(e.animationName)) el.classList.remove('pop');});}
}

/* ---------- Fliegende Kekse ----------
   Kleine Kekse fliegen beim Kauf vom Preis-Knopf in einem Bogen zum Gebäude-Symbol.
   Feste Elemente direkt in <body> (nie in .store), höchstens FLY_MAX gleichzeitig, jedes nach ≤ 900 ms weg. */
const FLY_MAX=12;let flyLive=0;
function flyCookies(fromEl,toEl,n){
  if(!fromEl||!toEl||document.hidden||!animOk()||!fxOk()) return;
  n=Math.min(Math.floor(n)||0,FLY_MAX-flyLive);if(n<=0) return;
  const a=fromEl.getBoundingClientRect(),b=toEl.getBoundingClientRect();
  if(!(a.width||a.height)||!(b.width||b.height)) return;
  const x0=a.left+a.width/2,y0=a.top+a.height/2,dx=b.left+b.width/2-x0,dy=b.top+b.height/2-y0;
  for(let k=0;k<n;k++){
    flyLive++;
    const f=document.createElement('i');f.className='fly';f.setAttribute('aria-hidden','true');
    f.style.left=x0+'px';f.style.top=y0+'px';
    document.body.appendChild(f);
    /* Bogen (quadratische Kurve) über einen Punkt oberhalb der Mitte, etwas gestreut */
    const cx=dx/2+(Math.random()-.5)*40,cy=Math.min(0,dy)/2-(36+Math.random()*40),rot=(Math.random()<.5?-1:1)*(90+Math.random()*180);
    const kf=[];
    for(let s=0;s<=6;s++){
      const t=s/6,u=1-t,x=2*u*t*cx+t*t*dx,y=2*u*t*cy+t*t*dy,sc=t<.2?.55+t*2.75:1.1-(t-.2)*.75;
      kf.push({transform:'translate(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px)) rotate('+(rot*t).toFixed(0)+'deg) scale('+sc.toFixed(2)+')',opacity:t===0?0:t===1?.15:1,offset:t});
    }
    const dur=460+Math.random()*140,delay=Math.min(k*38,280);
    let done=false;const end=()=>{if(done) return;done=true;f.remove();flyLive--;};
    anim(f,kf,{duration:dur,delay,easing:MOT.out,fill:'backwards'},end);
    setTimeout(end,dur+delay+40);   /* höchstens 900 ms, auch wenn die Animation nicht zu Ende kommt */
  }
}
/* Kauf über die Liste (buyRow): Kekse fliegen, „pro Sekunde“ hüpft */
let v73Buy={el:null,t:0};
function v73Bought(r,n){
  v73Buy={el:r,t:performance.now()};
  const pr=r.querySelector('.price'),ic=r.querySelector('.ico');
  flyCookies(pr||r,ic||r,n>=100?6:n>=10?5:3);
  v73KpsBump();
}
let v73KpsT=0;
function v73KpsBump(){const now=performance.now();if(now-v73KpsT<300) return;v73KpsT=now;popShine(els.kps.closest('.kps'));}
/* Gebäude wird bezahlbar: kurzer Hüpfer am Preis (höchstens alle 400 ms, nicht in den ersten Sekunden, nicht direkt nach dem Kauf derselben Zeile) */
let v73AffT=0;const v73T0=performance.now();
function v73Afford(row){
  const now=performance.now();
  if(now-v73T0<2500||now-v73AffT<400||(v73Buy.el===row&&now-v73Buy.t<900)||panes.build.hidden) return;
  v73AffT=now;popShine(row.querySelector('.price'));
}

/* ---------- Großer Zähler: Puls bei einem Sprung ----------
   Wird bei jedem render() aufgerufen: steigen die Kekse in einem Takt um ≥ 10 %, pulsiert der Zähler (höchstens alle 1,5 s). */
let v73Ck=null,v73PulseT=0;
function countPulse(){
  const c=S.cookies,p=v73Ck;v73Ck=c;
  if(p===null||!isFinite(c)||!isFinite(p)||c-p<Math.max(p*.1,25)) return;
  const now=performance.now();if(now-v73PulseT<1500||!animOk()) return;v73PulseT=now;
  const el=els.count;el.classList.remove('v73pulse');void el.offsetWidth;el.classList.add('v73pulse');
}
els.count.addEventListener('animationend',e=>{if(e.animationName==='v73pulse') els.count.classList.remove('v73pulse');});

/* Zeilen springen nur beim ersten Aufbau herein, danach nicht bei jedem Reiterwechsel erneut (CSS .v73calm) */
setTimeout(()=>{els.buildList.classList.add('v73calm');els.upList.classList.add('v73calm');},1600);

/* ---------- Neue Upgrades und Erfolge hüpfen mit Glanz ---------- */
/* updUp() markiert neu aufgetauchte Upgrades mit .in */
new MutationObserver(()=>{els.upList.querySelectorAll('.row.in').forEach(r=>{r.classList.remove('in');popShine(r);});}).observe(els.upList,{childList:true});
/* Erfolg freigeschaltet: Kachel und Meldung */
{
  const seen=new Set(Object.keys(S.ach)),pre=()=>tr('toast_ach',{n:''});
  const ra=refreshAch;
  refreshAch=function(){
    ra();
    const nw=Object.keys(S.ach).filter(id=>!seen.has(id));nw.forEach(id=>seen.add(id));
    if(nw.length&&nw.length<=5) nw.forEach(id=>{if(achEls[id]) popShine(achEls[id]);});   /* anderer Spielstand geladen: kein Feuerwerk aus 100 Kacheln */
  };
  new MutationObserver(ms=>{for(const m of ms) m.addedNodes.forEach(t=>{if(t.classList&&t.classList.contains('toast')&&t.classList.contains('gold')&&t.textContent.startsWith(pre())) popShine(t);});}).observe(els.toasts,{childList:true});
}

/* ---------- Reiter: Strich gleitet unter den offenen Reiter ----------
   #tabInk liegt in .tabs (die dafür position:relative bekommt) und wischt mit der Leiste mit.
   Bewegt wird nur der Strich (left/width), nie .store oder ein Element darüber. */
const tabInk=document.createElement('i');tabInk.id='tabInk';tabInk.setAttribute('aria-hidden','true');tabInk.className='v73i0';
{
  const row=document.querySelector('.tabs');
  if(row){
    row.appendChild(tabInk);
    let first=true,raf=0,lastSel=null;
    const place=()=>{
      raf=0;
      const t=tabs.find(x=>x.getAttribute('aria-selected')==='true');
      if(!t||!t.offsetWidth||t.offsetParent!==row){tabInk.style.opacity='0';first=true;return;}
      const w=Math.max(18,Math.min(34,t.offsetWidth*.42)),l=t.offsetLeft+(t.offsetWidth-w)/2,tp=t.offsetTop+t.offsetHeight-5;
      const st=tabInk.style,L=l.toFixed(1)+'px',W=w.toFixed(1)+'px',T=tp.toFixed(1)+'px';
      if(st.left!==L) st.left=L;if(st.width!==W) st.width=W;if(st.top!==T) st.top=T;if(st.opacity!=='') st.opacity='';
      if(first){first=false;requestAnimationFrame(()=>requestAnimationFrame(()=>tabInk.classList.remove('v73i0')));}
      /* kleiner Hüpfer am Symbol des neu gewählten Reiters */
      if(lastSel&&lastSel!==t){const ic=t.querySelector('.tico');if(ic&&animOk()){ic.classList.remove('v73tick');void ic.offsetWidth;ic.classList.add('v73tick');}}
      lastSel=t;
    };
    const q=()=>{if(!raf) raf=requestAnimationFrame(place);};
    new MutationObserver(q).observe(row,{subtree:true,attributes:true,attributeFilter:['aria-selected','hidden','class']});
    if(window.ResizeObserver){const ro=new ResizeObserver(q);ro.observe(row);tabs.forEach(t=>ro.observe(t));}
    addEventListener('resize',q);
    new MutationObserver(q).observe(document.documentElement,{attributes:true,attributeFilter:['data-device','data-orient','data-look']});
    row.addEventListener('animationend',e=>{if(e.animationName==='v73tick') e.target.classList.remove('v73tick');});
    q();
  }
}

/* ---------- Belohnungs-Fenster ----------
   lbShowMsg(…,'reward') ruft rwReveal(): Strahlen und Glanz hinter dem Symbol starten neu (.rwgo wechselt den Animationsnamen,
   auch wenn das Fenster schon offen ist), Konfetti fällt über dem abgedunkelten Hintergrund.
   Nachrichten ohne Belohnung (Verwarnung, Zurücksetzen, News) bekommen nichts davon. confetti() prüft selbst, ob Effekte an sind. */
function rwReveal(){
  const ov=$id('rwOv');
  ov.classList.remove('rwgo');void ov.offsetWidth;ov.classList.add('rwgo');
  if(animOk()) confetti(40);
}

/* Einstellungen: der Kopf bleibt oben stehen; ein anderer Bereich beginnt wieder oben */
$id('setSeg').addEventListener('click',e=>{if(e.target.closest('button[data-sp]')){const d=$id('setOv').querySelector('.dlg');if(d) d.scrollTop=0;}});

v73Ready=true;
