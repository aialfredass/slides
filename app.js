(function(){
  var D = window.SLIDES, app = document.getElementById('app');
  if (!D.boards) D.boards = [{id:'kssm', name:'KSSM', forms:D.forms||[]}];
  var boardId = D.boards[0].id;
  var formId = D.boards[0].forms[0].id, subjectId = null, chapIdx = 0, sIdx = 0, modeId = 'slides';
  function board(id){ for (var i=0;i<D.boards.length;i++) if (D.boards[i].id===id) return D.boards[i]; return D.boards[0]; }
  function curBoard(){ return board(boardId); }
  function buildTag(){ return 'b' + (window.SLIDES_BUILD || '41'); }
  var FS_KEY = 'kssm-fs';
  function textScale(){ var v = 1; try { v = parseFloat(localStorage.getItem(FS_KEY)); } catch(e){} return (v >= 0.8 && v <= 1.6) ? v : 1; }
  function applyTextScale(){ try { document.documentElement.style.setProperty('--fsz', String(textScale())); } catch(e){} }
  function setTextScale(v){ v = Math.min(1.6, Math.max(0.8, Math.round(v * 10) / 10)); try { localStorage.setItem(FS_KEY, String(v)); } catch(e){} applyTextScale(); }
  applyTextScale();
  var LAST_KEY = 'kssm-last';
  function lastSave(o){ try { o.ts = Date.now(); localStorage.setItem(LAST_KEY, JSON.stringify(o)); } catch(e){} }
  function lastGet(){ try { var v = JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); return (v && v.s && v.ct) ? v : null; } catch(e){ return null; } }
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
  function rowsHtml(v){
    if (v == null) return "";
    if (Object.prototype.toString.call(v) === "[object Array]") {
      return "<span class=\"arows\">" + v.map(function(r){ return "<span class=\"arow\">" + esc(r) + "</span>"; }).join("") + "</span>";
    }
    return esc(v);
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function en(s){ return s.lang === 'EN'; }
  function zh(s){ return s.lang === 'ZH'; }
  // iPhone/iPad Safari (incl. iPadOS, which reports Macintosh): the print sheet is a dead end there,
  // so the PDF button hands a real PDF file to the share sheet instead.
  var IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '')
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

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

  document.addEventListener('click', function(e){
    var t = e.target;
    while (t && t !== document.body){ if (t.classList && t.classList.contains('brand')) { location.hash = '#/'; return; } t = t.parentNode; }
  }, true);
  function printRoute(){
    var qs = {}; (location.search || '').replace(/^\?/, '').split('&').forEach(function(kv){ var p = kv.split('='); if (p[0]) qs[p[0]] = decodeURIComponent(p[1] || ''); });
    var f = form(qs.form || formId), s = subj(f, qs.subject || '');
    if (!f || !s) { document.body.innerHTML = '<p style="font:16px sans-serif;padding:24px">Unknown subject for print.</p>'; return true; }
    var ci = Math.max(0, parseInt(qs.chap || '1', 10) - 1);
    formId = f.id; subjectId = s.id; chapIdx = ci;
    var c = s.chapters[ci], p = paperOf(s, ci);
    if (!c || !p) { document.body.innerHTML = '<p style="font:16px sans-serif;padding:24px">No paper for that chapter.</p>'; return true; }
    var st = document.createElement('style');
    st.textContent = '@page{size:A4;margin:14mm} body{background:#fff}'
      + ' .pp.print .q{break-inside:avoid;page-break-inside:avoid;margin:0 0 18px}'
      + ' .pp.print .qh{break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}'
      + ' .pp.print .opts{break-inside:avoid;page-break-inside:avoid}'
      + ' .pp.print .opt{break-inside:avoid;page-break-inside:avoid}'
      + ' .pp.print .space{break-inside:avoid;page-break-inside:avoid}'
      + ' .pp.print .stim,.pp.print table,.pp.print svg{break-inside:avoid;page-break-inside:avoid}'
      + ' .sech{break-after:avoid;page-break-after:avoid} .pphead{break-after:avoid;page-break-after:avoid}'
      + ' .dhead,.dfoot,#buildtag{display:none !important}';
    document.head.appendChild(st);
    document.body.className = '';
    document.body.innerHTML = paperHtml(p, f, s, c, true);
    document.body.style.padding = '0';
    document.title = (s.name + ' ' + c.t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
    var bar = document.createElement('div');
    bar.className = 'pbar';
    bar.innerHTML = '<button id="pp" type="button">Save as PDF</button>';
    document.body.appendChild(bar);
    var pb2 = document.getElementById('pp');
    if (pb2){
      if (IS_IOS){
        // Reached from an old tab or a bookmark: never send an iPhone to the print sheet.
        var k = pdfKey(f, s);
        if (pdfState.key === k && pdfState.file) { pdfLabel(pb2, 'Save PDF', true); setPdfHint(pb2, 'Tap Save PDF, then choose Save to Files.'); }
        pb2.onclick = function(){ iosPdf(pb2, f, s, c, p); };
      } else {
        pb2.onclick = function(){ try { window.print(); } catch (e) {} };
      }
    }
    var st2 = document.createElement('style');
    st2.textContent = '.pbar{position:fixed;right:14px;bottom:14px;z-index:99}'
      + '.pbar button{font:600 15px/1 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;'
      + 'background:#3f6f63;color:#fff;border:0;border-radius:999px;padding:14px 22px;box-shadow:0 6px 18px rgba(0,0,0,.18)}'
      + '@media print{.pbar{display:none !important}}';
    document.head.appendChild(st2);
    if (/[?&]auto=1/.test(location.search)) setTimeout(function(){ try { window.print(); } catch (e) {} }, 700);
    return true;
  }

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
      formId = f ? f.id : (savedForm(b.id) || b.forms[0].id);
      if (f) saveForm(b.id, f.id);
      subjectId = null;
      if (!f) { home(); return; }
      if (!q[1]) { home(); return; }
      var s = subj(f, q[1]), g = groupOf(f, q[1]);
      if (s && q[2]) {
        subjectId = s.id;
        chapIdx = Math.min(Math.max(parseInt(q[2]||'1',10)-1,0), s.chapters.length-1);
        if (modeId === 'latihan') {
          if (q[3]) sIdx = Math.max(parseInt(q[3], 10) - 1, 0);
          else sIdx = firstUnanswered(s, chapIdx) * 2;
          latihanItem(); return;
        }
        var dv = deck(s, s.chapters[chapIdx]);
        sIdx = q[3] ? Math.min(Math.max(parseInt(q[3],10)-1,0), dv.length-1) : Math.min(savedPos(formId, s.id, chapIdx), dv.length-1);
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
  function backTarget(){
    var p = (location.hash||'').replace(/^#\/?/,'').split('/').filter(Boolean);
    if (p.length >= 4) return '#/' + p[0] + '/' + p[1] + '/' + p[2] + '/' + p[3];
    if (p.length === 3) return '#/' + p[0] + '/' + p[1] + '/' + p[2];
    if (p.length === 2) return '#/' + p[0] + '/' + p[1];
    return '#/';
  }

  function placeBack(){
    var bk = document.getElementById('bk');
    if (!bk || !bk.parentNode) return;
    var foot = bk.parentNode;
    if (!foot.classList || (!foot.classList.contains('foot') && !foot.classList.contains('lnav'))) return;
    var top = app.querySelector('.top');
    if (!top) return;
    var row = document.createElement('div');
    row.className = 'backrow';
    bk.className = 'rev back';
    bk.textContent = 'Back';
    if (!bk.onclick) bk.onclick = function(){ location.hash = backTarget(); };
    row.appendChild(bk);
    var h1 = top.querySelector('h1');
    if (h1) { top.insertBefore(row, h1); } else { top.appendChild(row); }
    if (!foot.children.length) foot.parentNode.removeChild(foot);
  }
  try { new MutationObserver(function(){ placeBack(); }).observe(app, {childList: true}); } catch(e){}
  function setHash(push){
    var h = '#/' + boardId + '/' + modeId + '/' + formId + (subjectId ? '/' + subjectId + '/' + (chapIdx+1) + '/' + (sIdx+1) : '');
    if (location.hash === h) return;
    if (push) history.pushState(null,'',h); else history.replaceState(null,'',h);
  }

  var FORM_KEY = 'kssm-form';
  function formMap(){ try { return JSON.parse(localStorage.getItem(FORM_KEY) || '{}') || {}; } catch(e){ return {}; } }
  function savedForm(bid){ var m = formMap(); return m[bid] || ''; }
  function saveForm(bid, fid){ var m = formMap(); if (m[bid] === fid) return; m[bid] = fid; try { localStorage.setItem(FORM_KEY, JSON.stringify(m)); } catch(e){} }
  function boards(){
    document.body.classList.remove('penmode');
    var cards = D.boards.map(function(b){
      var seen = {}, n = 0, ch = 0;
      b.forms.forEach(function(f){
        groups(f).forEach(function(g){
          if (!seen[g.key]) { seen[g.key] = 1; n += 1; }
          if (g.variants[0] && g.variants[0].chapters) ch += g.variants[0].chapters.length;
        });
      });
      var st0 = (window.__STATS && window.__STATS.boards) ? window.__STATS.boards[b.id] : null;
      if (st0) { n = st0.n; ch = st0.ch; }
      var full = b.id === 'kssr' ? 'Kurikulum Standard Sekolah Rendah' : 'Kurikulum Standard Sekolah Menengah';
      var range = b.forms.length ? (b.forms[0].name + ' to ' + b.forms[b.forms.length-1].name) : '';
      return '<button class="board" data-board="'+b.id+'">'
        + '<span class="bname bfull">'+esc(full)+'</span>'
        + '<span class="bmeta">'+esc(range)+' · '+n+' subject'+(n===1?'':'s')+' · '+ch+' chapter'+(ch===1?'':'s')+'</span>'
        + '<span class="bgo">Open →</span></button>';
    }).join('');
    var rec = lastGet(), cont = '';
    if (rec){
      cont = '<button class="card cont" data-cont="1" style="--c:' + esc(rec.col || '#1c7ed6') + '">'
        + '<span class="band"></span><span class="in">'
        + '<span class="k">Teruskan</span>'
        + '<span class="nm">' + esc(rec.sn || '') + '</span>'
        + '<span class="sub">' + esc((rec.fn ? rec.fn + ' · ' : '') + (rec.ct || '')) + '</span>'
        + '<span class="row"><span class="count">' + (rec.m === 'latihan' ? 'Latihan' : 'Slides') + ' · ' + ((rec.n || 0) + 1) + (rec.tot ? ' / ' + rec.tot : '') + '</span><span class="bgo">Buka →</span></span>'
        + '</span></button>';
    }
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1>Curriculum</h1></div>'
      + '<div class="wrap">'+(cont ? '<div class="grid" style="margin-bottom:10px">'+cont+'</div>' : '')+'<div class="boards">'+cards+'</div></div>';
    var cb = app.querySelector('[data-cont]');
    if (cb && rec) cb.onclick = function(){ location.hash = '#/' + rec.b + '/' + rec.m + '/' + rec.f + '/' + rec.s + '/' + ((rec.c || 0) + 1) + '/' + ((rec.n || 0) + 1); };
    [].forEach.call(app.querySelectorAll('[data-board]'), function(el){
      el.onclick = function(){ boardId = el.getAttribute('data-board'); location.hash = '#/' + boardId; window.scrollTo(0,0); };
    });
  }

  function formProgress(f){
    var opened = 0, chaps = 0, done = 0, total = 0;
    groups(f).forEach(function(g){
      g.variants.forEach(function(v){
        chaps += v.chapters.length;
        opened += seenChapters(f.id, v.id).length;
        var ls = latihanSubject(f, v.id);
        if (ls) (ls.chapters || []).forEach(function(c, ci){
          var items = c.items || []; total += items.length;
          for (var i = 0; i < items.length; i++){
            var a = latAns['latihan:' + f.id + ':' + v.id + ':' + ci + ':' + i];
            if (a && (a.j != null || a.text || a.ok != null)) done++;
          }
        });
      });
    });
    var bits = [];
    if (chaps) bits.push(opened + '/' + chaps + ' bab dibuka');
    if (total) bits.push(done + '/' + total + ' soalan dijawab');
    return bits.length ? bits.join(' · ') : '';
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
  var POS_KEY = 'kssm-pos';
  function posMap(){ try { return JSON.parse(localStorage.getItem(POS_KEY) || '{}') || {}; } catch(e){ return {}; } }
  function savedPos(form, sid, idx){ var m = posMap(); return m[form + ':' + sid + ':' + idx] || 0; }
  function savePos(form, sid, idx, n){ var m = posMap(), k = form + ':' + sid + ':' + idx; if (m[k] === n) return; m[k] = n; try { localStorage.setItem(POS_KEY, JSON.stringify(m)); } catch(e){} }
  function firstUnanswered(s, idx){
    var items = latItems(s, idx);
    for (var i = 0; i < items.length; i++){
      var a = latAns[modeId + ':' + formId + ':' + (s.id || '') + ':' + idx + ':' + i];
      if (!(a && (a.j != null || a.text || a.ok != null))) return i;
    }
    return 0;
  }
  var SEEN_KEY = 'kssm-seen';
  function seenMap(){ try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch(e){ return {}; } }
  function seenChapters(form, sid){ var m = seenMap(); return m[form + ':' + sid] || []; }
  function markSeen(form, sid, idx){
    var m = seenMap(), k = form + ':' + sid, a = m[k] || [];
    if (a.indexOf(idx) < 0){ a.push(idx); m[k] = a; try { localStorage.setItem(SEEN_KEY, JSON.stringify(m)); } catch(e){} }
  }
  function latihanSubject(f, id){ if (!f.latihan) return null; for (var i=0;i<f.latihan.length;i++) if (f.latihan[i].id===id) return f.latihan[i]; return null; }
  function latDone(s, idx){
    var pre = 'latihan:' + formId + ':' + s.id + ':' + idx + ':', n = 0;
    for (var k in latAns){
      if (!latAns.hasOwnProperty(k) || k.indexOf(pre) !== 0) continue;
      var a = latAns[k];
      if (a && (a.j != null || a.text || a.ok != null)) n++;
    }
    return n;
  }
  function chapMarks(s, idx){
    var items = latItems(s, idx), got = 0, total = 0;
    for (var i = 0; i < items.length; i++){
      var it = items[i], mk = it.marks || 1; total += mk;
      var a = latAns[modeId + ':' + formId + ':' + (s.id || '') + ':' + idx + ':' + i];
      if (!a) continue;
      if (it.options && it.options.length){ if (a.j === it.answer) got += mk; }
      else if (a.ok === true) got += mk;
    }
    return {got: got, total: total};
  }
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
    var st1 = (window.__STATS && window.__STATS.boards) ? window.__STATS.boards[b.id] : null;
    if (st1) { n = st1.n; ch = st1.chModes; lt = st1.lt; }
    var cards = '<button class="board" data-mode="slides">'
      + '<span class="bname bfull">Slides</span>'
      + '<span class="bmeta">'+n+' subject'+(n===1?'':'s')+' · '+ch+' chapter'+(ch===1?'':'s')+'</span>'
      + '<span class="bgo">Open →</span></button>'
      + '<button class="board" data-mode="latihan">'
      + '<span class="bname bfull">Latihan</span>'
      + '<span class="bmeta">'+(lt ? lt + ' question' + (lt===1?'':'s') : 'Not written yet')+'</span>'
      + '<span class="bgo">Open →</span></button>';
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1 class="fullname">'+esc(boardFull(b))+'</h1></div>'
      + '<div class="wrap"><div class="boards">'+cards+'</div>'
      + '<div class="foot"><button class="rev" id="bk" type="button">Back</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-mode]'), function(el){
      el.onclick = function(){ modeId = el.getAttribute('data-mode'); subjectId = null; formId = curBoard().forms[0].id; location.hash = '#/' + boardId + '/' + modeId; window.scrollTo(0,0); };
    });
    var bk = document.getElementById('bk'); if (bk) bk.onclick = function(){ location.hash = '#/'; };
  }

  function home(){
    document.body.classList.remove('clean');
    var f = form(formId);
    var cards = groups(f).map(function(g){
      var v = g.variants[0], many = g.variants.length > 1;
      var prog = '';
      if (modeId !== 'latihan'){
        var seenList = seenChapters(formId, v.id), seen = seenList.length;
        if (seen) prog = ' · ' + seen + '/' + v.chapters.length + ' bab dibuka';
        if (seen && seen < v.chapters.length){
          var nxt = 0;
          for (var ci2 = 0; ci2 < v.chapters.length; ci2++){ if (seenList.indexOf(ci2) < 0){ nxt = ci2; break; } }
          var nt = v.chapters[nxt] ? v.chapters[nxt].t : '';
          if (nt) prog += '\u0001' + 'Seterusnya: Bab ' + (nxt + 1) + ' · ' + nt;
        }
      }
      if (modeId === 'latihan'){
        var lt = 0, ld = 0;
        g.variants.forEach(function(x){
          var ls = latihanSubject(f, x.id);
          if (ls) (ls.chapters || []).forEach(function(c){ lt += (c.items || []).length; });
          var pre = 'latihan:' + formId + ':' + x.id + ':';
          for (var k in latAns) if (latAns.hasOwnProperty(k) && k.indexOf(pre) === 0) ld++;
        });
        if (lt) prog = ' · ' + ld + '/' + lt + ' soalan';
      }
      return '<button class="card" data-group="'+g.key+'" style="--c:'+(v.colour||'#2b4a63')+'">'
        + '<span class="band"></span><span class="in">'
        + '<span class="nm">'+esc(g.name)+'</span>'
        + '<span class="row"><span class="count">'+v.chapters.length+' chapter'+(v.chapters.length===1?'':'s')+prog.split('\u0001')[0]+'</span></span>'
        + (prog.indexOf('\u0001') > -1 ? '<span class="nxt">'+esc(prog.split('\u0001')[1])+'</span>' : '')
        + '</span></button>';
    }).join('');
    var rec = lastGet(), cont = '';
    if (rec){
      var rf = findForm(curBoard(), rec.f);
      cont = '<button class="card cont" data-cont="1" style="--c:' + esc(rec.col || '#1c7ed6') + '">'
        + '<span class="band"></span><span class="in">'
        + '<span class="k">Teruskan</span>'
        + '<span class="nm">' + esc(rec.sn || '') + '</span>'
        + '<span class="sub">' + esc((rf ? rf.name + ' · ' : '') + (rec.ct || '')) + '</span>'
        + '<span class="row"><span class="count">' + (rec.m === 'latihan' ? 'Latihan' : 'Slides') + ' · ' + ((rec.n || 0) + 1) + (rec.tot ? ' / ' + rec.tot : '') + '</span><span class="bgo">Buka →</span></span>'
        + '</span></button>';
    }
    var tabs = forms().map(function(x){ return '<button data-form="'+x.id+'" aria-pressed="'+(x.id===formId)+'">'+esc(x.name)+'</button>'; }).join('');
    var empty = cards ? '' : (modeId === 'latihan'
      ? '<div class="empty"><b>No latihan for '+esc(f.name)+' yet.</b></div>'
      : '<div class="empty"><b>'+esc(f.name)+' decks are being written.</b></div>');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1 class="fullname">'+esc(boardFull(curBoard()))+'</h1></div>'
      + '<div class="wrap"><div class="forms" role="group" aria-label="Year">'+tabs+'</div>'
      + '<p class="formprog">' + esc(formProgress(f)) + '</p>'
      + '<div class="qwrap"><input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Cari bab atau subjek"></div>'
      + '<div class="qres" id="qres" hidden></div><div class="grid">'+cont+cards+'</div>'+empty
      + '<div class="foot"><button class="rev" id="bk" type="button">Back</button></div></div>';
    var tabRow = app.querySelector('.forms'), actTab = app.querySelector('.forms button[aria-pressed="true"]');
    if (tabRow && actTab) { tabRow.scrollLeft = Math.max(0, actTab.offsetLeft - 10); }
    [].forEach.call(app.querySelectorAll('[data-form]'), function(b){ b.onclick = function(){
      var nf = b.getAttribute('data-form');
      if (nf === formId) return;
      formId = nf; subjectId = null;
      location.hash = '#/' + boardId + '/' + modeId + '/' + formId;
      window.scrollTo(0,0);
    }; });
    var bk = document.getElementById('bk'); if (bk) bk.onclick = function(){ location.hash = '#/' + boardId; };
    var qEl = document.getElementById('q'), qRes = document.getElementById('qres');
    if (qEl && qRes){
      var qItems = [];
      groups(f).forEach(function(g){
        g.variants.forEach(function(v){
          (v.chapters || []).forEach(function(ch, ci){ qItems.push({sid:v.id, name:g.name, t:ch.t, ci:ci}); });
        });
      });
      qEl.oninput = function(){
        var q = qEl.value.trim().toLowerCase();
        var cards = app.querySelectorAll('[data-group]');
        if (!q){
          qRes.hidden = true; qRes.innerHTML = '';
          [].forEach.call(cards, function(c){ c.style.display = ''; });
          return;
        }
        var hits = qItems.filter(function(x){ return (x.t + ' ' + x.name).toLowerCase().indexOf(q) >= 0; }).slice(0, 40);
        [].forEach.call(cards, function(c){ c.style.display = 'none'; });
        qRes.hidden = false;
        qRes.innerHTML = hits.length ? hits.map(function(x){
          return '<button type="button" class="qhit" data-go="' + x.sid + '|' + x.ci + '"><span class="qn">' + esc(x.name) + '</span><span class="qt">' + esc(x.t) + '</span></button>';
        }).join('') : '<div class="empty"><b>Tiada bab sepadan dalam ' + esc(f.name) + '.</b></div>';
        [].forEach.call(qRes.querySelectorAll('[data-go]'), function(b){
          b.onclick = function(){
            var p = b.getAttribute('data-go').split('|');
            location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + p[0] + '/' + (parseInt(p[1], 10) + 1) + '/1';
          };
        });
      };
    }
    var cb = app.querySelector('[data-cont]');
    if (cb && rec) cb.onclick = function(){ location.hash = '#/' + rec.b + '/' + rec.m + '/' + rec.f + '/' + rec.s + '/' + ((rec.c || 0) + 1) + '/' + ((rec.n || 0) + 1); };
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
        + '<span class="band"></span><span class="in"><span class="nm">'+esc(s.name)+'</span>'
        + '<span class="sub">'+esc(s.note||'')+'</span>'
        + '<span class="row"><span class="count">'+s.chapters.length+' chapters</span></span></span></button>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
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
      var done = modeId === 'latihan' ? latDone(s, i) : 0;
      var mk = modeId === 'latihan' ? chapMarks(s, i) : null;
      return '<li><button data-chap="'+i+'"><span class="n">'+(i+1)+'</span><span class="tt">'+esc(c.t)+'</span>'
        + (done ? '<span class="done'+(n && done >= n ? ' full' : '')+'">'+done+'/'+n+(n && done >= n ? ' ✓' : '')+(mk && mk.total ? ' · '+mk.got+'/'+mk.total+' markah' : '')+'</span>' : '')
        + '<span class="len">'+(n || '—')+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1>'+esc(s.name)+'</h1><p class="lede">'+esc(f.name)+' · '+s.chapters.length+' chapters'
      + (modeId === 'latihan' ? ' · ' + latihanTotals(f) + ' soalan' : '') + '</p></div>'
      + '<div class="wrap"><ol class="chaplist">'+rows+'</ol>'
      + '<div class="foot"><button class="rev" id="bk" type="button" style="background:#251f21;color:#fff;padding:10px 16px;border-radius:10px;font-size:14px">← Subjects</button></div></div>';
    [].forEach.call(app.querySelectorAll('[data-chap]'), function(b){ b.onclick = function(){
      var ci = parseInt(b.getAttribute('data-chap'),10) + 1;
      location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + ci + '/1';
    }; });
    document.getElementById('bk').onclick = function(){ subjectId = null; location.hash = '#/' + boardId + '/' + modeId + '/' + formId; };
  }

  function paperOf(s, idx){
    var ls = latihanSubject(form(formId), s.id);
    var ch = ls && ls.chapters && ls.chapters[idx];
    if (ch && ch.paper) return ch.paper;
    var items = (ch && ch.items) || [];
    var A = [], B = [], C = [];
    items.forEach(function(it, i){
      if (it.type === 'mcq') A.push({n: A.length + 1, marks: 1, q: it.q, options: it.options, answer: it.answer, hint: it.hint});
      else if (it.type === 'steps') C.push({n: C.length + 1, marks: 10, q: it.q, answer: it.answer, working: it.steps || [], space: 'blank'});
      else B.push({n: B.length + 1, marks: 4, q: it.q, answer: it.answer, working: [], space: 'lines'});
    });
    return {marks: {A: 20, B: 40, C: 40}, sections: [
      {id: 'A', items: A}, {id: 'B', items: B}, {id: 'C', items: C}
    ]};
  }
  function paperTotals(p){
    var t = {A: 0, B: 0, C: 0};
    (p.sections || []).forEach(function(sec){ (sec.items || []).forEach(function(it){ t[sec.id] = (t[sec.id] || 0) + (it.marks || 1); }); });
    return t;
  }
  function omrHtml(n, print){
    var cells = '';
    for (var i = 1; i <= n; i++) {
      cells += '<div class="omrc"><span class="omrn">' + i + '</span>'
        + ['A','B','C','D'].map(function(L){ return '<span class="bub" data-b="' + i + '" data-l="' + L + '">' + L + '</span>'; }).join('')
        + '</div>';
    }
    return '<div class="omr' + (print ? ' print' : '') + '"><div class="omrh">' + (print ? 'KERTAS JAWAPAN' : 'Kertas jawapan') + '</div><div class="omrg">' + cells + '</div></div>';
  }
  function answerScheme(p, print){
    var h = '<div class="scheme"><h2>Skema jawapan</h2>';
    (p.sections || []).forEach(function(sec){
      if (!sec.items.length) return;
      h += '<h3>Bahagian ' + sec.id + '</h3>';
      sec.items.forEach(function(it){
        var ans = (it.answer != null && it.options) ? (String.fromCharCode(65 + it.answer) + '. ' + esc(it.options[it.answer])) : esc(it.answer || '');
        h += '<div class="sans"><b>' + it.n + '.</b> ' + ans
          + (it.working && it.working.length ? '<div class="swork">' + it.working.map(function(w){ return '<div>' + esc(w) + '</div>'; }).join('') + '</div>' : '')
          + (it.marks ? '<span class="smk">[' + it.marks + ']</span>' : '')
          + '</div>';
      });
    });
    return h + '</div>';
  }
  function paperHtml(p, f, s, c, print){
    var T = paperTotals(p), total = T.A + T.B + T.C;
    var h = '<div class="pp' + (print ? ' print' : '') + '">'
      + '<div class="pphead"><div class="ppk">' + esc(f.name) + ' · ' + esc(s.name) + '</div>'
      + '<h1>' + esc(c.t) + '</h1>'
      + '<div class="ppmarks">Bahagian A ' + T.A + ' · Bahagian B ' + T.B + ' · Bahagian C ' + T.C + ' · Jumlah ' + total + ' markah</div></div>';
    (p.sections || []).forEach(function(sec){
      if (!sec.items.length) return;
      h += '<div class="sec"><div class="sech"><b>Bahagian ' + sec.id + '</b><span>' + sec.items.length + ' soalan · ' + (T[sec.id] || 0) + ' markah</span></div>';
      sec.items.forEach(function(it){
        var key = sec.id + it.n;
        h += '<div class="q" data-key="' + key + '">'
          + '<div class="qh"><span class="qn">' + it.n + '.</span><span class="qt">' + esc(it.q) + '</span>'
          + (it.qEn ? '<span class="qen">' + esc(it.qEn) + '</span>' : '')
          + '<span class="mk">[' + (it.marks || 1) + ']</span></div>' + stimHtml(it);
        if (it.options && it.options.length) {
          h += '<div class="opts">' + it.options.map(function(o, j){
            return '<button type="button" class="opt" data-j="' + j + '">' + String.fromCharCode(65 + j) + '. ' + esc(o) + '</button>';
          }).join('') + '</div>';
        } else if (print) {
          var ruled = (it.space === 'lines') || (!/maths|sains/.test(s.id || '') && sec.id !== 'A');
          var spH = ruled ? Math.max(114, Math.ceil((it.marks || 4) * 1.25) * 38) : Math.max(100, Math.ceil((it.marks || 4) * 1.1) * 30);
          var rl = '';
          if (ruled) { var rn = Math.max(1, Math.floor(spH / 31)); for (var ri = 0; ri < rn; ri++) rl += '<span class="rl" style="height:31px;border-bottom:1px solid #dcdcdc"></span>'; }
          h += '<div class="space ' + (ruled ? 'lines' : 'blank') + '" style="height:' + spH + 'px">' + rl + '</div>';
        } else {
          h += '<div class="waWrap"><textarea class="wa" rows="' + ((it.marks || 4) > 6 ? 5 : 3) + '" placeholder="Tulis jawapan anda di sini"></textarea>'
            + '<button type="button" class="semak">Semak</button></div>';
        }
        if (!print) h += '<div class="reveal" hidden></div>';
        h += '</div>';
      });
      if (sec.id === 'A') h += omrHtml(sec.items.length, print);
      h += '</div>';
    });
    return h + '</div>';
  }
  function wirePaper(root, p, print){
    if (print) return;
    [].forEach.call(root.querySelectorAll('.q'), function(qEl){
      var key = qEl.getAttribute('data-key'), sec = key.charAt(0), n = parseInt(key.slice(1), 10);
      var it = null;
      (p.sections || []).forEach(function(s2){ if (s2.id === sec) s2.items.forEach(function(x){ if (x.n === n) it = x; }); });
      if (!it) return;
      var rev = qEl.querySelector('.reveal');
      function reveal(picked){
        var ansTxt = (it.options && it.answer != null) ? (String.fromCharCode(65 + it.answer) + '. ' + it.options[it.answer]) : (it.answer || '');
        var work = (it.working && it.working.length) ? '<div class="wk hand">' + it.working.map(function(w){ return '<div>' + esc(w) + '</div>'; }).join('') + '</div>' : '';
        rev.innerHTML = '<div class="rh">Jawapan [' + (it.marks || 1) + ' markah]</div><div class="ra hand">' + esc(ansTxt) + '</div>' + work;
        rev.hidden = false;
      }
      var opts = qEl.querySelectorAll('.opt');
      if (opts.length) {
        [].forEach.call(opts, function(b){
          b.onclick = function(){
            var j = parseInt(b.getAttribute('data-j'), 10);
            [].forEach.call(opts, function(x){ x.classList.remove('ok', 'bad'); });
            b.classList.add(j === it.answer ? 'ok' : 'bad');
            if (j !== it.answer) opts[it.answer].classList.add('ok');
            [].forEach.call(root.querySelectorAll('.bub[data-b="' + n + '"]'), function(bub){
              bub.classList.toggle('on', bub.getAttribute('data-l') === String.fromCharCode(65 + j));
            });
            reveal(j);
          };
        });
      }
      var ta = qEl.querySelector('.wa'), sm = qEl.querySelector('.semak');
      if (ta && sm) {
        var done = function(){ if (rev.hidden && ta.value.trim()) reveal(); };
        sm.onclick = done;
        ta.onkeydown = function(e){ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done(); } };
        ta.onblur = done;
      }
    });
  }
  function buildPdfDom(f, s, c, p){
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:-20000px;top:0;width:794px;box-sizing:border-box;padding:36px 34px;background:#fff;color:#111;font-family:"Helvetica Neue",Arial,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.55';
    d.innerHTML = paperHtml(p, f, s, c, true);
    document.body.appendChild(d);
    return d;
  }
  function exportPdf(f, s, c, p, onProgress){
    var name = (s.name + ' ' + c.t).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf';
    var node = buildPdfDom(f, s, c, p);
    var pp = node.querySelector('.pp');
    var W = 794, PAGE = Math.round(W * 297 / 210), PADT = 36, PADB = 30;
    var limit = PAGE - PADB;

    // One unit = something that must never be cut: a question with its answer space,
    // a section heading together with its first question, the paper head, the answer sheet.
    var units = [];
    function push(el){ if (el) units.push({ el: el, h: Math.ceil(el.getBoundingClientRect().height) }); }
    var head = pp.querySelector('.pphead');
    if (head) push(head);
    [].forEach.call(pp.children, function(child){
      if (child === head) return;
      if (!child.classList || !child.classList.contains('sec')) { push(child); return; }
      var sech = child.querySelector('.sech');
      var qs = [].slice.call(child.querySelectorAll('.q'));
      var others = [].slice.call(child.children).filter(function(x){ return x !== sech && qs.indexOf(x) < 0; });
      if (sech && qs.length){
        var wrap = document.createElement('div');
        wrap.className = 'pdfunit';
        wrap.appendChild(sech.cloneNode(true));
        wrap.appendChild(qs[0].cloneNode(true));
        node.appendChild(wrap);
        push(wrap);
        qs.slice(1).forEach(function(q){ push(q); });
      } else {
        qs.forEach(function(q){ push(q); });
      }
      others.forEach(function(o){ push(o); });
    });

    // Greedy fill: a new page starts only between units.
    var pages = [], cur = [], used = 0;
    units.forEach(function(u){
      if (cur.length && used + u.h > limit) { pages.push(cur); cur = []; used = 0; }
      cur.push(u); used += u.h;
    });
    if (cur.length) pages.push(cur);

    window.__lastPlan = { units: units.map(function(u){ return { h: u.h, t: (u.el.textContent || '').trim().slice(0, 26) }; }),
      pages: pages.map(function(pp2){ return pp2.length; }), pageHeight: PAGE, limit: limit };
    var pdf = new jspdf.jsPDF('p', 'pt', 'a4');
    var pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
    var appEl = document.getElementById('app');
    var prevVis = appEl ? appEl.style.visibility : null;
    if (appEl) appEl.style.visibility = 'hidden';
    // One page at a time: a phone cannot hold a dozen full-page canvases at once.
    // Pages are filled by measuring the real rendered height, so a question can never be
    // split across a page break even when a measured height drifts by a pixel or two.
    var nextUnit = 0, rendered = 0;
    var avail = PAGE - PADT - PADB;
    function renderPage(){
      if (nextUnit >= units.length) return Promise.resolve();
      var page = document.createElement('div');
      page.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + W + 'px;height:' + PAGE + 'px;box-sizing:border-box;'
        + 'padding:' + PADT + 'px 34px ' + PADB + 'px;background:#fff;color:#111;overflow:hidden;'
        + 'font-family:"Helvetica Neue",Arial,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif;'
        + 'font-size:15px;line-height:1.55';
      var inner = document.createElement('div');
      inner.className = 'pp print';
      page.appendChild(inner);
      document.body.appendChild(page);
      var placed = 0, top = 0;
      while (nextUnit < units.length){
        var u = units[nextUnit];
        var cl = u.el.cloneNode(true);
        if (u.h > avail){
          var sp = cl.querySelector ? cl.querySelector('.space') : null;
          if (sp){ var cut = u.h - avail + 24; var hh = Math.max(80, (parseFloat(sp.style.height) || 100) - cut); sp.style.height = hh + 'px'; }
        }
        inner.appendChild(cl);
        if (!top) top = inner.getBoundingClientRect().top;
        var bottom = cl.getBoundingClientRect().bottom - top;
        if (bottom > avail + 1 && placed > 0){ inner.removeChild(cl); break; }
        nextUnit++; placed++;
      }
      var idx = rendered++;
      return html2canvas(page, {scale: 2, backgroundColor: '#ffffff', width: W, height: PAGE, logging: false}).then(function(canvas){
        if (idx) pdf.addPage();
        var img = canvas.toDataURL('image/jpeg', 0.92);
        pdf.addImage(img, 'JPEG', 0, 0, pw, ph);
        document.body.removeChild(page);
        canvas.width = 0; canvas.height = 0;
        if (onProgress) { try { onProgress(rendered, Math.max(rendered, pages.length)); } catch (e) {} }
        return renderPage();
      }, function(e){
        if (page.parentNode) document.body.removeChild(page);
        throw e;
      });
    }

    return renderPage().then(function(){
      if (appEl) appEl.style.visibility = prevVis || '';
      document.body.removeChild(node);
      return {pdf: pdf, name: name, pages: rendered};
    }, function(e){
      if (appEl) appEl.style.visibility = prevVis || '';
      throw e;
    });
  }

  function stimHtml(it){
    var o = '';
    if (it.svg) o += '<div class="stim">' + it.svg + '</div>';
    if (it.tbl){
      o += '<table class="qtbl"><thead><tr>' + it.tbl.head.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + it.tbl.rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('')
        + '</tbody></table>';
    }
    return o;
  }
  function flatItems(p){
    var out = [];
    (p.sections || []).forEach(function(sec){ (sec.items || []).forEach(function(it){ out.push({sec: sec.id, it: it}); }); });
    return out;
  }
  var latAns = {};
  try { var _ans = localStorage.getItem('kssm-ans'); if (_ans) latAns = JSON.parse(_ans) || {}; } catch(e){ latAns = {}; }
  function ansSave(){ try { localStorage.setItem('kssm-ans', JSON.stringify(latAns)); } catch(e){} }
  // Kept across question navigation so a paper only has to be built once.
  var pdfState = { blob: null, url: null, file: null, name: '', key: '', pages: 0, busy: false };

  function pdfKey(f, s){ return f.id + '/' + s.id + '/' + (chapIdx + 1); }
  function pdfLabel(btn, txt, ready){ btn.textContent = txt; btn.className = 'rev' + (ready ? ' ready' : ''); btn.disabled = false; }
  function setPdfHint(btn, txt){
    var id = (btn.id || 'pdf') + 'hint';
    var h = document.getElementById(id);
    if (!h){ h = document.createElement('div'); h.id = id; h.className = 'pdfhint'; btn.parentNode.insertBefore(h, btn.nextSibling); }
    h.textContent = txt || ''; h.hidden = !txt;
  }
  function openPdfBlob(){
    if (!pdfState.blob) return false;
    if (!pdfState.url) pdfState.url = URL.createObjectURL(pdfState.blob);
    var w = window.open(pdfState.url, '_blank');
    if (!w) location.href = pdfState.url;
    return true;
  }
  // A share sheet with a real PDF file is the one route iOS Safari cannot swallow:
  // Save to Files is a single tap from there. Must be called straight from a tap.
  function sharePdfFile(btn){
    var file = pdfState.file;
    if (!file) return;
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: pdfState.name }).then(function(){
        setPdfHint(btn, '');
      }, function(err){
        if (err && err.name === 'AbortError') return;   // he closed the share sheet
        setPdfHint(btn, 'Sharing is blocked here, so the PDF opens instead.');
        openPdfBlob();
      });
      return;
    }
    setPdfHint(btn, 'No share sheet here, so the PDF opens instead.');
    openPdfBlob();
  }
  function iosPdf(btn, f, s, c, p){
    var key = pdfKey(f, s);
    if (pdfState.busy) return;
    if (pdfState.key === key && pdfState.file) { sharePdfFile(btn); return; }
    pdfState.busy = true;
    pdfLabel(btn, 'Preparing PDF…', false);
    setPdfHint(btn, 'Building the paper. This takes a few seconds on a phone.');
    exportPdf(f, s, c, p, function(done, total){ pdfLabel(btn, 'Preparing PDF… ' + done + ' / ' + total, false); }).then(function(r){
      var blob = r.pdf.output('blob');
      pdfState.blob = blob; pdfState.url = null; pdfState.name = r.name; pdfState.pages = r.pages;
      try { pdfState.file = new File([blob], r.name, { type: 'application/pdf' }); }
      catch (e) { pdfState.file = blob; pdfState.file.name = r.name; }
      pdfState.key = key; pdfState.busy = false;
      pdfLabel(btn, 'Save PDF', true);
      setPdfHint(btn, 'Tap Save PDF, then choose Save to Files.');
    }, function(err){
      pdfState.busy = false;
      pdfLabel(btn, 'PDF failed. Tap to retry', false);
      setPdfHint(btn, '');
      if (window.console && console.error) console.error('pdf build failed', err);
    });
  }
  function openPrintRoute(f, s){
    var u = location.origin + location.pathname + '?print=1&auto=1&form=' + encodeURIComponent(f.id)
      + '&subject=' + encodeURIComponent(s.id) + '&chap=' + (chapIdx + 1);
    var w = window.open(u, '_blank');
    if (!w) location.href = u;
  }
  var latHand = {};
  try { var _h = localStorage.getItem('kssm-hand'); if (_h) latHand = JSON.parse(_h) || {}; } catch(e){ latHand = {}; }
  function handSave(){ try { localStorage.setItem('kssm-hand', JSON.stringify(latHand)); } catch(e){} }
  function needsPad(s){ return /maths|sains/.test(s.id || ''); }
  function padStrokes(key){ return latHand[key] || []; }
  function drawStrokes(cv, strokes){
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    strokes.forEach(function(st){
      if (!st.p || st.p.length < 2) return;
      ctx.beginPath();
      ctx.lineWidth = Math.max(1.2, (st.w || 0.0035) * r.width);
      ctx.strokeStyle = st.c || '#1d3b6f';
      ctx.moveTo(st.p[0] * r.width, st.p[1] * r.height);
      for (var i = 2; i < st.p.length; i += 2) ctx.lineTo(st.p[i] * r.width, st.p[i+1] * r.height);
      ctx.stroke();
    });
  }
  function wirePad(wrap, key){
    var cv = wrap.querySelector('.lpad');
    document.body.classList.add('penmode');
    var strokes = latHand[key] || (latHand[key] = []);
    var mode = 'pen', drawing = false, cur = null, penSeen = false;
    function redraw(){ drawStrokes(cv, strokes); }
    function pt(e){
      var r = cv.getBoundingClientRect();
      return [ (e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height) ];
    }
    function eraseAt(x, y){
      var hit = -1;
      for (var i = strokes.length - 1; i >= 0 && hit < 0; i--){
        var p = strokes[i].p || [];
        for (var j = 0; j < p.length; j += 2){
          var dx = p[j] - x, dy = (p[j+1] - y) * 0.6;
          if (dx*dx + dy*dy < 0.0012) { hit = i; break; }
        }
      }
      if (hit >= 0) { strokes.splice(hit, 1); handSave(); redraw(); }
    }
    cv.addEventListener('pointerdown', function(e){
      if (e.pointerType === 'pen') penSeen = true;
      if (e.pointerType === 'touch' && penSeen) return;
      if (e.pointerType === 'touch' && (e.width || 0) > 28) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch(err){}
      var q = pt(e);
      if (mode === 'erase') { drawing = true; eraseAt(q[0], q[1]); return; }
      drawing = true;
      cur = { w: 0.0035, c: '#1d3b6f', p: [q[0], q[1]] };
      strokes.push(cur);
      redraw();
    });
    cv.addEventListener('pointermove', function(e){
      if (!drawing) return;
      if (e.pointerType === 'touch' && penSeen) return;
      e.preventDefault();
      var q = pt(e);
      if (mode === 'erase') { eraseAt(q[0], q[1]); return; }
      if (!cur) return;
      cur.p.push(q[0], q[1]);
      var r = cv.getBoundingClientRect(), ctx = cv.getContext('2d');
      var n = cur.p.length;
      ctx.beginPath(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.2, cur.w * r.width); ctx.strokeStyle = cur.c;
      ctx.moveTo(cur.p[n-4] * r.width, cur.p[n-3] * r.height);
      ctx.lineTo(cur.p[n-2] * r.width, cur.p[n-1] * r.height);
      ctx.stroke();
    });
    function end(e){
      if (!drawing) return;
      drawing = false;
      if (cur && cur.p.length < 4 && mode === 'pen') { /* keep dot */ }
      cur = null; handSave();
    }
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', end);
    wrap.querySelectorAll('.lpbtn').forEach(function(b){
      b.onclick = function(){
        var m = b.getAttribute('data-m'), a = b.getAttribute('data-a');
        if (m) {
          if (mode === m) { mode = 'off'; } else { mode = m; }
          wrap.querySelectorAll('[data-m]').forEach(function(x){ x.classList.toggle('on', mode === m && x === b); });
          cv.style.pointerEvents = (mode === 'off') ? 'none' : 'auto';
          document.body.classList.toggle('penmode', mode !== 'off');
          cv.style.cursor = (mode === 'erase') ? 'cell' : (mode === 'off' ? 'default' : 'crosshair');
          var hint = wrap.querySelector('.lpadHint');
          if (hint) hint.textContent = (mode === 'off') ? 'Mod tulis dimatikan. Leret untuk ke slaid seterusnya. Tekan Pen untuk menulis semula.' : 'Tulis jalan kira anda di sini, kemudian tekan Semak.';
        } else if (a === 'undo') {
          strokes.pop(); handSave(); redraw();
        } else if (a === 'clear') {
          strokes.length = 0; handSave(); redraw();
        }
      };
    });
    var t = null;
    window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(redraw, 150); });
    redraw();
  }
  function latSummary(f, s, c, flat, total){
    document.body.classList.add('clean');
    var n = flat.length, answered = 0, mcq = 0, mcqOk = 0, wrong = [], written = 0, writtenDone = 0, writtenOk = 0, marksTotal = 0, marksGot = 0;
    var flagged = [];
    for (var i = 0; i < n; i++){
      var it = flat[i].it, a = latAns[modeId + ':' + formId + ':' + (subjectId || '') + ':' + chapIdx + ':' + i];
      var mk = it.marks || 1; marksTotal += mk;
      if (a && a.flag) flagged.push(i);
      if (it.options && it.options.length){
        mcq++;
        if (a && a.j != null){ answered++; if (a.j === it.answer){ mcqOk++; marksGot += mk; } else wrong.push(i); }
      } else {
        written++;
        if (a && (a.text || a.ok != null)){ answered++; writtenDone++; if (a.ok === true){ writtenOk++; marksGot += mk; } }
      }
    }
    var pct = marksTotal ? Math.round(marksGot / marksTotal * 100) : 0;
    var rows = '<div class="lsumRow"><span>Markah</span><b>' + marksGot + ' / ' + marksTotal + '</b></div>'
      + '<div class="lsumRow"><span>Soalan dijawab</span><b>' + answered + ' / ' + n + '</b></div>';
    if (mcq) rows += '<div class="lsumRow"><span>Betul (soalan objektif)</span><b>' + mcqOk + ' / ' + mcq + '</b></div>';
    if (written) rows += '<div class="lsumRow"><span>Jawapan bertulis</span><b>' + writtenDone + ' / ' + written + '</b></div>';
    if (writtenDone) rows += '<div class="lsumRow"><span>Betul (bertulis)</span><b>' + writtenOk + ' / ' + writtenDone + '</b></div>';
    if (wrong.length) rows += '<div class="lsumRow"><span>Perlu ulang</span><b>Soalan ' + wrong.map(function(i){ return flat[i].it.n; }).join(', ') + '</b></div>';
    if (flagged.length) rows += '<div class="lsumRow"><span>Ditanda</span><b>Soalan ' + flagged.map(function(i){ return flat[i].it.n; }).join(', ') + '</b></div>';
    var left = n - answered;
    var note = !answered ? 'Belum ada jawapan untuk bab ini.'
      : (left ? ('Tinggal ' + left + ' soalan lagi.') : 'Semua soalan sudah dijawab.');
    app.innerHTML = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1>' + esc(c.t) + '</h1><p class="lede">' + esc(f.name) + ' · ' + esc(s.name) + ' · Ringkasan</p></div>'
      + '<div class="wrap"><div class="lslide lsum">'
      +   '<div class="rh">Ringkasan bab</div>'
      +   '<div class="lsumBig">' + pct + '%</div>'
      +   '<div class="lbar"><i style="width:' + pct + '%"></i></div>'
      +   rows
      +   '<p class="lsumNote">' + esc(note) + '</p>'
      + '</div>'
      + '<div class="lnav">'
      +   '<button class="rev larrow" id="prev" type="button" aria-label="Slaid sebelum">‹</button>'
      +   (wrong.length ? '<button class="rev" id="redo" type="button">Cuba yang salah</button>' : '')
      +   (answered ? '<button class="rev" id="wipe" type="button">Padam jawapan bab ini</button>' : '')
      +   '<button class="rev" id="bk" type="button">← Chapters</button>'
      + '</div>'
      + '<div class="lbuild">' + esc(buildTag()) + '</div></div>';
    document.getElementById('prev').onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/' + total; };
    var wp = document.getElementById('wipe');
    if (wp) wp.onclick = function(){
      if (!wp.dataset.armed){
        wp.dataset.armed = '1'; wp.textContent = 'Tekan sekali lagi untuk padam';
        setTimeout(function(){ if (wp && wp.dataset.armed){ delete wp.dataset.armed; wp.textContent = 'Padam jawapan bab ini'; } }, 4000);
        return;
      }
      var pre = modeId + ':' + formId + ':' + (subjectId || '') + ':' + chapIdx + ':';
      for (var k in latAns) if (latAns.hasOwnProperty(k) && k.indexOf(pre) === 0) delete latAns[k];
      ansSave(); latSummary(f, s, c, flat, total);
    };
    var rd = document.getElementById('redo');
    if (rd) rd.onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/' + (wrong[0] * 2 + 1); };
    document.getElementById('bk').onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; };
  }

  function latihanItem(){
    document.body.classList.add('clean');
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var c = s.chapters[chapIdx];
    var p = paperOf(s, chapIdx);
    var flat = flatItems(p);
    var head = '<div class="wrap top"><div class="brand"><span class="mark"><i></i></span><b>Curriculum</b></div>'
      + '<h1>' + esc(c.t) + '</h1><p class="lede">' + esc(f.name) + ' · ' + esc(s.name) + '</p></div>';
    if (!flat.length) {
      app.innerHTML = head + '<div class="wrap"><div class="empty"><b>Latihan for this chapter is not ready yet.</b></div>'
        + '<div class="foot"><button class="rev" id="bk" type="button">← Chapters</button></div></div>';
      document.getElementById('bk').onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; };
      return;
    }
    var total = flat.length * 2;
    sIdx = Math.min(Math.max(sIdx, 0), total);
    lastSave({b:boardId, m:modeId, f:formId, s:subjectId, c:chapIdx, n:Math.min(sIdx, total-1), tot:total,
      ct:c.t, sn:s.name, fn:f.name, col:s.colour});
    if (sIdx === total) { latSummary(f, s, c, flat, total); return; }
    var qi = Math.floor(sIdx / 2), isAns = (sIdx % 2) === 1;
    var cur = flat[qi], it = cur.it;
    var ansKey = modeId + ':' + formId + ':' + (subjectId || '') + ':' + chapIdx + ':' + qi;
    var mine = latAns[ansKey];
    var body, meta = '<div class="lsmeta"><span class="lsec">Bahagian ' + cur.sec + ' · Soalan ' + it.n + '</span>'
      + '<span class="lmarks"> · ' + (it.marks || 1) + ' markah</span>'
      + (isAns ? '' : '<button type="button" class="lflag' + (mine && mine.flag ? ' on' : '') + '" id="lflag" aria-label="Tanda soalan">⚑</button>') + '</div>';

    if (!isAns) {
      if (it.options && it.options.length) {
        body = stimHtml(it) + '<div class="lopts">' + it.options.map(function(o, j){
          return '<button type="button" class="lopt' + (mine && mine.j === j ? (j === it.answer ? ' ok' : ' bad') : '') + '" data-j="' + j + '">' + String.fromCharCode(65 + j) + '. ' + esc(o) + '</button>';
        }).join('') + '</div>';
      } else {
        if (needsPad(s)) {
          body = stimHtml(it) + '<div class="lpadWrap"><div class="lpadBar">'
            + '<button type="button" class="lpbtn on" data-m="pen">Pen</button>'
            + '<button type="button" class="lpbtn" data-m="erase">Padam</button>'
            + '<button type="button" class="lpbtn" data-a="undo">Undo</button>'
            + '<button type="button" class="lpbtn" data-a="clear">Kosongkan</button>'
            + '</div><canvas class="lpad"></canvas>'
            + '<div class="lpadHint">Tulis jalan kira anda di sini, kemudian tekan Semak.</div></div>'
            + '<div class="lwaWrap"><button type="button" class="lsemak">Semak</button></div>';
        } else {
        body = stimHtml(it) + '<div class="lwaWrap"><textarea class="lwa" rows="' + ((it.marks || 4) > 6 ? 4 : 2) + '" placeholder="Tulis jawapan anda">' + (mine && mine.text ? esc(mine.text) : '') + '</textarea>'
          + '<button type="button" class="lsemak">Semak</button></div>';
        }
      }
    } else {
      var ansTxt = (it.options && it.answer != null) ? (String.fromCharCode(65 + it.answer) + '. ' + it.options[it.answer]) : (it.answer || '');
      var work = (it.working && it.working.length) ? '<div class="lwork hand">' + it.working.map(function(w){ return '<div>' + esc(w) + '</div>'; }).join('') + '</div>' : '';
      var his = mine ? (mine.text != null ? esc(mine.text) : (mine.j != null ? String.fromCharCode(65 + mine.j) + '. ' + esc(it.options[mine.j]) : '')) : '';
      var padThumb = padStrokes(ansKey).length ? '<div class="lhis"><span class="lhisl">Kerja anda</span><canvas class="lmini"></canvas></div>' : '';
      body = stimHtml(it) + '<div class="lqsmall">' + esc(it.q) + '</div>' + padThumb
        + (his ? '<div class="lhis"><span class="lhisl">Jawapan anda</span><div>' + his + '</div></div>' : '')
        + '<div class="lansBox"><div class="rh">Jawapan [' + (it.marks || 1) + ' markah]</div><div class="lansBig hand">' + esc(ansTxt) + '</div>' + work + '</div>'
        + ((it.options && it.options.length) ? '' : '<div class="lself"><span class="lselfl">Jawapan anda betul?</span>'
            + '<button type="button" class="rev lok' + (mine && mine.ok === true ? ' on' : '') + '" data-ok="1">Betul</button>'
            + '<button type="button" class="rev lbad' + (mine && mine.ok === false ? ' on' : '') + '" data-ok="0">Salah</button></div>');
    }

    app.innerHTML = head
      + '<div class="wrap"><div class="lslide' + ((!isAns && !(it.options && it.options.length) && needsPad(s)) ? ' hasPad' : '') + '">' + meta
      + (isAns ? '' : '<div class="lq">' + esc(it.q) + (it.qEn ? '<span class="lqen">' + esc(it.qEn) + '</span>' : '') + '</div>')
      + body
      + '</div>'
      + '<div class="lnav"><button class="rev larrow" id="prev" type="button" aria-label="Slaid sebelum">‹</button>'
      + '<button class="lpos" id="qmap" type="button" aria-label="Peta soalan">' + (qi + 1) + ' / ' + flat.length + '</button>'
      + '<button class="rev larrow" id="next" type="button" aria-label="Slaid seterusnya">›</button>'
      + '<button class="rev" id="pdf" type="button">PDF</button>'
      + '<button class="rev" id="bk" type="button">← Chapters</button></div>'
      + '<div class="lbuild">' + esc(buildTag()) + '</div></div>';

    function go(n){
      var t = sIdx + n;
      if (t < 0 || t > total) return;
      location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/' + (t + 1);
    }
    var opts = app.querySelectorAll('.lopt');
    if (opts.length) {
      [].forEach.call(opts, function(b){
        b.onclick = function(){
          var j = parseInt(b.getAttribute('data-j'), 10);
          latAns[ansKey] = {j: j}; ansSave();
          [].forEach.call(opts, function(x){ x.classList.remove('ok', 'bad'); });
          b.classList.add(j === it.answer ? 'ok' : 'bad');
          if (j !== it.answer) opts[it.answer].classList.add('ok');
          setTimeout(function(){ go(1); }, 550);
        };
      });
    }
    [].forEach.call(app.querySelectorAll('.lself .rev'), function(b){
      b.onclick = function(){
        var v = b.getAttribute('data-ok') === '1';
        var o = latAns[ansKey] || {}; o.ok = v; latAns[ansKey] = o; ansSave();
        [].forEach.call(app.querySelectorAll('.lself .rev'), function(x){ x.classList.toggle('on', x === b); });
      };
    });
    var fl = document.getElementById('lflag');
    if (fl) fl.onclick = function(){
      var o = latAns[ansKey] || {};
      if (o.flag) delete o.flag; else o.flag = true;
      if (Object.keys(o).length) latAns[ansKey] = o; else delete latAns[ansKey];
      ansSave(); fl.classList.toggle('on', !!o.flag);
    };
    var ta = app.querySelector('.lwa'), sm = app.querySelector('.lsemak'), pad = app.querySelector('.lpadWrap');
    var mini = app.querySelector('.lmini');
    if (mini) drawStrokes(mini, padStrokes(ansKey));
    if (pad) {
      wirePad(pad, ansKey);
      if (sm) sm.onclick = function(){ go(1); };
    } else if (ta && sm) {
      var done = function(){ if (ta.value.trim()) { latAns[ansKey] = {text: ta.value.trim()}; ansSave(); go(1); } };
      sm.onclick = done;
      ta.onkeydown = function(e){ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done(); } };
    }
    document.getElementById('prev').onclick = function(){ go(-1); };
    document.getElementById('next').onclick = function(){ go(1); };
    document.getElementById('bk').onclick = function(){ location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; };
    var qm = document.getElementById('qmap');
    if (qm) qm.onclick = function(e2){
      e2.stopPropagation();
      var grid = '';
      for (var k = 0; k < flat.length; k++){
        var aa = latAns[modeId + ':' + formId + ':' + (subjectId || '') + ':' + chapIdx + ':' + k], itk = flat[k].it, st = '';
        if (aa && aa.j != null) st = (aa.j === itk.answer) ? 'ok' : 'bad';
        else if (aa && aa.ok === true) st = 'ok';
        else if (aa && aa.ok === false) st = 'bad';
        if (aa && aa.flag) st += ' fl';
        grid += '<button type="button" class="' + st + (k === qi ? ' cur' : '') + '" data-q="' + k + '" title="Bahagian ' + esc(String(flat[k].sec)) + ' · Soalan ' + esc(String(itk.n)) + '">' + (k + 1) + '</button>';
      }
      var ov = document.createElement('div');
      ov.className = 'sheet';
      ov.innerHTML = '<div class="sheet-in"><div class="sheet-h"><b>Soalan · ' + flat.length + '</b><button class="rev" type="button" style="background:#f4efec;color:#251f21;padding:8px 12px;border-radius:8px;font-size:13px">Close</button></div>'
        + '<div class="qlegend"><span class="ok">Betul</span><span class="bad">Salah</span><span class="fl">⚑ Ditanda</span><span>Belum</span></div>'
        + '<div class="qmap">' + grid + '</div></div>';
      document.body.appendChild(ov);
      ov.onclick = function(ev){ if (ev.target === ov) ov.parentNode.removeChild(ov); };
      ov.querySelector('.sheet-h .rev').onclick = function(){ ov.parentNode.removeChild(ov); };
      [].forEach.call(ov.querySelectorAll('[data-q]'), function(b){
        b.onclick = function(){
          var k = parseInt(b.getAttribute('data-q'), 10);
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/' + (k * 2 + 1);
        };
      });
    };
    var pb = document.getElementById('pdf');
    var pKey = pdfKey(f, s);
    if (pdfState.key === pKey && pdfState.file) { pdfLabel(pb, 'Save PDF', true); setPdfHint(pb, 'Tap Save PDF, then choose Save to Files.'); }
    pb.onclick = function(){
      if (!IS_IOS) { openPrintRoute(f, s); return; }
      iosPdf(pb, f, s, c, p);
    };
    window.__latihanPdf = function(){ return exportPdf(f, s, c, p).then(function(r){ return r.pdf.output('datauristring'); }); };
    window.__pdfBlobUrl = function(){ return pdfState.blob ? (pdfState.url || (pdfState.url = URL.createObjectURL(pdfState.blob))) : ''; };
    window.__pdfFile = function(){
      if (!pdfState.file) return null;
      return { name: pdfState.file.name, type: pdfState.file.type, size: pdfState.file.size, pages: pdfState.pages };
    };
  }

  function slide(){
    document.body.classList.remove('clean');
    var f = form(formId), s = subj(f, subjectId); if (!s) { home(); return; }
    var dv = deck(s, s.chapters[chapIdx]), sl = dv[sIdx], e = en(s);
    markSeen(formId, subjectId, chapIdx);
    savePos(formId, subjectId, chapIdx, sIdx);
    lastSave({b:boardId, m:modeId, f:formId, s:subjectId, c:chapIdx, n:sIdx, tot:dv.length,
      ct:s.chapters[chapIdx].t, sn:s.name, fn:f.name, col:s.colour});
    var vis = (sl.d && sl.kind !== 'opener' && window.renderDiagram) ? window.renderDiagram({d:sl.d, rules:sl.rules, terms:sl.terms, t:sl.title}, e) : '';
    var single = vis ? '' : ' single';
    var latReady = false;
    try { var _ls = latihanSubject(f, subjectId); latReady = !!(_ls && _ls.chapters && _ls.chapters[chapIdx] && (_ls.chapters[chapIdx].items || []).length); } catch(e){ latReady = false; }
    var isLastSlide = (sIdx === dv.length - 1);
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
        + '</ol><div class="ans"><span>'+(zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan'))+'</span>'+rowsHtml(sl.ex?sl.ex.a:'')+'</div></div>';
    } else if (sl.kind === 'quiz'){
      body = '<div class="lead"><h2>'+esc(sl.title)+'</h2>'
        + sl.qs.map(function(q,i){
            var hasA = !!(q.a && String(q.a).trim());
            return '<div class="qrow"><span class="q">'+(i+1)+'. '+esc(q.q)+'</span>'
              + (hasA ? '<button class="rev" type="button">'+(zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan'))+'</button>'
                      + '<span class="pa" hidden>'+rowsHtml(q.a)+'</span>' : '')
              + '</div>';
          }).join('') + '</div>';
    }
    var list = s.chapters.map(function(ch,i){
      return '<li><button data-jump="'+i+'" aria-current="'+(i===chapIdx)+'"><span class="n">'+(i+1)+'</span><span>'+esc(ch.t)+'</span></button></li>';
    }).join('');
    app.innerHTML = '<div class="stage" style="--c:'+(s.colour||'#2b4a63')+'">'
      + '<div class="dhead"><button class="dback" id="back" type="button">Back</button>'
      +   '<span class="tag">'+esc(f.name)+' · '+esc(s.name)+' · '+esc(s.chapters[chapIdx].t)+'</span>'
      +   '<span class="dnum">'+(sIdx+1)+' / '+dv.length+'</span></div>'
      + '<div class="slide" id="sl">'
      +   '<div class="body'+single+'"><div class="text">'+body+'</div>'+(vis?'<div class="vis" id="vis">'+vis+'</div>':'')+'</div>'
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
      + ((isLastSlide && (latReady || chapIdx < s.chapters.length - 1)) ? '<div class="dend">'
          + (latReady ? '<button class="rev" id="tolat" type="button">Latihan bab ini →</button>' : '')
          + (chapIdx < s.chapters.length - 1 ? '<button class="rev alt" id="tonext" type="button">Bab seterusnya →</button>' : '')
        + '</div>' : '')
      + '<div class="dfoot">'
      + '<button class="ctrl prev" id="prev" type="button" aria-label="Previous slide"'+(chapIdx===0&&sIdx===0?' disabled':'')+'>‹</button>'
      + '<button class="ctrl next" id="next" type="button" aria-label="Next slide"'+(sIdx===dv.length-1?' disabled':'')+'>›</button>'
      + '<button class="ctrl" id="fsm" type="button" aria-label="Smaller text">A−</button>'
      + '<button class="ctrl" id="fsp" type="button" aria-label="Bigger text">A+</button>'
      + '<button class="ctrl menu" id="menu" type="button">Chapters</button>'
      + '<div class="rot">Turn your phone sideways</div>'
      + '</div>'
      + '<div class="sheet" id="sheet" hidden><div class="sheet-in">'
      +   '<div class="sheet-h"><b>'+esc(s.name)+' · '+s.chapters.length+' chapters</b><button class="rev" id="close" type="button" style="background:#f4efec;color:#251f21;padding:8px 12px;border-radius:8px;font-size:13px">Close</button></div>'
      +   '<ol>'+list+'</ol></div></div>';
    document.getElementById('back').onclick = function(e2){ e2.stopPropagation(); location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; };
    document.getElementById('prev').onclick = function(e2){ e2.stopPropagation(); go(-1); };
    document.getElementById('next').onclick = function(e2){ e2.stopPropagation(); go(1); };
    var vz = document.getElementById('vis');
    if (vz) vz.onclick = function(e2){
      e2.stopPropagation();
      var ov = document.createElement('div');
      ov.className = 'zoom';
      ov.innerHTML = '<div class="zoomin">' + vz.innerHTML + '</div>';
      document.body.appendChild(ov);
      ov.onclick = function(){ ov.parentNode.removeChild(ov); };
    };
    var tl = document.getElementById('tolat');
    if (tl) tl.onclick = function(e2){ e2.stopPropagation(); location.hash = '#/' + boardId + '/latihan/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/1'; };
    var tn = document.getElementById('tonext');
    if (tn) tn.onclick = function(e2){ e2.stopPropagation(); location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 2) + '/1'; };
    document.getElementById('fsm').onclick = function(e2){ e2.stopPropagation(); setTextScale(textScale() - 1); };
    document.getElementById('fsp').onclick = function(e2){ e2.stopPropagation(); setTextScale(textScale() + 1); };
    document.getElementById('menu').onclick = function(e2){ e2.stopPropagation(); document.getElementById('sheet').hidden = false; };
    document.getElementById('close').onclick = function(){ document.getElementById('sheet').hidden = true; };
    document.getElementById('sheet').onclick = function(e2){ if (e2.target.id === 'sheet') e2.currentTarget.hidden = true; };
    [].forEach.call(document.querySelectorAll('.qrow .rev'), function(b){
      b.onclick = function(e2){ e2.stopPropagation(); var pa = b.parentNode.querySelector('.pa');
        pa.hidden = !pa.hidden; b.textContent = pa.hidden ? (zh(s)?'\u7b54\u6848':(e?'Answer':'Jawapan')) : (zh(s)?'\u9690\u85cf':(e?'Hide':'Sembunyi')); };
    });
    document.getElementById('sl').onclick = function(ev){
      var t = ev.target;
      while (t && t !== this){
        if (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SVG' || t.id === 'vis' || (t.classList && (t.classList.contains('rev') || t.classList.contains('qrow')))) return;
        t = t.parentNode;
      }
      var r = this.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width;
      if (x > 0.7) { go(1); return; }
      if (x < 0.3) { go(-1); return; }
      document.body.classList.toggle('clean');
    };
    document.onkeydown = function(ev){
      if (!document.getElementById('sl')) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { go(1); }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { go(-1); }
      else return;
      ev.preventDefault();
    };
    [].forEach.call(document.querySelectorAll('[data-jump]'), function(b){
      b.onclick = function(){ chapIdx = parseInt(b.getAttribute('data-jump'),10); sIdx = 0; document.getElementById('sheet').hidden = true; setHash(true); slide(); };
    });
    ink();
  }

  function ink(){
    var cv = document.getElementById('ink'), bar = document.getElementById('inkbar');
    if (!cv || !bar) return;
    document.body.classList.add('penmode');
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
    var INK_KEY = 'kssm-ink:' + boardId + '/' + formId + '/' + (subjectId || '') + '/' + (chapIdx + 1) + '/' + (sIdx + 1);
    var strokes = [], cur = null;
    try { strokes = JSON.parse(localStorage.getItem(INK_KEY) || '[]') || []; } catch(e){ strokes = []; }
    function inkStyle(st){
      if (st.m === 'hl'){ ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35; ctx.lineWidth = st.w; ctx.lineCap = 'butt'; }
      else if (st.m === 'er'){ ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.lineWidth = st.w; ctx.lineCap = 'round'; }
      else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineWidth = st.w; ctx.lineCap = 'round'; }
      ctx.strokeStyle = st.c;
    }
    function drawStroke(st){
      if (!st.p || !st.p.length) return;
      inkStyle(st); ctx.beginPath(); ctx.moveTo(st.p[0][0], st.p[0][1]);
      for (var i = 1; i < st.p.length; i++) ctx.lineTo(st.p[i][0], st.p[i][1]);
      if (st.p.length === 1) ctx.lineTo(st.p[0][0] + 0.1, st.p[0][1] + 0.1);
      ctx.stroke();
    }
    function inkSave(){
      try {
        if (!strokes.length) localStorage.removeItem(INK_KEY); else localStorage.setItem(INK_KEY, JSON.stringify(strokes));
        var idx = []; try { idx = JSON.parse(localStorage.getItem('kssm-ink-index') || '[]') || []; } catch(e){ idx = []; }
        if (strokes.length){ if (idx.indexOf(INK_KEY) < 0) idx.push(INK_KEY); }
        else idx = idx.filter(function(k){ return k !== INK_KEY; });
        while (idx.length > 60){ var old = idx.shift(); try { localStorage.removeItem(old); } catch(e){} }
        localStorage.setItem('kssm-ink-index', JSON.stringify(idx));
      } catch(e){}
    }
    strokes.forEach(drawStroke);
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
      cur = {m:mode, c:colour, w:(mode === 'hl' ? 22 : (mode === 'er' ? 30 : 3.5)), p:[[last.x, last.y]]};
      strokes.push(cur);
    });
    cv.addEventListener('pointermove', function(ev){
      if (!drawing) return; ev.preventDefault();
      var p = pos(ev); style();
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
      if (cur) cur.p.push([p.x, p.y]);
    });
    ['pointerup','pointercancel','pointerleave'].forEach(function(k){
      cv.addEventListener(k, function(){ if (drawing && cur) inkSave(); drawing = false; cur = null; });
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
    document.getElementById('ib-clear').onclick = function(e){ e.stopPropagation(); ctx.clearRect(0,0,cv.width,cv.height); strokes = []; cur = null; inkSave(); };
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
    setHash(false); slide();
  }
  ['selectstart','contextmenu'].forEach(function(ev){
    document.addEventListener(ev, function(e){
      if (!document.body.classList.contains('penmode')) return;
      var t = e.target;
      while (t && t !== document.body){
        if (t.classList && (t.classList.contains('slide') || t.classList.contains('lslide'))) { e.preventDefault(); return; }
        t = t.parentNode;
      }
    }, true);
  });
  document.addEventListener('keydown', function(e){
    if (!subjectId) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') { var sh = document.getElementById('sheet'); if (sh && !sh.hidden) sh.hidden = true; else { location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; } }
    else if (e.key === 'p' || e.key === 'P') { document.body.classList.toggle('clean'); }
  });
  var tx = 0, ty = 0, tSkip = false;
  function onPad(el){ while (el && el !== document.body){ if (el.classList && (el.classList.contains('lpad') || el.classList.contains('ink'))) return true; el = el.parentNode; } return false; }
  document.addEventListener('touchstart', function(e){
    tSkip = onPad(e.target);
    tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY;
  }, {passive:true});
  document.addEventListener('touchend', function(e){
    if (!subjectId || tSkip) return;
    var sh = document.getElementById('sheet'); if (sh && !sh.hidden) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    var dir = dx < 0 ? 1 : -1;
    if (modeId === 'latihan') { latSwipe(dir); return; }
    if (!document.querySelector('.stage')) return;
    var s = subj(form(formId), subjectId); if (!s) return;
    var dv = deck(s, s.chapters[chapIdx]);
    if (dir < 0 && sIdx === 0) { location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; return; }
    go(dir);
  }, {passive:true});
  function latSwipe(dir){
    var f = form(formId), s = subj(f, subjectId); if (!s) return;
    var p = paperOf(s, chapIdx), flat = flatItems(p);
    var total = flat.length * 2, t = sIdx + dir;
    if (dir < 0 && sIdx === 0) { location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId; return; }
    if (t < 0 || t >= total) return;
    location.hash = '#/' + boardId + '/' + modeId + '/' + formId + '/' + subjectId + '/' + (chapIdx + 1) + '/' + (t + 1);
  }
  window.addEventListener('popstate', function(){ route(); });
  window.addEventListener('slidesready', function(){
    if (!location.hash || location.hash === '#/' || location.hash === '#') { boards(); return; }
    if (document.querySelector('.empty')) route();
  });
  function boot(){ var bt=document.getElementById('buildtag'); if (bt) bt.textContent = 'build ' + buildTag();
    if (/[?&]print=1/.test(location.search)) { printRoute(); return; }
    route(); }
  if (window.__dataReady) window.__dataReady.then(boot).catch(boot); else boot();
})();
