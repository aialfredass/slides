(function(){
  var D = window.SLIDES, app = document.getElementById('app');
  var formId = D.forms[0].id, subjectId = null, chapIdx = 0, sIdx = 0;
  function form(id){ for (var i=0;i<D.forms.length;i++) if (D.forms[i].id===id) return D.forms[i]; return D.forms[0]; }
  function subj(f,id){ for (var i=0;i<f.subjects.length;i++) if (f.subjects[i].id===id) return f.subjects[i]; return null; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function en(s){ return s.lang === 'EN'; }

  /* Build a 6-8 slide deck for one chapter */
  function deck(s, c){
    if (c.slides && c.slides.length) return c.slides;
    var e = en(s), qs = (c.quiz && c.quiz.length ? c.quiz : (c.pq ? [c.pq] : []));
    var out = [];
    out.push({kind:'opener', title:c.t, chap:c.n, teach:c.teach,
      d:{type:'cycle', items:(c.terms||[]).map(function(t){return t[0];})}});
    out.push({kind:'index', title:(e?'What this chapter covers':'Kandungan bab ini'), items:(c.rules||[]).slice(0,6)});
    if (c.terms && c.terms.length) out.push({kind:'terms', title:(e?'Key terms':'Istilah penting'), terms:c.terms,
      d:{type:'parts', items:c.terms.map(function(t){return t[0];})}});
    if (c.rules && c.rules.length) out.push({kind:'teach', title:(e?'Rules and steps':'Hukum dan langkah'), rules:c.rules, d:c.d});
    out.push({kind:'example', title:(e?'Worked example':'Contoh berjawab'), ex:c.ex,
      d:{type:'formula', items:((c.ex&&c.ex.steps)||[]).slice(0,4)}});
    for (var i=0;i<qs.length;i+=2){
      out.push({kind:'quiz', title:(e?'Quiz':'Kuiz'), qs:qs.slice(i,i+2), d:null});
    }
    return out;
  }
  function curDeck(){ var s = subj(form(formId), subjectId); return s ? deck(s, s.chapters[chapIdx]) : null; }

  function parseHash(){
    var p = (location.hash||'').replace(/^#\/?/,'').split('/').filter(Boolean);
    if (!p.length) return;
    var f = form(p[0]); formId = f.id;
    if (p[1]) { var s = subj(f,p[1]); if (s) { subjectId = s.id;
      chapIdx = Math.min(Math.max(parseInt(p[2]||'1',10)-1,0), s.chapters.length-1);
      var dv = deck(s, s.chapters[chapIdx]);
      sIdx = Math.min(Math.max(parseInt(p[3]||'1',10)-1,0), dv.length-1); } }
  }
  function setHash(push){
    var h = '#/' + formId + (subjectId ? '/' + subjectId + '/' + (chapIdx+1) + '/' + (sIdx+1) : '');
    if (location.hash === h) return;
    if (push) history.pushState(null,'',h); else history.replaceState(null,'',h);
  }

  function home(){
    document.body.classList.remove('clean');
    var f = form(formId);
    var cards = f.subjects.map(function(s){
      return '<button class="card" data-sub="'+s.id+'" style="--c:'+(s.colour||'#2b4a63')+'">'
        + '<span class="band"></span><span class="in">'
        + '<span class="nm">'+esc(s.name)+'</span><span class="sub">'+esc(s.note||'')+'</span>'
        + '<span class="row"><span class="chip'+(en(s)?' en':'')+'">'+esc(s.lang)+'</span>'
        + '<span class="count">'+s.chapters.length+' chapter'+(s.chapters.length===1?'':'s')+'</span></span>'
        + '</span></button>';
    }).join('');
    var tabs = D.forms.map(function(x){ return '<button data-form="'+x.id+'" aria-pressed="'+(x.id===formId)+'">'+esc(x.name)+'</button>'; }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>KSSM Slides</b></div>'
      + '<h1>Form 1 to 3, every subject. One deck per chapter.</h1>'
      + '<p class="lede">Pick a form, then a subject, then a chapter. Each chapter is a deck: what you will learn, the key terms, teaching slides with animated diagrams, a worked example, and a quiz.</p></div>'
      + '<div class="wrap"><div class="forms" role="group" aria-label="Form">'+tabs+'</div><div class="grid">'+cards+'</div>'
      + '<div class="foot">Chapter titles follow the KSSM textbooks. Mathematics and Science come as separate Malay and English decks.</div></div>';
    [].forEach.call(app.querySelectorAll('[data-form]'), function(b){ b.onclick = function(){ formId = b.getAttribute('data-form'); subjectId = null; setHash(true); home(); window.scrollTo(0,0); }; });
    [].forEach.call(app.querySelectorAll('[data-sub]'), function(b){ b.onclick = function(){ subjectId = b.getAttribute('data-sub'); chapIdx = 0; sIdx = 0; setHash(true); slide(); }; });
  }

  function slide(){
    document.body.classList.remove('clean');
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var dv = deck(s, s.chapters[chapIdx]), sl = dv[sIdx], e = en(s);
    var vis = (sl.d && sl.kind !== 'opener' && window.renderDiagram) ? window.renderDiagram({d:sl.d, rules:sl.rules, terms:sl.terms, t:sl.title}, e) : '';
    var single = vis ? '' : ' single';
    var body = '';
    if (sl.kind === 'opener'){
      body = '<div class="lead"><div class="chap">'+esc(sl.chap||'')+'</div><h2>'+esc(sl.title)+'</h2>'
        + '<p class="teach">'+esc(sl.line||sl.teach||'')+'</p>'
        + '<div class="pill">'+esc(f.name)+' · '+esc(s.name)+'</div></div>';
    } else if (sl.kind === 'index'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2><ol class="rules">'
        + (sl.items||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('') + '</ol></div>';
    } else if (sl.kind === 'idea'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2><p class="teach">'+esc(sl.line||'')+'</p></div>';
    } else if (sl.kind === 'terms'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2><div class="terms">'
        + sl.terms.map(function(t){ return '<div class="term"><b>'+esc(t[0])+'</b><span>'+esc(t[1])+'</span></div>'; }).join('')
        + '</div></div>';
    } else if (sl.kind === 'teach'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2><ol class="rules">'
        + (sl.rules||[]).map(function(r){ return '<li>'+esc(r)+'</li>'; }).join('') + '</ol></div>';
    } else if (sl.kind === 'example'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2>'
        + '<p class="q">'+esc(sl.ex?sl.ex.q:'')+'</p><ol class="rules">'
        + ((sl.ex&&sl.ex.steps)||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')
        + '</ol><div class="ans"><span>'+(e?'Answer':'Jawapan')+'</span> '+esc(sl.ex?sl.ex.a:'')+'</div></div>';
    } else if (sl.kind === 'quiz'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2>'
        + sl.qs.map(function(q,i){
            return '<div class="qrow"><span class="q">'+(i+1)+'. '+esc(q.q)+'</span>'
              + '<button class="rev" type="button">'+(e?'Answer':'Jawapan')+'</button>'
              + '<span class="pa" hidden>'+esc(q.a)+'</span></div>';
          }).join('') + '</div>';
    }
    var list = s.chapters.map(function(ch,i){
      return '<li><button data-jump="'+i+'" aria-current="'+(i===chapIdx)+'"><span class="n">'+(i+1)+'</span><span>'+esc(ch.t)+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="stage" style="--c:'+(s.colour||'#2b4a63')+'">'
      + '<div class="slide" id="sl">'
      +   '<div class="furn"><span class="tag"><span class="dot"></span>'+esc(f.name)+' · '+esc(s.name)+' · '+esc(s.chapters[chapIdx].t)+'</span><span>'+(sIdx+1)+' / '+dv.length+'</span></div>'
      +   '<div class="body'+single+'"><div class="text">'+body+'</div>'+(vis?'<div class="vis">'+vis+'</div>':'')+'</div>'
      +   '<div class="bar"><i style="width:'+((sIdx+1)/dv.length*100)+'%"></i></div>'
      + '</div>'
      + '<button class="ctrl back" id="back" type="button">← Subjects</button>'
      + '<button class="ctrl prev" id="prev" type="button" aria-label="Previous slide"'+(chapIdx===0&&sIdx===0?' disabled':'')+'>‹</button>'
      + '<button class="ctrl next" id="next" type="button" aria-label="Next slide"'+(sIdx===dv.length-1?' disabled':'')+'>›</button>'
      + '<button class="ctrl menu" id="menu" type="button">Chapters</button>'
      + '<div class="rot">Turn your phone sideways</div>'
      + '</div>'
      + '<div class="sheet" id="sheet" hidden><div class="sheet-in">'
      +   '<div class="sheet-h"><b>'+esc(s.name)+' · '+s.chapters.length+' chapters</b><button class="rev" id="close" type="button" style="background:#f4efec;color:#251f21;padding:8px 12px;border-radius:8px;font-size:13px">Close</button></div>'
      +   '<ol>'+list+'</ol></div></div>';
    document.getElementById('back').onclick = function(e2){ e2.stopPropagation(); subjectId = null; setHash(true); home(); };
    document.getElementById('prev').onclick = function(e2){ e2.stopPropagation(); go(-1); };
    document.getElementById('next').onclick = function(e2){ e2.stopPropagation(); go(1); };
    document.getElementById('menu').onclick = function(e2){ e2.stopPropagation(); document.getElementById('sheet').hidden = false; };
    document.getElementById('close').onclick = function(){ document.getElementById('sheet').hidden = true; };
    document.getElementById('sheet').onclick = function(e2){ if (e2.target.id === 'sheet') e2.currentTarget.hidden = true; };
    [].forEach.call(document.querySelectorAll('.qrow .rev'), function(b){
      b.onclick = function(e2){ e2.stopPropagation(); var pa = b.parentNode.querySelector('.pa');
        pa.hidden = !pa.hidden; b.textContent = pa.hidden ? (e?'Answer':'Jawapan') : (e?'Hide':'Sembunyi'); };
    });
    document.getElementById('sl').onclick = function(){ document.body.classList.toggle('clean'); };
    [].forEach.call(document.querySelectorAll('[data-jump]'), function(b){
      b.onclick = function(){ chapIdx = parseInt(b.getAttribute('data-jump'),10); sIdx = 0; document.getElementById('sheet').hidden = true; setHash(true); slide(); };
    });
  }

  function go(d){
    var s = subj(form(formId), subjectId); if (!s) return;
    var dv = deck(s, s.chapters[chapIdx]);
    var n = sIdx + d;
    if (n < 0 || n >= dv.length) return;
    sIdx = n;
    setHash(true); slide();
  }
  document.addEventListener('keydown', function(e){
    if (!subjectId) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') { var sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; else { subjectId = null; setHash(true); home(); } }
    else if (e.key === 'p' || e.key === 'P') { document.body.classList.toggle('clean'); }
  });
  var tx = 0, ty = 0;
  document.addEventListener('touchstart', function(e){ tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY; }, {passive:true});
  document.addEventListener('touchend', function(e){
    if (!subjectId) return;
    var sh = document.getElementById('sheet'); if (sh && !sh.hidden) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)*1.6) go(dx < 0 ? 1 : -1);
  }, {passive:true});
  window.addEventListener('popstate', function(){ parseHash(); if (subjectId) slide(); else home(); });
  parseHash();
  if (subjectId) slide(); else home();
})();
