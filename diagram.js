/* Animated diagram renderer. Every chapter slide gets motion drawn from its own content. */
(function(){
  var W = 1000, H = 520;
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function svg(inner){ return '<svg class="dg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+inner+'</svg>'; }
  function shorten(s,n){ s = String(s||''); return s.length>n ? s.slice(0,n-1)+'…' : s; }
  function wrap(s,max){ // split a label into up to 3 lines
    var words = String(s||'').split(' '), lines = [], cur = '';
    for (var i=0;i<words.length;i++){
      var t = cur ? cur+' '+words[i] : words[i];
      if (t.length > max && cur){ lines.push(cur); cur = words[i]; } else cur = t;
      if (lines.length === 3) break;
    }
    if (cur) lines.push(cur);
    return lines.slice(0,3);
  }
  function textLines(lines,x,y,lh,size,anchor,fill,cls){
    var out='';
    for (var i=0;i<lines.length;i++){
      out += '<text x="'+x+'" y="'+(y+i*lh)+'" font-size="'+size+'" text-anchor="'+(anchor||'middle')+'" fill="'+(fill||'#fff')+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(lines[i])+'</text>';
    }
    return out;
  }
  function node(x,y,w,h,lines,size,delay,accent){
    var inner = '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="'+(accent?'rgba(255,255,255,.30)':'rgba(255,255,255,.13)')+'" stroke="rgba(255,255,255,.45)" stroke-width="2">'
      + '<animate attributeName="opacity" from="0" to="1" begin="'+(delay)+'s" dur="0.5s" fill="freeze"/></rect>'
      + textLines(lines, x+w/2, y + h/2 - ((lines.length-1)*size*0.62)/2 + size*0.34, size*1.2, size, 'middle', '#fff');
    return '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+delay+'s" dur="0.5s" fill="freeze"/>'+inner+'</g>';
  }
  function flow(items){
    var n = Math.min(items.length,4) || 1, gap = 34, w = (W - gap*(n-1)) / n, h = 150, y = 190, out = '';
    for (var i=0;i<n;i++){
      out += node(i*(w+gap), y, w, h, wrap(items[i], 15), 31, i*0.55);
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
      var a = -Math.PI/2 + i*2*Math.PI/n, x = cx + r*Math.cos(a), y = cy + r*Math.sin(a);
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.5s" fill="freeze"/>'
        + '<circle cx="'+x+'" cy="'+y+'" r="62" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)" stroke-width="2"/>'
        + textLines(wrap(items[i],11), x, y-4, 26, 24, 'middle', '#fff') + '</g>';
    }
    out += '<circle r="12" fill="#fff"><animateMotion dur="6s" repeatCount="indefinite" path="M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 1 1 '+(cx-0.01)+' '+(cy-r)+'"/></circle>';
    return out;
  }
  function steps(items){
    var n = Math.min(items.length,4) || 1, out = '', h = 76, gap = 26, y0 = (H - (n*h + (n-1)*gap))/2;
    for (var i=0;i<n;i++){
      var y = y0 + i*(h+gap), w = W - 90;
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.45s" fill="freeze"/>'
        + '<rect x="45" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="rgba(255,255,255,.13)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>'
        + '<rect x="45" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="rgba(255,255,255,.22)">'
        + '<animate attributeName="width" from="0" to="'+w+'" begin="'+(i*0.5)+'s" dur="0.9s" fill="freeze"/></rect>'
        + '<circle cx="95" cy="'+(y+h/2)+'" r="22" fill="#fff"/>'
        + '<text x="95" y="'+(y+h/2+9)+'" font-size="26" font-weight="700" text-anchor="middle" fill="#251f21">'+(i+1)+'</text>'
        + textLines(wrap(items[i],40), 145, y+h/2-9, 30, 28, 'start', '#fff') + '</g>';
    }
    return out;
  }
  function layers(items){
    var n = Math.min(items.length,4) || 1, out = '', h = (H-60)/n;
    for (var i=0;i<n;i++){
      var y = 30 + (n-1-i)*h;
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.55)+'s" dur="0.5s" fill="freeze"/>'
        + '<rect x="'+(120+i*18)+'" y="'+y+'" width="'+(W-240-i*36)+'" height="'+(h-14)+'" rx="12" fill="rgba(255,255,255,'+(0.12+i*0.07)+')" stroke="rgba(255,255,255,.4)" stroke-width="2"/>'
        + textLines(wrap(items[n-1-i],32), W/2, y+(h-14)/2+9, 28, 27, 'middle', '#fff') + '</g>';
    }
    return out;
  }
  function compare(items){
    var n = Math.min(items.length,4) || 1, out = '', bw = 120, gap = 60, base = H-70, maxH = H-190;
    var vals = items.map(function(it){ return typeof it === 'object' ? (it.v||50) : 50; });
    var mx = Math.max.apply(null, vals.concat([1]));
    for (var i=0;i<n;i++){
      var x = (W - (n*bw + (n-1)*gap))/2 + i*(bw+gap), h = Math.max(40, maxH * vals[i]/mx);
      var label = typeof items[i] === 'object' ? items[i].label : items[i];
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.4)+'s" dur="0.4s" fill="freeze"/>'
        + '<rect x="'+x+'" y="'+base+'" width="'+bw+'" height="'+h+'" rx="10" fill="rgba(255,255,255,.85)">'
        + '<animate attributeName="height" from="0" to="'+h+'" dur="0.9s" begin="'+(i*0.4)+'s" fill="freeze"/>'
        + '<animate attributeName="y" from="'+base+'" to="'+(base-h)+'" dur="0.9s" begin="'+(i*0.4)+'s" fill="freeze"/></rect>'
        + textLines(wrap(label,12), x+bw/2, base+32, 26, 24, 'middle', '#fff') + '</g>';
    }
    out += '<line x1="40" y1="'+base+'" x2="'+(W-40)+'" y2="'+base+'" stroke="rgba(255,255,255,.5)" stroke-width="2"/>';
    return out;
  }
  function timeline(items){
    var n = Math.min(items.length,5) || 1, out = '', y = H/2, x0 = 90, x1 = W-90;
    out += '<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-dasharray="14 10"/>';
    for (var i=0;i<n;i++){
      var x = x0 + (x1-x0)*i/(n-1||1), up = i%2===0;
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.5)+'s" dur="0.45s" fill="freeze"/>'
        + '<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(up? y-58 : y+58)+'" stroke="rgba(255,255,255,.45)" stroke-width="2"/>'
        + '<circle cx="'+x+'" cy="'+y+'" r="12" fill="#fff"/>'
        + textLines(wrap(items[i],14), x, up? y-78 : y+104, 26, 24, 'middle', '#fff') + '</g>';
    }
    out += '<circle r="11" fill="#fff"><animateMotion dur="5s" repeatCount="indefinite" path="M'+x0+' '+y+' L'+x1+' '+y+'"/></circle>';
    return out;
  }
  function parts(items){
    var n = Math.min(items.length,4) || 1, out = '', cx = W/2, cy = H/2;
    out += '<rect x="'+(cx-150)+'" y="'+(cy-95)+'" width="300" height="190" rx="22" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)" stroke-width="3"/>';
    out += '<circle cx="'+cx+'" cy="'+cy+'" r="30" fill="rgba(255,255,255,.55)"><animate attributeName="r" values="26;34;26" dur="3s" repeatCount="indefinite"/></circle>';
    var pos = [[90,70,'start'],[W-90,70,'end'],[90,H-60,'start'],[W-90,H-60,'end']];
    for (var i=0;i<n;i++){
      var p = pos[i], lx = p[0], ly = p[1], tx = cx + (p[2]==='start'? -170 : 170), ty = cy + (i<2? -55: 55);
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.6)+'s" dur="0.5s" fill="freeze"/>'
        + '<path d="M'+tx+' '+ty+' L'+lx+' '+ly+'" stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none" stroke-dasharray="300" stroke-dashoffset="300">'
        + '<animate attributeName="stroke-dashoffset" from="300" to="0" dur="0.6s" begin="'+(i*0.6)+'s" fill="freeze"/></path>'
        + textLines(wrap(items[i],20), lx, ly, 28, 25, p[2], '#fff') + '</g>';
    }
    return out;
  }
  function formula(items){
    var n = Math.min(items.length,5) || 1, out = '', y = H/2, step = Math.min(200, (W-140)/n), x0 = (W - n*step)/2;
    for (var i=0;i<n;i++){
      out += '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.55)+'s" dur="0.5s" fill="freeze"/>'
        + '<rect x="'+(x0+i*step+18)+'" y="'+(y-52)+'" width="'+(step-36)+'" height="104" rx="14" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.4)" stroke-width="2"/>'
        + textLines(wrap(items[i],12), x0+i*step+step/2, y+10, 30, 28, 'middle', '#fff') + '</g>';
      if (i<n-1) out += '<text x="'+(x0+i*step+step)+'" y="'+(y+12)+'" font-size="34" text-anchor="middle" fill="rgba(255,255,255,.7)" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="'+(i*0.55+0.4)+'s" dur="0.3s" fill="freeze"/>=</text>';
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
    if (items && items.length) out += textLines(wrap(items[0],26), x0+w/2, y0-h-24, 24, 22, 'middle', 'rgba(255,255,255,.85)');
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
