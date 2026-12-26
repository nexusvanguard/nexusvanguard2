/* NEXUS : ce qu'un visiteur voit vraiment sur cette page.
   Ne garde que ce qui est affiché a l'ecran, jamais ce qui est cache dans le code.
   Lecture seule : aucun envoi, aucun cookie, rien n'est modifie. */
(() => {
  const D = document, W = innerWidth, R = [];
  const visible = e => {
    if (!e) return false;
    const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (b.height <= 1 || b.width <= 1 || s.visibility === 'hidden' || s.display === 'none') return false;
    let o = 1;
    for (let p = e; p && o > 0.1; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    return o > 0.1;
  };
  const y = e => Math.round(e.getBoundingClientRect().top + scrollY);
  const vus = {};
  const note = (type, texte, e) => {
    texte = String(texte).replace(/\s+/g, ' ').slice(0, 70);
    const cle = type + texte;
    if (vus[cle] || (vus[type] || 0) >= 4) return;
    vus[cle] = 1; vus[type] = (vus[type] || 0) + 1;
    R.push({ type, texte, y: e ? y(e) : 0, e });
  };
  const DEMO = /lorem ipsum|john doe|jane doe|john smith|votre contenu va ici|ajoutez votre titre|add your heading|your content goes here|votre texte ici|je suis un paragraphe|cliquez ici pour ajouter|page d.exemple|sample page|hello world!?$|bonjour tout le monde|bienvenue (sur|dans) wordpress|ajoutez une br[eè]ve description|titre de la diapositive|mots max|name surname|un site utilisant wordpress|12 34 56 78|01 23 45 67 89|il s.agit d.un texte de paragraphe|^nouveau paragraphe|[eé]crivez votre l[eé]gende|chez wix, nous|info@monsite|example\.com|votre-?(domaine|site)\.(fr|com)|city skyline|\[nom de l|slide title|write your caption|je suis un t[eé]moignage|description de l.élément de la liste|555-555-5555|mailservice\.com|servicedemessagerie\.com/i;
  const ANGLAIS = /^(read more|learn more|get in touch|our blog|our team|our services|contact us|get a quote|view more|load more|about us|search for:?|button|leave a reply|send message|subscribe)$/i;
  const TEL = /(?:\+33 ?|0)[1-9](?:[ .-]?\d{2}){4}/;
  const tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT);
  let n, telVu = null;
  const coupes = [];
  while ((n = tw.nextNode())) {
    const t = n.data.trim(), e = n.parentElement;
    if (!t || !e || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || !visible(e)) continue;
    if (DEMO.test(t)) note('texte de demonstration', t, e);
    if (ANGLAIS.test(t)) note('anglais', t, e);
    if (!telVu && TEL.test(t)) telVu = { t: t.match(TEL)[0], e };
    if (e.closest('h1,h2,h3')) {
      for (const m of n.data.matchAll(/[\p{L}']{5,}/gu)) {
        const r = D.createRange();
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const l = new Set([...r.getClientRects()].filter(q => q.width > 2).map(q => Math.round(q.top / 6)));
        if (l.size > 1) coupes.push([m[0], e]);
      }
    }
  }
  coupes.slice(0, 3).forEach(([m, e]) => note('mot coupe en deux dans un titre', m, e));
  const deb = D.documentElement.scrollWidth - W;
  if (deb > 8) note('la page deborde a droite', deb + ' px', null);
  if (telVu && !D.querySelector('a[href^="tel:"]')) note('telephone non cliquable', telVu.t, telVu.e);
  for (const a of D.querySelectorAll('a[href]')) {
    if (!visible(a)) continue;
    const h = a.getAttribute('href').trim(), nom = (a.innerText.trim() || a.getAttribute('aria-label') || 'icone').replace(/\s+/g, ' ').slice(0, 25);
    if (/^tel:/i.test(h)) {
      const c = decodeURIComponent(h.slice(4)).replace(/[^\d+]/g, '');
      if (c.replace('+', '').length < 9 || /^\+?0+$|^\+?(\d)\1+$|^555|123456789?0?$|12345678$/.test(c)) note('bouton d appel vers un faux numero', nom + ' -> ' + h.slice(4, 24), a);
    } else if (/^mailto:.*(mailservice|servicedemessagerie|example\.|exemple\.|monsite|mysite|votre)/i.test(h)) note('faux e-mail', h, a);
    else if (/(facebook|twitter|x|instagram|linkedin|youtube)\.com\/(wix\w*|\?|#|@|$)/i.test(h)) note('icone reseau social vers la mauvaise page', h, a);
  }
  [...D.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src') && visible(i)).slice(0, 3)
    .forEach(i => note('image cassee', i.alt || i.src.split('/').pop(), i));
  if (!D.querySelector('meta[name=viewport]')) note('pas adapte au telephone', 'balise viewport absente', null);
  const ro = D.querySelector('meta[name=robots]');
  if (ro && /noindex/i.test(ro.content)) note('page cachee a Google', ro.content, null);
  if (/^(accueil|home|wordpress|mon ?site|index)\b/i.test(D.title.trim()) || !D.title.trim()) note('titre Google faible', D.title || '(vide)', null);
  window.__voir = i => { const x = R[i]; if (x && x.e) x.e.scrollIntoView({ block: 'center' }); return x ? x.texte : null; };
  return JSON.stringify({ u: location.host, t: D.title.slice(0, 60), h1: [...D.querySelectorAll('h1')].filter(visible).map(h => h.innerText.replace(/\s+/g, ' ').slice(0, 60)).slice(0, 2), r: R.slice(0, 9).map((x, i) => i + ' ' + x.type + ' : ' + x.texte + ' @' + x.y) });
})()
