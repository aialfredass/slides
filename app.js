(function(){
  var D = window.SLIDES, app = document.getElementById('app');
  if (!D.boards) D.boards = [{id:'kssm', name:'KSSM', forms:D.forms||[]}];
  var boardId = D.boards[0].id;
  var formId = D.boards[0].forms[0].id, subjectId = null, chapIdx = 0, sIdx = 0;
  function board(id){ for (var i=0;i<D.boards.length;i++) if (D.boards[i].id===id) return D.boards[i]; return D.boards[0]; }
  function curBoard(){ return board(boardId); }
  function forms(){ return curBoard().forms; }
  function findForm(b,id){ for (var j=0;j<b.forms.length;j++) if (b.forms[j].id===id) return b.forms[j]; return null; }
  function form(id){
    for (var i=0;i<D.boards.length;i++) for (var j=0;j<D.boards[i].forms.length;j++){
      if (D.boards[i].forms[j].id===id){ boardId = D.boards[i].id; return D.boards[i].forms[j]; }
    }
    return forms()[0];
  }
  function subj(f,id){ for (var i=0;i<f.subjects.length;i++) if (f.subjects[i].id===id) return f.subjects[i]; return null; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function en(s){ return s.lang === 'EN'; }
  function zh(s){ return s.lang === 'ZH'; }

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

  function route(){
    var p = (location.hash||'').replace(/^#\/?/,'').split('/').filter(Boolean);
    if (!p.length) { boards(); return; }
    var b = null, i;
    for (i=0;i<D.boards.length;i++) if (D.boards[i].id === p[0]) b = D.boards[i];
    if (b){
      boardId = b.id;
      if (!p[1]) { formsView(); return; }
      var f = findForm(b, p[1]);
      if (!f) { formsView(); return; }
      formId = f.id;
      if (!p[2]) { subjectId = null; home(); return; }
      var s = subj(f, p[2]), g = groupOf(f, p[2]);
      if (s && p[3]) {
        subjectId = s.id;
        chapIdx = Math.min(Math.max(parseInt(p[3]||'1',10)-1,0), s.chapters.length-1);
        var dv = deck(s, s.chapters[chapIdx]);
        sIdx = Math.min(Math.max(parseInt(p[4]||'1',10)-1,0), dv.length-1);
        slide(); return;
      }
      if (s) { subjectId = s.id; chapters(); return; }
      if (g) { subjectId = g.key; langPick(); return; }
      subjectId = null; home(); return;
    }
    /* legacy links without a board */
    var lf = form(p[0]);
    if (!p[1]) { subjectId = null; home(); return; }
    var ls = subj(lf, p[1]), lg = groupOf(lf, p[1]);
    if (ls && p[2]) {
      subjectId = ls.id;
      chapIdx = Math.min(Math.max(parseInt(p[2]||'1',10)-1,0), ls.chapters.length-1);
      var lv = deck(ls, ls.chapters[chapIdx]);
      sIdx = Math.min(Math.max(parseInt(p[3]||'1',10)-1,0), lv.length-1);
      slide(); return;
    }
    if (ls) { subjectId = ls.id; chapters(); return; }
    if (lg) { subjectId = lg.key; langPick(); return; }
    home();
  }
  function setHash(push){
    var h = '#/' + boardId + '/' + formId + (subjectId ? '/' + subjectId + '/' + (chapIdx+1) + '/' + (sIdx+1) : '');
    if (location.hash === h) return;
    if (push) history.pushState(null,'',h); else history.replaceState(null,'',h);
  }

  function boards(){
    var cards = D.boards.map(function(b){
      var n = 0;
      b.forms.forEach(function(f){ n += f.subjects.length; });
      var formsLabel = b.forms.length + (b.id === 'kssr' ? ' standards' : ' forms');
      return '<button class="board" data-board="'+b.id+'">'
        + '<span class="bname">'+esc(b.name)+'</span>'
        + '<span class="btag">'+esc(b.tagline||'')+'</span>'
        + '<span class="bmeta">'+formsLabel+' · '+n+' subject'+(n===1?'':'s')+'</span>'
        + '<span class="bgo">Open →</span></button>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>KSSM &amp; KSSR Slides</b></div>'
      + '<h1>Every chapter as a deck you can present.</h1>'
      + '<p class="lede">Choose a curriculum. Inside, pick the year, then the subject, then the chapter.</p></div>'
      + '<div class="wrap"><div class="boards">'+cards+'</div>'
      + '<div class="foot">Decks follow the textbook chapter by chapter.</div></div>';
    [].forEach.call(app.querySelectorAll('[data-board]'), function(el){
      el.onclick = function(){ boardId = el.getAttribute('data-board'); location.hash = '#/' + boardId; window.scrollTo(0,0); };
    });
  }

  function formsView(){
    var b = curBoard();
    var rows = b.forms.map(function(f){
      var n = f.subjects.length, ch = 0;
      f.subjects.forEach(function(s){ ch += s.chapters.length; });
      return '<li><button data-form="'+f.id+'"><span class="tt">'+esc(f.name)+'</span>'
        + '<span class="len">'+(n ? n + ' subject' + (n===1?'':'s') + ' · ' + ch + ' chapters' : 'coming soon')+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>'+esc(b.name)+'</b></div>'
      + '<h1>'+esc(b.name)+'</h1><p class="lede">'+esc(b.tagline||'')+'</p></div>'
      + '<div class="wrap"><ol class="chaplist formlist">'+rows+'</ol>'
      + '<div class="foot"><button class="rev bk" type="button">← KSSM &amp; KSSR</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-form]'), function(el){
      el.onclick = function(){ formId = el.getAttribute('data-form'); subjectId = null; location.hash = '#/' + boardId + '/' + formId; };
    });
    app.querySelector('.bk').onclick = function(){ location.hash = '#/'; };
  }

  function groups(f){
    var order = [], map = {};
    f.subjects.forEach(function(s){
      var g = s.group || s.id;
      if (!map[g]) { map[g] = {key:g, name:s.groupName || s.name.replace(/ \((BM|English)\)$/,''), variants:[]}; order.push(map[g]); }
      map[g].variants.push(s);
    });
    return order;
  }
  function groupOf(f, key){ var g = groups(f).filter(function(x){return x.key===key;}); return g.length?g[0]:null; }

  function home(){
    document.body.classList.remove('clean');
    var f = form(formId);
    var cards = groups(f).map(function(g){
      var v = g.variants[0], many = g.variants.length > 1;
      return '<button class="card" data-group="'+g.key+'" style="--c:'+(v.colour||'#2b4a63')+'">'
        + '<span class="band"></span><span class="in">'
        + '<span class="nm">'+esc(g.name)+'</span>'
        + '<span class="sub">'+(many ? (g.variants.length===2?'Malay and English decks':'Decks') : esc(v.note||''))+'</span>'
        + '<span class="row"><span class="chip'+(many?'':' '+(en(v)?'en':''))+'">'+(many?'BM + EN':esc(v.lang))+'</span>'
        + '<span class="count">'+v.chapters.length+' chapter'+(v.chapters.length===1?'':'s')+'</span></span>'
        + '</span></button>';
    }).join('');
    var tabs = forms().map(function(x){ return '<button data-form="'+x.id+'" aria-pressed="'+(x.id===formId)+'">'+esc(x.name)+'</button>'; }).join('');
    var isPrimary = curBoard().id === 'kssr';
    var head = isPrimary ? (esc(f.name) + ' subjects') : 'Form 1 to 3, every subject. One deck per chapter.';
    var lede = isPrimary
      ? 'Pick a subject for ' + esc(f.name) + '. Mathematics, Science and Sejarah are in Chinese; Bahasa Melayu is in Malay and English is in English.'
      : 'Pick a form, then a subject. For Maths and Science you choose the language first. Then pick a chapter and present the deck.';
    var empty = cards ? '' : '<div class="empty"><b>'+esc(f.name)+' decks are being written.</b><span>Each subject will list its textbook chapters here, and every chapter opens as its own deck. Nothing is published for '+esc(f.name)+' yet.</span></div>';
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>'+esc(curBoard().name)+' Slides</b></div>'
      + '<h1>'+head+'</h1>'
      + '<p class="lede">'+lede+'</p></div>'
      + '<div class="wrap"><div class="forms" role="group" aria-label="Year">'+tabs+'</div><div class="grid">'+cards+'</div>'+empty
      + '<div class="foot"><button class="rev bk" type="button">← '+esc(curBoard().name)+'</button> &nbsp; Chapter titles follow the textbook.</div></div>';
    [].forEach.call(app.querySelectorAll('[data-form]'), function(b){ b.onclick = function(){ formId = b.getAttribute('data-form'); subjectId = null; location.hash = '#/' + boardId + '/' + formId; }; });
    var bk = app.querySelector('.bk'); if (bk) bk.onclick = function(){ location.hash = '#/' + boardId; };
    [].forEach.call(app.querySelectorAll('[data-group]'), function(b){ b.onclick = function(){
      var g = groupOf(f, b.getAttribute('data-group'));
      if (!g) return;
      if (g.variants.length > 1){ location.hash = '#/' + formId + '/' + g.key; }
      else { location.hash = '#/' + formId + '/' + g.variants[0].id; }
    }; });
  }

  function langPick(){
    var f = form(formId), g = groupOf(f, subjectId);
    if (!g) { home(); return; }
    var cards = g.variants.map(function(s){
      return '<button class="card" data-lang="'+s.id+'" style="--c:'+(s.colour||'#2b4a63')+'">'
        + '<span class="band"></span><span class="in"><span class="nm">'+(en(s)?'English':'Bahasa Melayu')+'</span>'
        + '<span class="sub">'+esc(s.note||'')+'</span>'
        + '<span class="row"><span class="chip'+(en(s)?' en':'')+'">'+esc(s.lang)+'</span>'
        + '<span class="count">'+s.chapters.length+' chapters</span></span></span></button>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>KSSM Slides</b></div>'
      + '<h1>'+esc(g.name)+'</h1><p class="lede">Choose the language for this deck.</p></div>'
      + '<div class="wrap"><div class="grid">'+cards+'</div>'
      + '<div class="foot"><button class="rev" id="bk" type="button" style="background:#251f21;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px">← Subjects</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-lang]'), function(b){ b.onclick = function(){ location.hash = '#/' + formId + '/' + b.getAttribute('data-lang'); }; });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + formId; };
  }

  function chapters(){
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var rows = s.chapters.map(function(c,i){
      return '<li><button data-chap="'+i+'"><span class="n">'+(i+1)+'</span><span class="tt">'+esc(c.t)+'</span>'
        + '<span class="len">'+deck(s,c).length+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>KSSM Slides</b></div>'
      + '<h1>'+esc(s.name)+'</h1><p class="lede">'+esc(f.name)+' · '+s.chapters.length+' chapters · tap a chapter to open its deck.</p></div>'
      + '<div class="wrap"><ol class="chaplist">'+rows+'</ol>'
      + '<div class="foot"><button class="rev" id="bk" type="button" style="background:#251f21;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px">← Subjects</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-chap]'), function(b){ b.onclick = function(){ location.hash = '#/' + formId + '/' + subjectId + '/' + (parseInt(b.getAttribute('data-chap'),10)+1) + '/1'; }; });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + formId; };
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
        + '</ol><div class="ans"><span>'+(zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan'))+'</span> '+esc(sl.ex?sl.ex.a:'')+'</div></div>';
    } else if (sl.kind === 'quiz'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2>'
        + sl.qs.map(function(q,i){
            return '<div class="qrow"><span class="q">'+(i+1)+'. '+esc(q.q)+'</span>'
              + '<button class="rev" type="button">'+(zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan'))+'</button>'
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
      +   '<canvas class="ink" id="ink" aria-hidden="true"></canvas>'
      + '</div>'
      + '<div class="inkbar" id="inkbar">'
      +   '<button class="ib on" id="ib-pen" type="button" title="Pen">✏️</button>'
      +   '<button class="ib" id="ib-hl" type="button" title="Highlighter">🖍️</button>'
      +   '<button class="ib" id="ib-er" type="button" title="Eraser">🩹</button>'
      +   '<span class="ibs">'
      +     '<button class="sw on" data-col="#111111" style="--s:#111111"></button>'
      +     '<button class="sw" data-col="#e03131" style="--s:#e03131"></button>'
      +     '<button class="sw" data-col="#1c7ed6" style="--s:#1c7ed6"></button>'
      +     '<button class="sw" data-col="#2f9e44" style="--s:#2f9e44"></button>'
      +     '<button class="sw" data-col="#f2c200" style="--s:#f2c200"></button>'
      +   '</span>'
      +   '<button class="ib" id="ib-clear" type="button" title="Clear">Clear</button>'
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
    document.getElementById('back').onclick = function(e2){ e2.stopPropagation(); location.hash = '#/' + boardId + '/' + formId + '/' + subjectId; };
    document.getElementById('prev').onclick = function(e2){ e2.stopPropagation(); go(-1); };
    document.getElementById('next').onclick = function(e2){ e2.stopPropagation(); go(1); };
    document.getElementById('menu').onclick = function(e2){ e2.stopPropagation(); document.getElementById('sheet').hidden = false; };
    document.getElementById('close').onclick = function(){ document.getElementById('sheet').hidden = true; };
    document.getElementById('sheet').onclick = function(e2){ if (e2.target.id === 'sheet') e2.currentTarget.hidden = true; };
    [].forEach.call(document.querySelectorAll('.qrow .rev'), function(b){
      b.onclick = function(e2){ e2.stopPropagation(); var pa = b.parentNode.querySelector('.pa');
        pa.hidden = !pa.hidden; b.textContent = pa.hidden ? (zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan')) : (zh(s)?'\u9690\u85cf':(e?'Hide':'Sembunyi')); };
    });
    document.getElementById('sl').onclick = function(){ document.body.classList.toggle('clean'); };
    [].forEach.call(document.querySelectorAll('[data-jump]'), function(b){
      b.onclick = function(){ chapIdx = parseInt(b.getAttribute('data-jump'),10); sIdx = 0; document.getElementById('sheet').hidden = true; setHash(true); slide(); };
    });
    ink();
  }

  function ink(){
    var cv = document.getElementById('ink'), bar = document.getElementById('inkbar');
    if (!cv || !bar) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mode = 'pen', colour = '#111111', drawing = false, last = null;
    function fit(){
      var r = cv.parentNode.getBoundingClientRect(), old = null;
      if (cv.width === Math.round(r.width*dpr) && cv.height === Math.round(r.height*dpr) && cv.dataset.fitted) return;
      if (cv.width && cv.height){ old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; old.getContext('2d').drawImage(cv, 0, 0); }
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = ctx.lineCap = 'round'; cv.dataset.fitted = '1';
      if (old){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(old, 0, 0, cv.width, cv.height); ctx.restore(); }
    }
    fit();
    function pos(ev){
      var r = cv.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    }
    function style(){
      if (mode === 'hl'){ ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35; ctx.lineWidth = 22; ctx.lineCap = 'butt'; }
      else if (mode === 'er'){ ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.lineWidth = 30; ctx.lineCap = 'round'; }
      else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; }
      ctx.strokeStyle = colour;
    }
    cv.addEventListener('pointerdown', function(ev){
      ev.stopPropagation(); ev.preventDefault();
      drawing = true; last = pos(ev);
      try { cv.setPointerCapture(ev.pointerId); } catch(e){}
      style(); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(last.x + 0.1, last.y + 0.1); ctx.stroke();
    });
    cv.addEventListener('pointermove', function(ev){
      if (!drawing) return; ev.preventDefault();
      var p = pos(ev); style();
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    });
    ['pointerup','pointercancel','pointerleave'].forEach(function(k){
      cv.addEventListener(k, function(){ drawing = false; });
    });
    cv.addEventListener('click', function(ev){ ev.stopPropagation(); });
    cv.addEventListener('dblclick', function(ev){ ev.stopPropagation(); });
    bar.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
    function setMode(m){
      mode = m; drawing = false;
      cv.classList.add('live');
      ['pen','hl','er'].forEach(function(k){ document.getElementById('ib-'+k).classList.toggle('on', k === m); });
    }
    document.getElementById('ib-pen').onclick = function(e){ e.stopPropagation(); setMode('pen'); };
    document.getElementById('ib-hl').onclick = function(e){ e.stopPropagation(); setMode('hl'); };
    document.getElementById('ib-er').onclick = function(e){ e.stopPropagation(); setMode('er'); };
    document.getElementById('ib-clear').onclick = function(e){ e.stopPropagation(); ctx.clearRect(0,0,cv.width,cv.height); };
    [].forEach.call(bar.querySelectorAll('.sw'), function(b){
      b.onclick = function(e){ e.stopPropagation(); colour = b.getAttribute('data-col');
        [].forEach.call(bar.querySelectorAll('.sw'), function(x){ x.classList.toggle('on', x === b); });
        if (mode === 'er') setMode('pen');
      };
    });
    window.addEventListener('resize', fit);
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
    else if (e.key === 'Escape') { var sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; else { location.hash = '#/' + boardId + '/' + formId + '/' + subjectId; } }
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
  window.addEventListener('popstate', function(){ route(); });
  function boot(){ route(); }
  if (window.__dataReady) window.__dataReady.then(boot).catch(boot); else boot();
})();
