// Outils des guides. Tout se passe dans la page : rien n'est envoyé ni enregistré.
(function(){
  document.addEventListener('click',function(e){
    var b=e.target.closest('button.cop');if(!b)return;
    var t=document.getElementById(b.getAttribute('data-de')).innerText;
    function fait(){var a=b.textContent;b.textContent='Copié';b.classList.add('ok');setTimeout(function(){b.textContent=a;b.classList.remove('ok')},1800)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(fait,secours)}else secours();
    function secours(){var z=document.createElement('textarea');z.value=t;z.style.position='fixed';z.style.opacity='0';document.body.appendChild(z);z.select();try{document.execCommand('copy');fait()}catch(x){}z.remove()}
  });

  // Guide « fiche Google » : une question, deux chemins.
  var d=document.getElementById('diag');
  if(d){var r=document.getElementById('diag-r');
    d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      d.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
      r.innerHTML=b.value==='oui'
        ?'Votre fiche existe et Google la montre. Le sujet est ce qu\'elle raconte\u00a0: passez aux points <a href="#e5">5, 6 et 7</a>.'
        :'Le problème vient de la fiche elle-même. Commencez par les points <a href="#e2">2, 3 et 4</a>, dans cet ordre.'})}

  // Guide « devis sans réponse » : les trois messages se remplissent avec vos mots.
  var c=document.getElementById('chantier');
  if(c){var s=document.getElementById('semaine'),v=document.getElementById('validite');
    function vals(i,def){var x=i.value.trim();return x||def}
    function ecrire(){
      document.querySelectorAll('[data-champ=chantier]').forEach(function(m){m.textContent=vals(c,'salle de bains')});
      document.querySelectorAll('[data-champ=semaine]').forEach(function(m){m.textContent=vals(s,'12 janvier')});
      document.querySelectorAll('[data-champ=validite]').forEach(function(m){m.textContent=vals(v,'30 janvier')})}
    [c,s,v].forEach(function(i){i.addEventListener('input',ecrire)});ecrire()}

  // Guide « demande de devis » : la question propre à chaque métier.
  var m=document.getElementById('metier');
  if(m){var q=document.getElementById('q-metier'),Q={
      couvreur:'Quel type de toit (tuiles, ardoises, bac acier), et est-ce qu\'il pleut dans la maison en ce moment\u00a0?',
      plombier:'Est-ce qu\'il y a une fuite en cours, et avez-vous pu couper l\'eau\u00a0?',
      electricien:'C\'est une panne, une mise aux normes ou une installation neuve\u00a0?',
      macon:'Avez-vous un plan ou un permis, même provisoire\u00a0?',
      peintre:'Combien de pièces, et dans quel état sont les murs aujourd\'hui\u00a0?',
      paysagiste:'Quelle surface environ, et est-ce qu\'une petite machine peut passer jusqu\'au jardin\u00a0?',
      menuisier:'Combien d\'ouvertures ou de meubles, et avez-vous des mesures approximatives\u00a0?',
      nettoyage:'C\'est une fois ou régulier, et pour quelle surface environ\u00a0?'};
    m.addEventListener('change',function(){q.textContent=Q[m.value]});q.textContent=Q[m.value]}

  // Guide « prix » : le coût sur trois ans.
  var p=document.getElementById('creation');
  if(p){var a=document.getElementById('mois'),n=document.getElementById('domaine'),o=document.getElementById('total');
    function eur(x){return Math.round(x).toLocaleString('fr-FR').replace(/\s/g,'\u202f')+'\u00a0€'}
    function calc(){var x=Math.max(0,+p.value||0),y=Math.max(0,+a.value||0),z=Math.max(0,+n.value||0);
      o.innerHTML='<strong>'+eur(x+36*y+3*z)+' sur trois ans</strong>dont '+eur(x)+' au départ et '+eur(36*y+3*z)+' de frais qui reviennent.'}
    [p,a,n].forEach(function(i){i.addEventListener('input',calc)});calc()}
})();
