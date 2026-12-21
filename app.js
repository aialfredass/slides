(function(){
  var D = window.SLIDES, app = document.getElementById('app');
  if (!D.boards) D.boards = [{id:'kssm', name:'KSSM', forms:D.forms||[]}];
  var boardId = D.boards[0].id;
  var formId = D.boards[0].forms[0].id, subjectId = null, chapIdx = 0, sIdx = 0, modeId = 'slides';
  function board(id){ for (var i=0;i<D.boards.length;i++) if (D.boards[i].id===id) return D.boards[i]; return D.boards[0]; }
  function curBoard(){ return board(boardId); }
  function boardFull(b){ return b.id === 'kssr' ? 'Kurikulum Standard Sekolah Rendah' : 'Kurikulum Standard Sekolah Menengah'; }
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
      if (!p[1]) { modeId = 'slides'; modes(); return; }
      var q = p.slice(1);
      if (q[0] === 'slides' || q[0] === 'latihan'){ modeId = q[0]; q = q.slice(1); }
      else { modeId = 'slides'; }
      var f = q[0] ? findForm(b, q[0]) : null;
      formId = f ? f.id : b.forms[0].id;
      subjectId = null;
      if (!f) { home(); return; }
      if (!q[1]) { home(); return; }
      var s = subj(f, q[1]), g = groupOf(f, q[1]);
      if (s && q[2]) {
        subjectId = s.id;
        chapIdx = Math.min(Math.max(parseInt(q[2]||'1',10)-1,0), s.chapters.length-1);
        if (modeId === 'latihan') { sIdx = 0; latihanItem(); return; }
        var dv = deck(s, s.chapters[chapIdx]);
        sIdx = Math.min(Math.max(parseInt(q[3]||'1',10)-1,0), dv.length-1);
        slide(); return;
      }
      if (s) { subjectId = s.id; chapters(); return; }
      if (g) { subjectId = g.key; langPick(); return; }
      home(); return;
    }
    /* legacy links without a board */
    var lf = form(p[0]);
    modeId = 'slides';
    formId = lf ? lf.id : D.boards[0].forms[0].id;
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
    var h = '#/' + boardId + '/' + modeId + '/' + formId + (subjectId ? '/' + subjectId + '/' + (chapIdx+1) + '/' + (sIdx+1) : '');
    if (location.hash === h) return;
    if (push) history.pushState(null,'',h); else history.replaceState(null,'',h);
  }

  function boards(){
    var cards = D.boards.map(function(b){
      var seen = {}, n = 0, ch = 0;
      b.forms.forEach(function(f){
        groups(f).forEach(function(g){
          if (!seen[g.key]) { seen[g.key] = 1; n += 1; }
          if (g.variants[0] && g.variants[0].chapters) ch += g.variants[0].chapters.length;
        });
      });
      var full = b.id === 'kssr' ? 'Kurikulum Standard Sekolah Rendah' : 'Kurikulum Standard Sekolah Menengah';
      var range = b.forms.length ? (b.forms[0].name + ' to ' + b.forms[b.forms.length-1].name) : '';
      return '<button class="board" data-board="'+b.id+'">'
        + '<span class="bname bfull">'+esc(full)+'</span>'
        + '<span class="bmeta">'+esc(range)+' · '+n+' subject'+(n===1?'':'s')+' · '+ch+' chapter'+(ch===1?'':'s')+'</span>'
        + '<span class="bgo">Open →</span></button>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1>Slides</h1></div>'
      + '<div class="wrap"><div class="boards">'+cards+'</div></div>';
    [].forEach.call(app.querySelectorAll('[data-board]'), function(el){
      el.onclick = function(){ boardId = el.getAttribute('data-board'); location.hash = '#/' + boardId; window.scrollTo(0,0); };
    });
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
  function latihanSubject(f, id){ if (!f.latihan) return null; for (var i=0;i<f.latihan.length;i++) if (f.latihan[i].id===id) return f.latihan[i]; return null; }
  function latItems(s, idx){ var ls = latihanSubject(form(formId), s.id); if (!ls || !ls.chapters || !ls.chapters[idx]) return []; return ls.chapters[idx].items || []; }
  function latihanTotals(f){ var n = 0; (f.latihan||[]).forEach(function(l){ (l.chapters||[]).forEach(function(c){ n += (c.items||[]).length; }); }); return n; }

  function modes(){
    document.body.classList.remove('clean');
    var b = curBoard(), seen = {}, n = 0, ch = 0, lt = 0;
    b.forms.forEach(function(f){
      groups(f).forEach(function(g){ if (!seen[g.key]) { seen[g.key] = 1; n += 1; } });
      ch += 0; lt += latihanTotals(f);
    });
    b.forms.forEach(function(f){ groups(f).forEach(function(g){ if (g.variants[0] && g.variants[0].chapters) ch += g.variants[0].chapters.length; }); });
    var cards = '<button class="board" data-mode="slides">'
      + '<span class="bname bfull">Slides</span>'
      + '<span class="bmeta">'+n+' subject'+(n===1?'':'s')+' · '+ch+' chapter'+(ch===1?'':'s')+'</span>'
      + '<span class="bgo">Open →</span></button>'
      + '<button class="board" data-mode="latihan">'
      + '<span class="bname bfull">Latihan</span>'
      + '<span class="bmeta">'+(lt ? lt + ' question' + (lt===1?'':'s') : 'Not written yet')+'</span>'
      + '<span class="bgo">Open →</span></button>';
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1 class="fullname">'+esc(boardFull(b))+'</h1></div>'
      + '<div class="wrap"><div class="boards">'+cards+'</div>'
      + '<div class="foot"><button class="rev bk" type="button">← Slides</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-mode]'), function(el){
      el.onclick = function(){ modeId = el.getAttribute('data-mode'); subjectId = null; formId = curBoard().forms[0].id; location.hash = '#/' + boardId + '/' + modeId; window.scrollTo(0,0); };
    });
    var bk = app.querySelector('.bk'); if (bk) bk.onclick = function(){ location.hash = '#/' + boardId; };
  }

  function home(){
    document.body.classList.remove('clean');
    var f = form(formId);
    var cards = groups(f).map(function(g){
      var v = g.variants[0], many = g.variants.length > 1;
      return '<button class="card" data-group="'+g.key+'" style="--c:'+(v.colour||'#2b4a63')+'">'
        + '<span class="band"></span><span class="in">'
        + '<span class="nm">'+esc(g.name)+'</span>'
        + '<span class="row"><span class="chip'+(many?'':' '+(en(v)?'en':''))+'">'+(many?'BM + EN':esc(v.lang))+'</span>'
        + '<span class="count">'+v.chapters.length+' chapter'+(v.chapters.length===1?'':'s')+'</span></span>'
        + '</span></button>';
    }).join('');
    var tabs = forms().map(function(x){ return '<button data-form="'+x.id+'" aria-pressed="'+(x.id===formId)+'">'+esc(x.name)+'</button>'; }).join('');
    var empty = cards ? '' : (modeId === 'latihan'
      ? '<div class="empty"><b>No latihan for '+esc(f.name)+' yet.</b></div>'
      : '<div class="empty"><b>'+esc(f.name)+' decks are being written.</b></div>');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1 class="fullname">'+esc(boardFull(curBoard()))+'</h1></div>'
      + '<div class="wrap"><div class="forms" role="group" aria-label="Year">'+tabs+'</div><div class="grid">'+cards+'</div>'+empty
      + '<div class="foot"><button class="rev bk" type="button">← Slides</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-form]'), function(b){ b.onclick = function(){
      var nf = b.getAttribute('data-form');
      if (nf === formId) return;
      formId = nf; subjectId = null;
      location.hash = '#/' + boardId + '/' + modeId + '/' + formId;
      window.scrollTo(0,0);
    }; });
    var bk = app.querySelector('.bk'); if (bk) bk.onclick = function(){ location.hash = '#/' + boardId; };
    [].forEach.call(app.querySelectorAll('[data-group]'), function(b){ b.onclick = function(){
      var g = groupOf(f, b.getAttribute('data-group'));
      if (!g) return;
      if (g.variants.length > 1){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + g.key; }
      else { location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + g.variants[0].id; }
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
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1>'+esc(g.name)+'</h1></div>'
      + '<div class="wrap"><div class="grid">'+cards+'</div>'
      + '<div class="foot"><button class="rev" id="bk" type="button" style="background:#251f21;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px">← Subjects</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-lang]'), function(b){ b.onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + b.getAttribute('data-lang'); }; });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + modeId + '/' + formId; };
  }

  function chapters(){
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var rows = s.chapters.map(function(c,i){
      var n = modeId === 'latihan' ? latItems(s,i).length : deck(s,c).length;
      return '<li><button data-chap="'+i+'"><span class="n">'+(i+1)+'</span><span class="tt">'+esc(c.t)+'</span>'
        + '<span class="len">'+(n || '—')+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1>'+esc(s.name)+'</h1><p class="lede">'+esc(f.name)+' · '+s.chapters.length+' chapters</p></div>'
      + '<div class="wrap"><ol class="chaplist">'+rows+'</ol>'
      + '<div class="foot"><button class="rev" id="bk" type="button" style="background:#251f21;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px">← Subjects</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-chap]'), function(b){ b.onclick = function(){
      var ci = parseInt(b.getAttribute('data-chap'),10) + 1;
      location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + ci + '/1';
    }; });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + modeId + '/' + formId; };
  }

  function buildPdfDom(f, s, c, items){
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:-20000px;top:0;width:794px;padding:56px 56px 40px;background:#fff;color:#111;font-family:"Helvetica Neue",Arial,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.55';
    var qs = items.map(function(it, i){
      var body;
      if (it.type === 'mcq') {
        body = '<div style="margin:6px 0 0 20px">' + it.options.map(function(o, j){
          return '<div style="margin:3px 0">' + String.fromCharCode(65 + j) + '. ' + esc(o) + '</div>';
        }).join('') + '</div>';
      } else if (it.type === 'steps') {
        body = '<div style="height:96px;border-bottom:1px dotted #c9c4c0;margin:12px 0 0"></div>';
      } else {
        body = '<div style="height:56px;border-bottom:1px dotted #c9c4c0;margin:12px 0 0"></div>';
      }
      return '<div style="margin:0 0 24px">'
        + '<div style="font-weight:600">' + (i + 1) + '. ' + esc(it.q) + '</div>' + body + '</div>';
    }).join('');
    var ans = items.map(function(it, i){
      var t;
      if (it.type === 'mcq') t = String.fromCharCode(65 + it.answer) + '. ' + esc(it.options[it.answer]);
      else if (it.type === 'steps') t = (it.steps || []).map(esc).join(' &rarr; ') + ' = <b>' + esc(it.answer) + '</b>';
      else t = esc(it.answer);
      return '<div style="margin:0 0 9px"><b>' + (i + 1) + '.</b> ' + t + '</div>';
    }).join('');
    d.innerHTML = '<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#666">' + esc(f.name) + ' &middot; Latihan</div>'
      + '<h1 style="font-size:26px;margin:8px 0 4px">' + esc(s.name) + '</h1>'
      + '<div style="font-size:16px;color:#444;margin-bottom:28px">' + esc(c.t) + '</div>'
      + qs
      + '<div style="margin-top:26px;border-top:1px solid #ddd;padding-top:20px">'
      + '<h2 style="font-size:18px;margin:0 0 12px">Answers</h2>' + ans + '</div>';
    document.body.appendChild(d);
    return d;
  }

  function exportPdf(f, s, c, items){
    var name = (s.name + ' ' + c.t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';
    var node = buildPdfDom(f, s, c, items);
    return html2canvas(node, {scale: 2, backgroundColor: '#ffffff', windowWidth: 794}).then(function(canvas){
      var pdf = new jspdf.jsPDF('p', 'pt', 'a4');
      var pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
      var img = canvas.toDataURL('image/jpeg', 0.9);
      var ih = canvas.height * pw / canvas.width;
      for (var y = 0; y < ih - 1; y += ph) {
        if (y) pdf.addPage();
        pdf.addImage(img, 'JPEG', 0, -y, pw, ih);
      }
      document.body.removeChild(node);
      return {pdf: pdf, name: name};
    });
  }

  function latihanItem(){
    document.body.classList.add('clean');
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var c = s.chapters[chapIdx], items = latItems(s, chapIdx);
    var head = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Slides</b></div>'
      + '<h1>'+esc(c.t)+'</h1><p class="lede">'+esc(f.name)+' · '+esc(s.name)+'</p></div>';
    if (!items.length) {
      app.innerHTML = head + '<div class="wrap"><div class="empty"><b>Latihan for this chapter is not ready yet.</b></div>'
        + '<div class="foot"><button class="rev" id="bk" type="button">← Chapters</button> <button class="rev" id="pdf" type="button">PDF</button></div></div>';
      document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + modeId + '/' + formId; };
      return;
    }
    var body = items.map(function(it, i){
      var inner;
      if (it.type === 'mcq') {
        inner = (it.options||[]).map(function(o, oi){
          return '<button class="opt" data-q="'+i+'" data-o="'+oi+'" style="display:block;width:100%;text-align:left;padding:14px 16px;margin:8px 0;border-radius:12px;border:1px solid #ddd8d4;background:#fff;font-size:17px">'+esc(o)+'</button>';
        }).join('');
      } else {
        inner = '<button class="show" data-q="'+i+'" style="padding:12px 18px;border-radius:12px;background:#251f21;color:#fff;font-size:15px">Show answer</button>'
          + '<div class="ans" data-ans="'+i+'" hidden style="margin-top:12px;font-size:18px">'
          + (it.type === 'steps' ? (it.steps||[]).map(function(st){ return '<div>'+esc(st)+'</div>'; }).join('') + '<div style="font-weight:700;margin-top:6px">'+esc(it.answer)+'</div>' : esc(it.answer))
          + '</div>';
      }
      return '<div class="latq" style="background:#fff;border-radius:16px;padding:20px 18px;margin:0 0 14px">'
        + '<div style="font-size:13px;color:#8d888a;margin-bottom:6px">Question '+(i+1)+'</div>'
        + '<div style="font-size:19px;font-weight:600;line-height:1.35">'+esc(it.q)+'</div>'
        + (it.hint ? '<div style="font-size:14px;color:#6f686b;margin-top:8px">Hint: '+esc(it.hint)+'</div>' : '')
        + '<div style="margin-top:12px">'+inner+'</div></div>';
    }).join('');
    app.innerHTML = head + '<div class="wrap">' + body
      + '<div class="foot"><button class="rev" id="bk" type="button">← Chapters</button> <button class="rev" id="pdf" type="button">PDF</button></div></div>';
    [].forEach.call(app.querySelectorAll('.opt'), function(b){
      b.onclick = function(){
        var qi = +b.getAttribute('data-q'), oi = +b.getAttribute('data-o'), it = items[qi];
        [].forEach.call(app.querySelectorAll('.opt[data-q="'+qi+'"]'), function(x){ x.style.background = '#fff'; x.style.borderColor = '#ddd8d4'; });
        var ok = (it.answer === oi);
        b.style.background = ok ? '#e7f3ea' : '#fbeaea';
        b.style.borderColor = ok ? '#4c8a5b' : '#b45151';
      };
    });
    [].forEach.call(app.querySelectorAll('.show'), function(b){
      b.onclick = function(){ var qi = b.getAttribute('data-q'); var el = app.querySelector('.ans[data-ans="'+qi+'"]'); if (el) el.hidden = !el.hidden; };
    });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + modeId + '/' + formId; };
    var pb = document.getElementById('pdf');
    if (pb) pb.onclick = function(){
      pb.disabled = true; pb.textContent = 'PDF…';
      exportPdf(f, s, c, items).then(function(r){ r.pdf.save(r.name); pb.disabled = false; pb.textContent = 'PDF'; })
        .catch(function(){ pb.disabled = false; pb.textContent = 'PDF'; });
    };
    window.__latihanPdf = function(){ return exportPdf(f, s, c, items).then(function(r){ return r.pdf.output('datauristring'); }); };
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
    document.getElementById('back').onclick = function(e2){ e2.stopPropagation(); location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; };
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
    else if (e.key === 'Escape') { var sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; else { location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; } }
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
  window.addEventListener('slidesready', function(){
    if (!location.hash || location.hash === '#/' || location.hash === '#') { boards(); return; }
    if (document.querySelector('.empty')) route();
  });
  function boot(){ route(); }
  if (window.__dataReady) window.__dataReady.then(boot).catch(boot); else boot();
})();
