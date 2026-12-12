(function(){
  'use strict';
  var btn=document.getElementById('moreBtn'), grid=document.getElementById('moreGrid');
  if(btn&&grid){
    var lbl=btn.querySelector('.lbl'), n=btn.querySelector('.n'), cnt=btn.getAttribute('data-count');
    btn.addEventListener('click',function(){
      var open=btn.getAttribute('aria-expanded')==='true';
      btn.setAttribute('aria-expanded',String(!open)); grid.hidden=open;
      lbl.textContent=open?'See more':'See less'; n.textContent=open?'('+cnt+' images)':'(hide '+cnt+' images)';
    });
  }
  // Lightbox
  var lb=null, items=[], idx=0, lastFocus=null, token=0;
  function collect(a){ var g=a.closest('.grid'); return Array.prototype.slice.call(g.querySelectorAll('a.shot')); }
  function build(){
    lb=document.createElement('div'); lb.className='lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Image viewer');
    lb.innerHTML='<div class="lb-bar"><div class="lb-title"><b></b><span></span></div><button type="button" data-a="zoom" aria-pressed="false">Zoom</button><a class="lb-open" target="_blank" rel="noopener noreferrer">Full size ↗</a><button type="button" data-a="close" aria-label="Close">✕ Close</button></div>'+
      '<div class="lb-stage"><button type="button" class="lb-nav lb-prev" data-a="prev" aria-label="Previous image">←</button><div class="lb-spin"></div><button type="button" class="lb-nav lb-next" data-a="next" aria-label="Next image">→</button></div><div class="lb-cap"></div>';
    document.body.appendChild(lb);
    lb.addEventListener('click',function(e){
      var a=e.target.getAttribute&&e.target.getAttribute('data-a');
      if(a==='close'||e.target===lb||e.target.classList.contains('lb-stage')) return close();
      if(a==='prev') return go(-1); if(a==='next') return go(1); if(a==='zoom') return zoom();
      if(e.target.tagName==='IMG') zoom();
    });
  }
  function zoom(force){
    var z=typeof force==='boolean'?force:!lb.classList.contains('zoomed');
    lb.classList.toggle('zoomed',z); lb.querySelector('[data-a=zoom]').setAttribute('aria-pressed',String(z));
  }
  function show(i){
    idx=(i+items.length)%items.length; var a=items[idx], my=++token;
    zoom(false);
    var stage=lb.querySelector('.lb-stage'), old=stage.querySelector('img'); if(old) old.remove();
    var spin=lb.querySelector('.lb-spin'); spin.style.display='block';
    var img=new Image(); img.alt=a.getAttribute('data-cap'); img.decoding='async';
    img.onload=function(){ if(my!==token) return; spin.style.display='none'; stage.insertBefore(img,spin); };
    img.src=a.getAttribute('href');
    lb.querySelector('.lb-title b').textContent=a.getAttribute('data-cap');
    lb.querySelector('.lb-title span').textContent=a.getAttribute('data-proj')+' · '+(idx+1)+' / '+items.length;
    lb.querySelector('.lb-cap').textContent=a.getAttribute('data-cap');
    lb.querySelector('.lb-open').setAttribute('href',a.getAttribute('href'));
    [1,-1].forEach(function(d){ var p=items[(idx+d+items.length)%items.length]; if(p){ var pi=new Image(); pi.src=p.getAttribute('href'); } });
  }
  function go(d){ show(idx+d); }
  function open(a){
    lastFocus=document.activeElement; if(!lb) build(); items=collect(a); lb.style.display='flex';
    document.body.style.overflow='hidden'; show(items.indexOf(a)); lb.querySelector('[data-a=close]').focus();
  }
  function close(){
    if(!lb) return; token++; lb.remove(); lb=null; document.body.style.overflow='';
    if(lastFocus&&lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a.shot'); if(!a) return;
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1) return;
    e.preventDefault(); open(a);
  });
  document.addEventListener('keydown',function(e){
    if(!lb) return;
    if(e.key==='Escape') close();
    else if(e.key==='ArrowLeft') go(-1);
    else if(e.key==='ArrowRight') go(1);
    else if(e.key==='z'||e.key==='Z') zoom();
    else if(e.key==='Tab'){ var f=lb.querySelectorAll('button,a'); if(!f.length) return; var first=f[0], last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();} else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();} }
  });
  // touch swipe
  var sx=null;
  document.addEventListener('touchstart',function(e){ if(lb&&!lb.classList.contains('zoomed')) sx=e.touches[0].clientX; else sx=null; },{passive:true});
  document.addEventListener('touchend',function(e){ if(sx===null||!lb) return; var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>60) go(dx<0?1:-1); sx=null; },{passive:true});
})();
