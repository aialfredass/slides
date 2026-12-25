/* Animated diagram renderer. Labels are measured and fitted inside their box so no text
   overflows a box, touches an edge, or runs into an arrow. */
(function(){
  var W = 1000, H = 520;
  var FONT = '"Helvetica Neue",Helvetica,Arial,system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei","WenQuanYi Micro Hei",sans-serif';
  var MC = (typeof document !== 'undefined') ? document.createElement('canvas').getContext('2d') : null;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function svg(inner){ return '<svg class="dg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+inner+'</svg>'; }

  /* ---- text measuring and fitting ---- */
  function measure(s, size, weight){
    if (!MC) return String(s).length * size * 0.55;
    MC.font = (weight||400) + ' ' + size + 'px ' + FONT;
    return MC.measureText(String(s)).width;
  }
  function wrapTo(s, maxW, size, weight){
    var words = String(s==null?'':s).trim().split(/\s+/), lines = [], cur = '', i, t;
    for (i=0;i<words.length;i++){
      t = cur ? cur + ' ' + words[i] : words[i];
      if (measure(t, size, weight) <= maxW){ cur = t; continue; }
      if (cur){ lines.push(cur); cur = words[i]; } else { cur = words[i]; }
      while (cur.length > 1 && measure(cur, size, weight) > maxW){
        var k = cur.length;
        while (k > 1 && measure(cur.slice(0,k), size, weight) > maxW) k--;
        lines.push(cur.slice(0,k));
        cur = cur.slice(k);
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  /* Shrink the font until the label fits the width and height; wrap by measured width. */
  function fit(s, maxW, maxH, opt){
    opt = opt || {};
    var base = opt.base || 31, min = opt.min || 13, maxLines = opt.maxLines || 3, weight = opt.weight || 400;
    var size, lines;
    for (size = base; size >= min; size--){
      lines = wrapTo(s, maxW, size, weight);
      if (lines.length <= maxLines && lines.length * size * 1.18 <= maxH) return {lines: lines, size: size, weight: weight};
    }
    lines = wrapTo(s, maxW, min, weight);
    var keep = [], h = 0;
    for (var i=0;i<lines.length;i++){
      if (h + min*1.18 > maxH && keep.length) break;
      keep.push(lines[i]); h += min*1.18;
    }
    return {lines: keep.length ? keep : [lines[0]||''], size: min, weight: weight};
  }
  function textBlock(lines, x, cy, size, anchor, fill, weight){
    var lh = size * 1.18, y0 = cy - (lines.length-1)*lh/2 + size*0.34, out = '';
    for (var i=0;i<lines.length;i++){
      out += '<text x="'+x+'" y="'+(y0+i*lh)+'" font-size="'+size+'"'+(weight&&weight!==400?' font-weight="'+weight+'"':'')
        + ' text-anchor="'+(anchor||'middle')+'" fill="'+(fill||'#fff')+'">'+esc(lines[i])+'</text>';
    }
    return out;
  }
  function node(x, y, w, h, label, base, delay, accent){
    var pad = 16, f = fit(label, w - 2*pad, h - 2*pad, {base: base||31, min: 13, maxLines: 3});
    var inner = '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="'+(accent?'rgba(255,255,255,.30)':'rgba(255,255,255,.13)')+'" stroke="rgba(255,255,255,.45)" stroke-width="2">'
      + '<animate attributeName="opacity" from="0" to="1" begin="'+delay+'s" dur="0.5s" fill="freeze"/></rect>'
      + textBlock(f.lines, x + w/2, y + h/2, f.size, 'middle', '#fff', f.weight);
    return '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+delay+'s" dur="0.5s" fill="freeze"/>'+inner+'</g>';
  }

  /* ---- diagram types ---- */
  function flow(items){
    var n = Math.min(items.length,4) || 1, gap = 34, w = (W - gap*(n-1)) / n, h = 150, y = 190, out = '';
    for (var i=0;i<n;i++){
      out += node(i*(w+gap), y, w, h, items[i], 31, i*0.55);
      if (i < n-1){
        var ax = i*(w+gap)+w+6, ay = y+h/2;
        out += '<path d="M'+ax+' '+ay+' L'+(ax+gap-12)+' '+ay+'" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="40" stroke-dashoffset="40">'
          + '<animate attributeName="stroke-dashoffset" from="40" to="0" begin="'+(i*0.55+0.45)+'s" dur="0.4s" fill="freeze"/></path>'
          + '<path d="M'+(ax+gap-14)+' '+(ay-7)+' L'+(ax+gap-2)+' '+ay+' L'+(ax+gap-14)+' '+(ay+7)+'" fill="rgba(255,255,255,.75)" opacity="0">'
          + '<animate attributeName="opacity" from="0" to="1" begin="'+(i*0.55+0.8)+'s" dur="0.3s" fill="freeze"/></path>';
      }
    }
    out += '<circle r="11" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.9;1" dur="4s" repeatCount="indefinite"/>'
      + '<animateMotion dur="4s" repeatCount="indefinite" path="M0 '+y+' L'+W+' '+y+'"/></circle>';
    return out;
  }
  function cycle(items){
    var n = Math.min(items.length,5) || 1, cx = W/2, cy = H/2, r = 165, out = '';
    out += '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="3" stroke-dasharray="10 12"/>';
    for (var i=0;i<n;i++){
      var a = -Math.PI/2 + i*2*Math.PI/n, x = cx + r*Math.cos(a), y = cy + r*Math.sin(a), rr = 62;
      var f = fit(items[i], 2*(rr-12), 2*(rr-12), {base: 24, min: 11, maxLines: 3});
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.5s" fill="freeze"/>'
        + '<circle cx="'+x+'" cy="'+y+'" r="'+rr+'" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)" stroke-width="2"/>'
        + textBlock(f.lines, x, y, f.size, 'middle', '#fff', f.weight) + '</g>';
    }
    out += '<circle r="12" fill="#fff"><animateMotion dur="6s" repeatCount="indefinite" path="M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 1 1 '+(cx-0.01)+' '+(cy-r)+'"/></circle>';
    return out;
  }
  function steps(items){
    var n = Math.min(items.length,4) || 1, out = '', h = 76, gap = 26, y0 = (H - (n*h + (n-1)*gap))/2;
    var x0 = 45, w = W - 90, tx = 145, tw = (x0 + w - 24) - tx;
    for (var i=0;i<n;i++){
      var y = y0 + i*(h+gap);
      var f = fit(items[i], tw, h - 20, {base: 28, min: 13, maxLines: 2});
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.45s" fill="freeze"/>'
        + '<rect x="'+x0+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="rgba(255,255,255,.13)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>'
        + '<rect x="'+x0+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="rgba(255,255,255,.22)">'
        + '<animate attributeName="width" from="0" to="'+w+'" begin="'+(i*0.5)+'s" dur="0.9s" fill="freeze"/></rect>'
        + '<circle cx="95" cy="'+(y+h/2)+'" r="22" fill="#fff"/>'
        + '<text x="95" y="'+(y+h/2+9)+'" font-size="26" font-weight="700" text-anchor="middle" fill="#251f21">'+(i+1)+'</text>'
        + textBlock(f.lines, tx, y + h/2, f.size, 'start', '#fff', f.weight) + '</g>';
    }
    return out;
  }
  function layers(items){
    var n = Math.min(items.length,4) || 1, out = '', h = (H-60)/n;
    for (var i=0;i<n;i++){
      var y = 30 + (n-1-i)*h, bx = 120 + i*18, bw = W - 240 - i*36, bh = h - 14;
      var f = fit(items[n-1-i], bw - 36, bh - 18, {base: 27, min: 13, maxLines: 2});
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.55)+'s" dur="0.5s" fill="freeze"/>'
        + '<rect x="'+bx+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="12" fill="rgba(255,255,255,'+(0.12+i*0.07)+')" stroke="rgba(255,255,255,.4)" stroke-width="2"/>'
        + textBlock(f.lines, W/2, y + bh/2, f.size, 'middle', '#fff', f.weight) + '</g>';
    }
    return out;
  }
  function compare(items){
    var n = Math.min(items.length,4) || 1, out = '', bw = 120, gap = 60, base = H-110, maxH = H-230;
    var vals = items.map(function(it){ return typeof it === 'object' ? (it.v||50) : 50; });
    var mx = Math.max.apply(null, vals.concat([1]));
    for (var i=0;i<n;i++){
      var x = (W - (n*bw + (n-1)*gap))/2 + i*(bw+gap), h = Math.max(46, maxH * vals[i]/mx);
      var label = typeof items[i] === 'object' ? (items[i].label||'') : items[i];
      var f = fit(label, bw + gap - 14, 62, {base: 24, min: 13, maxLines: 2});
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.4)+'s" dur="0.4s" fill="freeze"/>'
        + '<rect x="'+x+'" y="'+base+'" width="'+bw+'" height="'+h+'" rx="10" fill="rgba(255,255,255,.85)">'
        + '<animate attributeName="height" from="0" to="'+h+'" dur="0.9s" begin="'+(i*0.4)+'s" fill="freeze"/>'
        + '<animate attributeName="y" from="'+base+'" to="'+(base-h)+'" dur="0.9s" begin="'+(i*0.4)+'s" fill="freeze"/></rect>'
        + textBlock(f.lines, x + bw/2, base + 34, f.size, 'middle', '#fff', f.weight) + '</g>';
    }
    out += '<line x1="40" y1="'+base+'" x2="'+(W-40)+'" y2="'+base+'" stroke="rgba(255,255,255,.5)" stroke-width="2"/>';
    return out;
  }
  function timeline(items){
    var n = Math.min(items.length,5) || 1, out = '', y = H/2, x0 = 155, x1 = W-155;
    out += '<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-dasharray="14 10"/>';
    var spacing = (x1-x0)/(n-1||1), maxW = Math.min(210, spacing - 14);
    for (var i=0;i<n;i++){
      var x = x0 + (x1-x0)*i/(n-1||1), up = i%2===0;
      var anchor = (n === 1) ? 'middle' : (i === 0 ? 'start' : (i === n-1 ? 'end' : 'middle'));
      var f = fit(items[i], maxW, 62, {base: 24, min: 12, maxLines: 2});
      var cy = up ? y - 78 - (f.lines.length-1)*f.size*0.59 : y + 104 + (f.lines.length-1)*f.size*0.59;
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.45s" fill="freeze"/>'
        + '<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(up? y-58 : y+58)+'" stroke="rgba(255,255,255,.45)" stroke-width="2"/>'
        + '<circle cx="'+x+'" cy="'+y+'" r="12" fill="#fff"/>'
        + textBlock(f.lines, x, cy, f.size, anchor, '#fff', f.weight) + '</g>';
    }
    out += '<circle r="11" fill="#fff"><animateMotion dur="5s" repeatCount="indefinite" path="M'+x0+' '+y+' L'+x1+' '+y+'"/></circle>';
    return out;
  }
  function parts(items){
    var n = Math.min(items.length,4) || 1, out = '', cx = W/2, cy = H/2;
    out += '<rect x="'+(cx-150)+'" y="'+(cy-95)+'" width="300" height="190" rx="22" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)" stroke-width="3"/>';
    out += '<circle cx="'+cx+'" cy="'+cy+'" r="30" fill="rgba(255,255,255,.55)"><animate attributeName="r" values="26;34;26" dur="3s" repeatCount="indefinite"/></circle>';
    var pos = [[60,80,'start'],[W-60,80,'end'],[60,H-70,'start'],[W-60,H-70,'end']];
    var maxW = cx - 150 - 60 - 20;
    for (var i=0;i<n;i++){
      var p = pos[i], lx = p[0], ly = p[1], tx = cx + (p[2]==='start'? -170 : 170), ty = cy + (i<2? -55: 55);
      var f = fit(items[i], maxW, 90, {base: 25, min: 12, maxLines: 2});
      var cy2 = ly + (p[1] > cy ? 0 : 0);
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.6)+'s" dur="0.5s" fill="freeze"/>'
        + '<path d="M'+tx+' '+ty+' L'+lx+' '+ly+'" stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none" stroke-dasharray="300" stroke-dashoffset="300">'
        + '<animate attributeName="stroke-dashoffset" from="300" to="0" dur="0.6s" begin="'+(i*0.6)+'s" fill="freeze"/></path>'
        + textBlock(f.lines, lx, cy2, f.size, p[2], '#fff', f.weight) + '</g>';
    }
    return out;
  }
  function oneLineSize(t, maxW, base, min, weight, top){
    var size = base;
    while (size > min && measure(t, size, weight) > maxW) size -= 1;
    var cap = top || base;
    while (size < cap && measure(t, size + 2, weight) <= maxW) size += 2;
    return size;
  }
  /* A formula is one line. The chip sizes to its text and the font shrinks to fit;
     if it still cannot fit, the chip takes a full-width row of its own. */
  function formula(items){
    var n = Math.min(items.length,5) || 1, out = "", weight = 700, base = 28, min = 15;
    var list = items.slice(0,n).map(function(x){ return String(x==null?"":x); });
    var padX = 20, maxChipW = W - 140;
    var tw = list.map(function(t){ return measure(t, base, weight); });
    var step = Math.min(230, maxChipW / n), inner = step - 20;
    var fitsRow = tw.every(function(w){ return w + 2*padX <= inner && w + 2*padX <= maxChipW; });
    var i, x, y, bw, size;
    if (fitsRow){
      var widths = tw.map(function(w){ return Math.max(96, w + 2*padX); });
      var total = widths.reduce(function(a,b){ return a+b; },0) + (n-1)*34;
      x = (W - total)/2; y = H/2;
      for (i=0;i<n;i++){
        bw = widths[i]; size = oneLineSize(list[i], bw - 2*padX, base, min, weight, (n===1?46:base));
        out += "<g opacity=\"0\"><animate attributeName=\"opacity\" from=\"0\" to=\"1\" begin=\""+(i*0.55)+"s\" dur=\"0.5s\" fill=\"freeze\"/>"
          + "<rect x=\""+x+"\" y=\""+(y-52)+"\" width=\""+bw+"\" height=\"104\" rx=\"14\" fill=\"rgba(255,255,255,.14)\" stroke=\"rgba(255,255,255,.4)\" stroke-width=\"2\"/>"
          + textBlock([list[i]], x + bw/2, y, size, "middle", "#fff", weight) + "</g>";
        if (i<n-1) out += "<text x=\""+(x+bw+17)+"\" y=\""+(y+12)+"\" font-size=\"34\" text-anchor=\"middle\" fill=\"rgba(255,255,255,.7)\">=</text>";
        x += bw + 34;
      }
      return out;
    }
    var rowW = W - 140, rowH = Math.min(92, (H - 120) / n - 14), gap = 14;
    var totalH = n*rowH + (n-1)*gap, y0 = H/2 - totalH/2 + rowH/2, cx = W/2;
    for (i=0;i<n;i++){
      size = oneLineSize(list[i], rowW - 2*padX, base, 14, weight, (n===1?46:36));
      var yy = y0 + i*(rowH+gap);
      out += "<g opacity=\"0\"><animate attributeName=\"opacity\" from=\"0\" to=\"1\" begin=\""+(i*0.45)+"s\" dur=\"0.5s\" fill=\"freeze\"/>"
        + "<rect x=\""+(cx-rowW/2)+"\" y=\""+(yy-rowH/2)+"\" width=\""+rowW+"\" height=\""+rowH+"\" rx=\"14\" fill=\"rgba(255,255,255,.14)\" stroke=\"rgba(255,255,255,.4)\" stroke-width=\"2\"/>"
        + textBlock([list[i]], cx, yy, size, "middle", "#fff", weight) + "</g>";
    }
    return out;
  }
  function graph(items){
    var out = '', x0 = 90, y0 = H-70, w = W-160, h = H-190;
    out += '<line x1="'+x0+'" y1="'+y0+'" x2="'+(x0+w)+'" y2="'+y0+'" stroke="rgba(255,255,255,.5)" stroke-width="2"/>';
    out += '<line x1="'+x0+'" y1="'+y0+'" x2="'+x0+'" y2="'+(y0-h)+'" stroke="rgba(255,255,255,.5)" stroke-width="2"/>';
    var pts = [[0,0.15],[0.25,0.3],[0.5,0.5],[0.75,0.72],[1,0.9]];
    var d = pts.map(function(p,i){ return (i?'L':'M') + (x0+p[0]*w) + ' ' + (y0-p[1]*h); }).join(' ');
    out += '<path d="'+d+'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="2000" stroke-dashoffset="2000">'
      + '<animate attributeName="stroke-dashoffset" from="2000" to="0" dur="2.4s" fill="freeze" repeatCount="indefinite"/></path>';
    out += '<circle r="10" fill="#fff"><animateMotion dur="3s" repeatCount="indefinite" path="'+d+'"/></circle>';
    if (items && items.length){
      var f = fit(items[0], w - 40, 56, {base: 22, min: 12, maxLines: 2});
      out += textBlock(f.lines, x0 + w/2, y0 - h - 30, f.size, 'middle', 'rgba(255,255,255,.85)', f.weight);
    }
    return out;
  }
  var TYPES = {flow:flow, cycle:cycle, steps:steps, layers:layers, compare:compare, timeline:timeline, parts:parts, formula:formula, graph:graph};
  window.renderDiagram = function(ch, lang){
    var d = ch.d || {};
    var type = d.type || 'flow';
    var items = d.items || ch.rules || (ch.terms||[]).map(function(t){return t[0];}) || [];
    if (!items.length) items = [ch.t];
    var fn = TYPES[type] || flow;
    return svg(fn(items, d));
  };
})();
