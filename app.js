(function(){
  var D = window.SLIDES, app = document.getElementById('app');
  var formId = D.forms[0].id, subjectId = null, idx = 0;
  function form(id){ for (var i=0;i<D.forms.length;i++) if (D.forms[i].id===id) return D.forms[i]; return D.forms[0]; }
  function subj(f,id){ for (var i=0;i<f.subjects.length;i++) if (f.subjects[i].id===id) return f.subjects[i]; return null; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function parseHash(){
    var p = (location.hash||'').replace(/^#\/?/,'').split('/').filter(Boolean);
    if (!p.length) return;
    var f = form(p[0]); formId = f.id;
    if (p[1]) { var s = subj(f,p[1]); if (s) { subjectId = s.id; idx = Math.min(Math.max(parseInt(p[2]||'1',10)-1,0), s.chapters.length-1); } }
  }
  function setHash(push){
    var h = '#/' + formId + (subjectId ? '/' + subjectId + '/' + (idx+1) : '');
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
        + '<span class="row"><span class="chip'+(s.lang==='EN'?' en':'')+'">'+esc(s.lang)+'</span>'
        + '<span class="count">'+s.chapters.length+' chapter'+(s.chapters.length===1?'':'s')+'</span></span>'
        + '</span></button>';
    }).join('');
    var tabs = D.forms.map(function(x){ return '<button data-form="'+x.id+'" aria-pressed="'+(x.id===formId)+'">'+esc(x.name)+'</button>'; }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>KSSM Slides</b></div>'
      + '<h1>Form 1 to 3, every subject. One slide per chapter.</h1>'
      + '<p class="lede">Pick a form, then a subject. Each chapter opens as a teaching slide: what the chapter explains, the terms you need, the rules, a worked example, and one short check with the answer hidden until you tap.</p></div>'
      + '<div class="wrap"><div class="forms" role="group" aria-label="Form">'+tabs+'</div><div class="grid">'+cards+'</div>'
      + '<div class="foot">Chapter titles follow the KSSM textbooks. Mathematics and Science come as separate Malay and English decks.</div></div>';
    [].forEach.call(app.querySelectorAll('[data-form]'), function(b){ b.onclick = function(){ formId = b.getAttribute('data-form'); subjectId = null; setHash(true); home(); window.scrollTo(0,0); }; });
    [].forEach.call(app.querySelectorAll('[data-sub]'), function(b){ b.onclick = function(){ subjectId = b.getAttribute('data-sub'); idx = 0; setHash(true); slide(); }; });
  }
  function slide(){
    document.body.classList.remove('clean');
    var f = form(formId), s = subj(f, subjectId);
    if (!s) { home(); return; }
    var c = s.chapters[idx], en = s.lang === 'EN';
    var terms = (c.terms||[]).map(function(t){ return '<div class="term"><b>'+esc(t[0])+'</b> <span>— '+esc(t[1])+'</span></div>'; }).join('');
    var rules = (c.rules||[]).map(function(r){ return '<li>'+esc(r)+'</li>'; }).join('');
    var steps = ((c.ex&&c.ex.steps)||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('');
    var list = s.chapters.map(function(ch,i){
      return '<li><button data-jump="'+i+'" aria-current="'+(i===idx)+'"><span class="n">'+(i+1)+'</span><span>'+esc(ch.t)+'</span></button></li>';
    }).join('');
    var qs = (c.quiz && c.quiz.length ? c.quiz : (c.pq ? [c.pq] : []));
    var quizRows = qs.map(function(q,i){
      return '<span class="qrow"><span class="q">'+(i+1)+'. '+esc(q.q)+'</span>'
        + '<button class="rev" type="button" data-q="'+i+'">'+(en?'Answer':'Jawapan')+'</button>'
        + '<span class="pa" hidden>'+esc(q.a)+'</span></span>';
    }).join('');
    var vis = (window.renderDiagram ? window.renderDiagram(c, en) : '');
    app.innerHTML = '<div class="stage" style="--c:'+(s.colour||'#2b4a63')+'">'
      + '<div class="slide" id="sl">'
      +   '<div class="furn"><span class="tag"><span class="dot"></span>'+esc(f.name)+' · '+esc(s.name)+'</span><span>'+(idx+1)+' / '+s.chapters.length+'</span></div>'
      +   '<div class="chap">'+esc(c.n||('Chapter '+(idx+1)))+'</div>'
      +   '<h2>'+esc(c.t)+'</h2>'
      +   '<div class="main">'
      +     '<div class="left">'
      +       '<div><div class="h">'+(en?'What this chapter explains':'Apa bab ini terangkan')+'</div><p class="teach">'+esc(c.teach||'')+'</p></div>'
      +       '<div><div class="h">'+(en?'Key terms':'Istilah penting')+'</div><div class="terms">'+terms+'</div></div>'
      +     '</div>'
      +     '<div class="vis" id="vis">'+vis+'</div>'
      +   '</div>'
      +   '<div class="exrow"><div><span class="lbl">'+(en?'Worked example':'Contoh berjawab')+'</span>'
      +     '<p class="q">'+esc(c.ex?c.ex.q:'')+'</p><ol>'+steps+'</ol></div>'
      +     '<div class="a">'+(en?'Answer: ':'Jawapan: ')+'<b>'+esc(c.ex?c.ex.a:'')+'</b></div></div>'
      +   '<div class="quiz"><span class="h">'+(en?'Quiz':'Kuiz')+'</span>'+quizRows+'</div>'
      + '</div>'
      + '<button class="ctrl back" id="back" type="button">← Subjects</button>'
      + '<button class="ctrl prev" id="prev" type="button" aria-label="Previous chapter"'+(idx===0?' disabled':'')+'>‹</button>'
      + '<button class="ctrl next" id="next" type="button" aria-label="Next chapter"'+(idx===s.chapters.length-1?' disabled':'')+'>›</button>'
      + '<button class="ctrl menu" id="menu" type="button">Chapters</button>'
      + '<div class="rot">Turn your phone sideways for a bigger slide</div>'
      + '</div>'
      + '<div class="sheet" id="sheet" hidden><div class="sheet-in">'
      +   '<div class="sheet-h"><b>'+esc(s.name)+' · '+s.chapters.length+' chapters</b><button class="rev" id="close" type="button" style="background:#f4efec;color:#251f21;padding:8px 12px;border-radius:8px;font-size:13px">Close</button></div>'
      +   '<ol>'+list+'</ol>'
      + '</div></div>';
    document.getElementById('back').onclick = function(e){ e.stopPropagation(); subjectId = null; setHash(true); home(); };
    document.getElementById('prev').onclick = function(e){ e.stopPropagation(); go(-1); };
    document.getElementById('next').onclick = function(e){ e.stopPropagation(); go(1); };
    document.getElementById('menu').onclick = function(e){ e.stopPropagation(); document.getElementById('sheet').hidden = false; };
    document.getElementById('close').onclick = function(){ document.getElementById('sheet').hidden = true; };
    document.getElementById('sheet').onclick = function(e){ if (e.target.id === 'sheet') e.currentTarget.hidden = true; };
    [].forEach.call(document.querySelectorAll('.quiz .rev'), function(b){
      b.onclick = function(e){
        e.stopPropagation();
        var pa = b.parentNode.querySelector('.pa');
        pa.hidden = !pa.hidden;
        b.textContent = pa.hidden ? (en?'Answer':'Jawapan') : (en?'Hide':'Sembunyi');
      };
    });
    document.getElementById('sl').onclick = function(){ document.body.classList.toggle('clean'); };
    [].forEach.call(document.querySelectorAll('[data-jump]'), function(b){
      b.onclick = function(){ idx = parseInt(b.getAttribute('data-jump'),10); document.getElementById('sheet').hidden = true; setHash(true); slide(); };
    });
  }
  function go(d){
    var s = subj(form(formId), subjectId), n = idx + d;
    if (!s || n < 0 || n >= s.chapters.length) return;
    idx = n; setHash(true); slide();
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
