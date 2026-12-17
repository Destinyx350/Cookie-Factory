/* ======================= V73: Animationen (Fenster, Belohnungen) ======================= */
var v73Ready=false;

/* ---------- Belohnungs-Fenster ----------
   lbShowMsg(…,'reward') ruft rwReveal(): der Glanz hinter dem Symbol startet neu, Konfetti fällt über dem abgedunkelten Hintergrund.
   Nachrichten ohne Belohnung (Verwarnung, Zurücksetzen, News) bekommen nichts davon. confetti() prüft selbst, ob Effekte an sind. */
function rwReveal(){
  const ov=$id('rwOv');
  ov.classList.remove('rwgo');void ov.offsetWidth;ov.classList.add('rwgo');
  confetti(40);
}

/* Einstellungen: der Kopf bleibt oben stehen; ein anderer Bereich beginnt wieder oben */
$id('setSeg').addEventListener('click',e=>{if(e.target.closest('button[data-sp]')){const d=$id('setOv').querySelector('.dlg');if(d) d.scrollTop=0;}});

v73Ready=true;
