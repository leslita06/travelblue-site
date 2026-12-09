(function(){
  'use strict';
  var d=document, root=d.documentElement;
  root.classList.remove('no-js');

  /* en-tête */
  var hdr=d.querySelector('.hdr');
  function onScroll(){ if(hdr&&!hdr.classList.contains('is-page')) hdr.classList.toggle('is-solid', window.scrollY>40); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* menu mobile */
  var burger=d.getElementById('burger');
  if(burger){
    burger.addEventListener('click',function(){
      var open=d.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded',open?'true':'false');
    });
    d.querySelectorAll('.drawer a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false');});});
    window.addEventListener('keydown',function(e){ if(e.key==='Escape'){d.body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false');} });
  }

  /* vidéo du héros : source adaptée à l'écran */
  var v=d.querySelector('.hero video');
  if(v){
    var small=window.matchMedia('(max-width:820px)').matches;
    var src=v.getAttribute(small?'data-src-sm':'data-src');
    var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(src && !reduce){
      var s=d.createElement('source'); s.src=src; s.type='video/mp4'; v.appendChild(s);
      v.load(); var p=v.play(); if(p&&p.catch) p.catch(function(){});
    }
  }

  /* apparition */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);} });},{rootMargin:'0px 0px -8% 0px',threshold:0.05});
    rv.forEach(function(el){io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in');});

  /* compteurs */
  d.querySelectorAll('[data-count]').forEach(function(el){
    var target=parseInt(el.getAttribute('data-count'),10), suf=el.getAttribute('data-suffix')||'', done=false;
    function run(){ if(done) return; done=true; var t0=null;
      function step(t){ if(!t0)t0=t; var k=Math.min(1,(t-t0)/1200), e=1-Math.pow(1-k,3);
        el.textContent=Math.round(target*e).toLocaleString(root.lang==='en'?'en-US':'fr-FR').replace(/\u202f|\u00a0/g,' ')+suf; if(k<1) requestAnimationFrame(step); }
      requestAnimationFrame(step); }
    if('IntersectionObserver' in window){ var o=new IntersectionObserver(function(es){ if(es[0].isIntersecting){run(); o.disconnect();} }); o.observe(el); } else run();
  });

  /* FAQ : recherche et filtres */
  var fq=d.getElementById('faqSearch');
  if(fq){
    var items=[].slice.call(d.querySelectorAll('.faq details')), chips=[].slice.call(d.querySelectorAll('.chip')), none=d.querySelector('.faq__none'), cat='all';
    function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
    function apply(){ var q=norm(fq.value.trim()), n=0;
      items.forEach(function(it){ var ok=(cat==='all'||it.dataset.cat===cat)&&(!q||norm(it.textContent).indexOf(q)>-1); it.hidden=!ok; if(ok)n++; });
      d.querySelectorAll('.faq h3.grp').forEach(function(h){ var c=h.dataset.cat; h.hidden=!items.some(function(it){return it.dataset.cat===c&&!it.hidden;}); });
      if(none) none.style.display=n?'none':'block'; }
    fq.addEventListener('input',apply);
    chips.forEach(function(c){c.addEventListener('click',function(){ chips.forEach(function(x){x.setAttribute('aria-pressed','false');}); c.setAttribute('aria-pressed','true'); cat=c.dataset.cat; apply(); });});
  }

  /* devis rapide (accueil) */
  var quick=d.getElementById('quick');
  if(quick){ quick.addEventListener('submit',function(e){ e.preventDefault(); var f=new FormData(quick), q=[];
    f.forEach(function(val,k){ if(val) q.push(encodeURIComponent(k)+'='+encodeURIComponent(val)); });
    location.href=quick.getAttribute('action')+(q.length?'?'+q.join('&'):''); }); }

  /* formulaire de devis guidé */
  var wiz=d.getElementById('wiz');
  if(wiz){
    var T=JSON.parse(d.getElementById('i18n').textContent);
    var panes=[].slice.call(wiz.querySelectorAll('.pane')), dots=[].slice.call(d.querySelectorAll('.steps li')), cur=0;
    var prev=d.getElementById('prev'), next=d.getElementById('next'), nav=d.getElementById('wizNav');
    var F=function(n){return wiz.elements[n];};
    var today=new Date(); today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
    var iso=today.toISOString().slice(0,10);
    F('depart').min=iso; F('retour').min=iso;
    /* préremplissage depuis l'accueil */
    var qs=new URLSearchParams(location.search);
    ['from','to','depart','pax'].forEach(function(k){ if(qs.get(k)&&F(k)){ if(k==='pax'){paxSet(parseInt(qs.get(k),10)||1);} else F(k).value=qs.get(k);} });
    function paxSet(n){ n=Math.max(1,Math.min(99,n)); F('pax').value=n; d.getElementById('paxOut').textContent=n; d.getElementById('grpHint').hidden=n<5; }
    d.getElementById('paxMinus').addEventListener('click',function(){paxSet(+F('pax').value-1);});
    d.getElementById('paxPlus').addEventListener('click',function(){paxSet(+F('pax').value+1);});
    paxSet(+F('pax').value||1);
    function tripType(){ var r=wiz.querySelector('input[name=trip]:checked'); return r?r.value:'ar'; }
    function syncTrip(){ var ar=tripType()==='ar'; d.getElementById('retourField').hidden=!ar; }
    wiz.querySelectorAll('input[name=trip]').forEach(function(r){r.addEventListener('change',syncTrip);}); syncTrip();
    d.getElementById('swapBtn').addEventListener('click',function(){ var a=F('from').value; F('from').value=F('to').value; F('to').value=a; });
    F('depart').addEventListener('change',function(){ F('retour').min=F('depart').value||iso; });

    function mark(name,ok,msg){ var el=F(name), fld=el.closest('.field'); fld.classList.toggle('invalid',!ok); if(!ok&&msg) fld.querySelector('.err').textContent=msg; return ok; }
    function validate(i){ var ok=true, first=null;
      function chk(n,c,m){ var r=mark(n,c,m); if(!r&&!first) first=F(n); ok=ok&&r; }
      if(i===0){ chk('from',F('from').value.trim().length>1,T.req); chk('to',F('to').value.trim().length>1,T.req); }
      if(i===1){ chk('depart',!!F('depart').value&&F('depart').value>=iso,T.date);
        if(tripType()==='ar') chk('retour',!!F('retour').value&&F('retour').value>=F('depart').value,T.ret); }
      if(i===2){ chk('nom',F('nom').value.trim().length>1,T.req);
        chk('email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(F('email').value.trim()),T.mail);
        chk('tel',F('tel').value.replace(/\D/g,'').length>=8,T.tel); }
      if(first) first.focus(); return ok; }
    wiz.querySelectorAll('input,select,textarea').forEach(function(el){ el.addEventListener('input',function(){ var f=el.closest('.field'); if(f) f.classList.remove('invalid'); }); });

    function fmt(dt){ if(!dt) return '—'; var p=dt.split('-'); var o=new Date(+p[0],+p[1]-1,+p[2]); return o.toLocaleDateString(root.lang==='en'?'en-GB':'fr-FR',{weekday:'short',day:'numeric',month:'long',year:'numeric'}); }
    function lbl(name){ var r=wiz.querySelector('input[name='+name+']:checked'); return r?r.closest('label').textContent.trim():'—'; }
    function services(){ var a=[].slice.call(wiz.querySelectorAll('input[name=svc]:checked')).map(function(c){return c.closest('label').textContent.trim();}); return a.length?a.join(', '):'—'; }
    function data(){ var flex=F('flex'); return [
      [T.s1,[[T.trip,lbl('trip')],[T.from,F('from').value.trim()],[T.to,F('to').value.trim()],[T.svc,services()]]],
      [T.s2,[[T.dep,fmt(F('depart').value)]].concat(tripType()==='ar'?[[T.ret2,fmt(F('retour').value)]]:[]).concat([[T.flex,flex.options[flex.selectedIndex].text]])],
      [T.s3,[[T.pax,F('pax').value],[T.cls,lbl('cls')],[T.nom,F('nom').value.trim()],[T.soc,F('soc').value.trim()||'—'],[T.email,F('email').value.trim()],[T.tel2,F('tel').value.trim()]].concat(F('msg').value.trim()?[[T.msg,F('msg').value.trim()]]:[])]
    ]; }
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
    function recap(){ var D=data(), h='';
      D.forEach(function(b,i){ h+='<div class="recap__box"><h3>'+esc(b[0])+'<button type="button" data-go="'+i+'">'+esc(T.edit)+'</button></h3><dl>';
        b[1].forEach(function(r){h+='<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>';}); h+='</dl></div>'; });
      d.getElementById('recap').innerHTML=h;
      d.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.go);});});
      var txt=T.intro+'\n'; D.forEach(function(b){ txt+='\n— '+b[0]+' —\n'; b[1].forEach(function(r){txt+=r[0]+' : '+r[1]+'\n';}); });
      d.getElementById('sendWa').href='https://wa.me/2250713031153?text='+encodeURIComponent(txt);
      d.getElementById('sendMail').href='mailto:info@travelblue.fr?subject='+encodeURIComponent(T.subject+' — '+F('from').value.trim()+' → '+F('to').value.trim())+'&body='+encodeURIComponent(txt);
    }
    function go(i){ cur=i;
      panes.forEach(function(p,k){p.classList.toggle('on',k===i);});
      dots.forEach(function(s,k){s.classList.toggle('on',k===i); s.classList.toggle('done',k<i);});
      prev.hidden=i===0; nav.hidden=i===3;
      next.querySelector('span').textContent=i===2?T.see:T.next;
      if(i===3) recap();
      var top=wiz.getBoundingClientRect().top+window.scrollY-96; if(window.scrollY>top) window.scrollTo({top:top,behavior:'smooth'});
      var h=panes[i].querySelector('h2'); if(h){h.setAttribute('tabindex','-1'); h.focus({preventScroll:true});}
    }
    next.addEventListener('click',function(){ if(validate(cur)) go(cur+1); });
    prev.addEventListener('click',function(){ if(cur>0) go(cur-1); });
    wiz.addEventListener('submit',function(e){e.preventDefault(); if(cur<3&&validate(cur)) go(cur+1);});
    d.getElementById('restart').addEventListener('click',function(){ go(0); });
    window.TB_go=go;
  }

  /* formulaire de contact : ouvre la messagerie, rien n'est envoyé automatiquement */
  var cf=d.getElementById('contactForm');
  if(cf){ cf.addEventListener('submit',function(e){ e.preventDefault(); var T=JSON.parse(d.getElementById('i18n').textContent), ok=true;
      ['nom','email','msg'].forEach(function(n){ var el=cf.elements[n], f=el.closest('.field'), good=n==='email'?/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()):el.value.trim().length>1; f.classList.toggle('invalid',!good); if(!good) ok=false; });
      if(!ok) return;
      var body=cf.elements.msg.value.trim()+'\n\n'+cf.elements.nom.value.trim()+(cf.elements.soc.value.trim()?' — '+cf.elements.soc.value.trim():'')+'\n'+cf.elements.email.value.trim()+(cf.elements.tel.value.trim()?'\n'+cf.elements.tel.value.trim():'');
      location.href='mailto:info@travelblue.fr?subject='+encodeURIComponent(T.subject)+'&body='+encodeURIComponent(body); });
    cf.querySelectorAll('input,textarea').forEach(function(el){el.addEventListener('input',function(){el.closest('.field').classList.remove('invalid');});});
  }

  var y=d.getElementById('year'); if(y) y.textContent=new Date().getFullYear();

  /* bouton WhatsApp sur mobile : visible après le premier écran */
  (function(){ var hero=d.querySelector('.hero, .phero'); function f(){ var lim=hero?hero.offsetHeight*0.6:300; d.body.classList.toggle('past-hero', window.scrollY>lim || !d.querySelector('.hero')); } window.addEventListener('scroll',f,{passive:true}); f(); })();
})();
