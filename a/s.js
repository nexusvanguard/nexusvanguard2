(function(){
'use strict';
var G=window.GITE,$=function(s){return document.querySelector(s)},MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var calme=matchMedia('(prefers-reduced-motion:reduce)').matches,cote='v',T=$('#tableau'),clefs=[],D=$('#d'),actif=null;

// ---------- les samedis d'avril à septembre
var parMois={},d=new Date(2027,3,1);while(d.getDay()!==6)d.setDate(d.getDate()+1);
for(;d.getMonth()<9&&d.getFullYear()===2027;d.setDate(d.getDate()+7))(parMois[d.getMonth()]=parMois[d.getMonth()]||[]).push(new Date(d));
function graine(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var hasard=graine(G.graine||7),TAUX={3:.18,4:.28,5:.22,6:.62,7:.78,8:.24},FER='abc';
function jour(d){return d.getDate()===1?'1er':''+d.getDate()}
function dates(d){var f=new Date(d);f.setDate(f.getDate()+7);var m=f.getMonth()!==d.getMonth();return{a:jour(d)+' '+MOIS[d.getMonth()],b:jour(f)+' '+MOIS[f.getMonth()],court:(m?jour(d)+' '+MOIS[d.getMonth()]:jour(d))+' au '+jour(f)+' '+MOIS[f.getMonth()],an:f.getFullYear()}}
function el(t,c,p){var e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e}
function pendule(p,f,n,avecOmbre){ // médaille puis clé, chacune sur son axe
  var p1=el('span','p1',p);if(avecOmbre)el('i','om',p1);
  var p2;if(avecOmbre){var o2=el('span','p2',p1);el('i','ok '+f,o2)}
  el('i','med',p1);el('b','',p1).textContent=n;p2=el('span','p2',p1);el('i','fer '+f,p2);return{p1:p1,p2:p2,o2:o2,a:0,va:0,b:0,vb:0}}
var rang=0;Object.keys(parMois).forEach(function(m,i){
  var L=parMois[m],bloc=el('div','mois',T);el('i','pl p'+'abcbca'[i],bloc);el('h2','',bloc).textContent=MOIS[m];
  L.forEach(function(s,k){
    var b=el('button','clef',bloc),n=s.getDate(),f=FER[Math.floor(hasard()*3)],pris=hasard()<TAUX[m],q=dates(s);b.type='button';
    b.style.left='calc('+(2.58+k-(L.length-1)/2-.5)+'*var(--u))';
    var p=el('span','p',b);el('i','sil '+f,p);var e=el('em','',p);e.innerHTML=n+'<small>prise</small>';el('i','clou',p);var c=pendule(p,f,n,true);el('i','bout',p);
    c.el=b;c.f=f;c.n=n;c.q=q;c.libre=!pris;c.x=k;c.t=rang++;b.classList.toggle('prise',pris);clefs.push(c);nomme(c);
    b.addEventListener('click',function(){touche(c)});
  })});
function nomme(c){c.el.setAttribute('aria-label','Semaine du samedi '+c.q.a+' au samedi '+c.q.b+', '+(c.libre?'libre':'prise'))}
function compte(t){var n=clefs.filter(function(c){return c.libre}).length;$('#compte').textContent=(t?t+' ':'')+(n===0?'Plus une clé au tableau.':n===1?'Il reste une semaine libre.':'Il reste '+n+' semaines libres sur '+clefs.length+'.')}
compte();

// ---------- balancement
var marche=false,avant=0,vifs=clefs.slice();
function pousse(c,f){c.va+=f;c.vb-=f*.35;reveille()}
function reveille(){if(!marche&&!calme){marche=true;avant=performance.now();requestAnimationFrame(pas)}}
function pas(t){var h=Math.min(.033,(t-avant)/1000);avant=t;var bouge=false,i,c,k;
  for(i=0;i<vifs.length;i++){c=vifs[i];if(!c.va&&!c.vb&&!c.a&&!c.b)continue;
    for(k=0;k<3;k++){var s=h/3;c.va+=(-62*Math.sin(c.a)-1.35*c.va)*s;c.a+=c.va*s;c.vb+=(-88*(c.b+.62*c.a)-2.1*c.vb)*s;c.b+=c.vb*s}
    if(c.a>.62){c.a=.62;c.va*=-.3}if(c.a<-.62){c.a=-.62;c.va*=-.3}
    if(Math.abs(c.a)+Math.abs(c.va)*.1+Math.abs(c.b)+Math.abs(c.vb)*.1<.0025){c.a=c.va=c.b=c.vb=0}else bouge=true;
    c.p1.style.transform='rotate('+c.a.toFixed(4)+'rad)';var r='rotate('+c.b.toFixed(4)+'rad)';c.p2.style.transform=r;if(c.o2)c.o2.style.transform=r}
  if(bouge)requestAnimationFrame(pas);else marche=false}

// ---------- sons (rien à charger) : fer sur fer, bois
var A=null,muet=false,dernier=0,permis=false;
function audio(){if(muet||!permis)return null;try{A=A||new(window.AudioContext||window.webkitAudioContext)();if(A.state==='suspended')A.resume();return A}catch(e){return null}}
function tinte(v,g){var t0=performance.now();if(t0-dernier<38)return;dernier=t0;var x=audio();if(!x)return;var t=x.currentTime,f=(g||1)*(1750+Math.random()*1500);[[1,1,.42],[1.483,.6,.30],[2.09,.42,.22],[2.74,.3,.15],[3.61,.18,.09]].forEach(function(p){var o=x.createOscillator(),q=x.createGain();o.frequency.value=f*p[0];q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v*p[1]*.055,t+.0025);q.gain.exponentialRampToValueAtTime(.00004,t+p[2]);o.connect(q).connect(x.destination);o.start(t);o.stop(t+p[2]+.03)})}
function toc(v){var x=audio();if(!x)return;var t=x.currentTime,o=x.createOscillator(),g=x.createGain();o.type='sine';o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(88,t+.09);g.gain.setValueAtTime(v*.34,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(x.destination);o.start(t);o.stop(t+.18)}
addEventListener('pointerdown',function(){if(!permis){permis=true;audio();$('#son').hidden=false}},{capture:true});
addEventListener('keydown',function(){permis=true},{capture:true});
$('#son').addEventListener('click',function(){muet=!muet;this.textContent=muet?'Remettre le son':'Couper le son'});

// ---------- la main qui passe sur les clés
var px=null,py=0;
T.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var x=e.clientX,y=e.clientY;if(px!==null){var dx=x-px;if(Math.abs(dx)>.5)clefs.forEach(function(c){if(!c.libre)return;var r=c.r;if(!r||y<r.y||y>r.y+r.h)return;var cx=r.x+r.w/2-c.a*(y-r.y);if((px-cx)*(x-cx)<=0||Math.abs(x-cx)<r.w*.13){var l=.35+(y-r.y)/r.h;pousse(c,-Math.max(-1,Math.min(1,dx/26))*1.9*l);if(Math.abs(dx)>1.5)tinte(Math.min(1,Math.abs(dx)/24)*.75,1)}})}px=x;py=y});
T.addEventListener('pointerleave',function(){px=null});
function mesure(){clefs.forEach(function(c){var r=c.el.getBoundingClientRect(),u=r.width;c.r={x:r.left,y:r.top+u*.14,w:u,h:u*1.55}})}
addEventListener('resize',mesure);T.addEventListener('pointerenter',mesure);
// au défilement, un souffle
var ys=scrollY;addEventListener('scroll',function(){var v=scrollY-ys;ys=scrollY;mesure();if(Math.abs(v)>3&&!D.open)clefs.forEach(function(c){if(c.libre&&c.r.y>-200&&c.r.y<innerHeight)c.va+=Math.max(-1,Math.min(1,v/60))*(.16+.16*Math.sin(c.t*2.3))});reveille()},{passive:true});

// ---------- vol d'une clé
function vole(c,de,vers,duree,fin,dans){
  var h=el('div','vol',dans||document.body);h.style.setProperty('--u',de.u+'px');pendule(h,c.f,c.n,false);
  if(calme||!h.animate){h.remove();fin();return}
  var k=vers.u/de.u,mx=(de.x+vers.x)/2,my=Math.min(de.y,vers.y)-(vers.haut||40);
  var pas=vers.chute?[{transform:'translate('+de.x+'px,'+de.y+'px)'},{transform:'translate('+(de.x+4)+'px,'+(de.y-de.u*.2)+'px) rotate(-5deg)',offset:.24,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'translate('+vers.x+'px,'+vers.y+'px) rotate(24deg)'}]:
    [{transform:'translate('+de.x+'px,'+de.y+'px)',easing:'cubic-bezier(.3,0,.5,1)'},{transform:'translate('+(de.x*.72+mx*.28)+'px,'+(de.y*.6+my*.4-de.u*.2)+'px) rotate(-9deg) scale('+(1+(k-1)*.3)+')',offset:.34,easing:'cubic-bezier(.35,0,.2,1)'},{transform:'translate('+vers.x+'px,'+vers.y+'px) scale('+k+')'}];
  var a=h.animate(pas,{duration:duree,fill:'both'});a.onfinish=function(){fin();requestAnimationFrame(function(){h.remove()})}}
function ancre(p){var r=p.getBoundingClientRect(),u=parseFloat(getComputedStyle(p.querySelector('.med')||p).width)/.70;return{x:r.left,y:r.top+u*.012,u:u}}

// ---------- décrocher, raccrocher
function touche(c){
  if(cote==='o'){bascule(c);return}
  if(!c.libre){compte('La semaine du '+c.q.a+' est déjà prise.');c.el.animate&&!calme&&c.el.querySelector('em').animate([{transform:'rotate(-7deg) translateX(0)'},{transform:'rotate(-7deg) translateX(-4px)'},{transform:'rotate(-7deg) translateX(4px)'},{transform:'rotate(-7deg) translateX(0)'}],{duration:260});return}
  ouvre(c)}
function voisins(c,f){clefs.forEach(function(v){if(v!==c&&Math.abs(v.t-c.t)===1&&v.libre)pousse(v,(v.t-c.t)*f)})}
function bascule(c){var p=c.el.querySelector('.p');
  if(c.libre){var a=ancre(p);c.libre=false;c.el.classList.add('partie','prise');tinte(1,.9);voisins(c,-1.1);vole(c,a,{x:a.x+46,y:innerHeight+a.u*.4,u:a.u,chute:1},620,function(){c.el.classList.remove('partie')});compte('Semaine du '+c.q.a+', prise.')}
  else{c.libre=true;var v=ancre(p);c.el.classList.add('partie');vole(c,{x:v.x+60,y:innerHeight+40,u:v.u},{x:v.x,y:v.y,u:v.u,haut:-60},520,function(){c.el.classList.remove('partie','prise');pousse(c,2.6);tinte(1);toc(.8)});if(calme)c.el.classList.remove('partie','prise');compte('Semaine du '+c.q.a+', de nouveau libre.')}
  nomme(c)}
var pose=$('#pose'),n=4,grande=null;
function ouvre(c){actif=c;var a=ancre(c.el.querySelector('.p'));
  $('#quand').innerHTML='<span><small>du samedi</small>'+c.q.a+'</span><span><small>au samedi</small>'+c.q.b+' '+c.q.an+'</span>';$('#e1').hidden=false;$('#e2').hidden=true;
  pose.textContent='';el('i','clou',pose);grande=pendule(pose,c.f,c.n,true);el('i','bout',pose);grande.p1.style.visibility='hidden';
  c.el.classList.add('partie');tinte(1,.9);voisins(c,-1.3);D.showModal();D.scrollTop=0;
  vole(c,a,ancre(pose),720,function(){if(!grande)return;grande.p1.style.visibility='';vifs=clefs.concat([grande]);pousse(grande,-2.1);tinte(.8,.8);toc(.5)},D);
  if(innerWidth>=700)$('#f').elements.nom.focus({preventScroll:true})}
function ferme(garde){var c=actif;if(!c)return;actif=null;var a=ancre(pose);D.close();grande=null;vifs=clefs.slice();
  if(garde){c.libre=false;c.el.classList.remove('partie');c.el.classList.add('prise');nomme(c);compte('Semaine du '+c.q.a+', prise.');c.el.focus({preventScroll:true});return}
  var v=ancre(c.el.querySelector('.p'));vole(c,a,{x:v.x,y:v.y,u:v.u},560,function(){c.el.classList.remove('partie');pousse(c,2.4);tinte(1);toc(.8)});c.el.focus({preventScroll:true})}
D.addEventListener('cancel',function(e){e.preventDefault();ferme(false)});
D.addEventListener('click',function(e){if(e.target===D)ferme(false)});
document.querySelectorAll('[data-rend]').forEach(function(b){b.addEventListener('click',function(){ferme(false)})});
$('#garde').addEventListener('click',function(){ferme(true)});
pose.parentNode.addEventListener('click',function(){if(grande){pousse(grande,Math.random()<.5?2.4:-2.4);tinte(.9)}});
document.querySelectorAll('[data-n]').forEach(function(b){b.addEventListener('click',function(){n=Math.max(1,Math.min(G.max||12,n+ +b.getAttribute('data-n')));$('#n').textContent=n})});
$('#f').addEventListener('submit',function(e){e.preventDefault();var c=actif,q=c.q,nom=this.elements.nom.value.trim()||'Camille',mot=this.elements.mot.value.trim();
  $('#mde').textContent=nom;$('#mob').textContent='Semaine du '+q.court+', '+(n===1?'une personne':n+' personnes');$('#td').textContent=c.n+' '+MOIS[MOIS.indexOf(q.a.split(' ')[1])].slice(0,4).replace('juil','juil.').replace('avri','avr.').replace('sept','sept.');
  $('#mco').textContent=G.bonjour+'\n\n'+(n===1?'J\'aimerais':'Nous aimerions')+' venir du samedi '+q.a+' au samedi '+q.b+' '+q.an+', '+(n===1?'pour une personne':'nous serions '+n)+'. La semaine est-elle toujours libre ?'+(mot?'\n\n'+mot:'')+'\n\n'+nom;
  $('#e1').hidden=true;$('#e2').hidden=false;var t=$('.tampon');t.classList.remove('tombe');void t.getBoundingClientRect();t.classList.add('tombe');setTimeout(function(){toc(1)},calme?0:470);D.scrollTop=0;$('#vu').focus({preventScroll:true});if(grande)pousse(grande,1.2)});

// ---------- vos visiteurs / vous
var TXT={v:['<span>La clé est là,</span> <span>la semaine est libre.</span>','Passez la main sur les clés, puis décrochez celle qui vous plaît.'],o:['<span>Une semaine est louée ?</span> <span>Décrochez la clé.</span>','Vos visiteurs ne la voient plus. Vous la raccrochez, la semaine redevient libre.']};
if(matchMedia('(hover:none)').matches){TXT.v[1]='Décrochez celle qui vous plaît, pour voir.';$('#sous').textContent=TXT.v[1]}
function change(k){if(cote===k)return;cote=k;$('#v').setAttribute('aria-pressed',k==='v');$('#o').setAttribute('aria-pressed',k==='o');$('#titre').innerHTML=TXT[k][0];$('#sous').textContent=TXT[k][1];mesure();clefs.forEach(function(c){if(c.libre)setTimeout(function(){pousse(c,k==='o'?.9:-.9);if(c.t%4===0)tinte(.35)},c.t*16)})}
$('#v').addEventListener('click',function(){change('v')});$('#o').addEventListener('click',function(){change('o')});

// en arrivant, la porte vient de se refermer : les clés bougent encore
mesure();if(!calme)clefs.forEach(function(c){if(c.libre)setTimeout(function(){pousse(c,(1.5+hasard()*1.1)*(hasard()<.25?-1:1))},180+c.x*70+Math.floor(c.t/5)*50)});
})();
