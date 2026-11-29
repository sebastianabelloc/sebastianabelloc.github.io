(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var root=document.documentElement;
  function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}

  /* language: elements carry their Spanish text in data-es; English stays in the HTML */
  var i18n=document.querySelectorAll('[data-es]');
  var titleEn=document.title, titleEs=root.getAttribute('data-title-es');
  function setLang(l){
    root.setAttribute('data-lang',l); root.lang=l;
    i18n.forEach(function(el){
      if(el.dataset.en===undefined){el.dataset.en=el.innerHTML;}
      el.innerHTML = l==='es' ? el.dataset.es : el.dataset.en;
    });
    document.title = (l==='es' && titleEs) ? titleEs : titleEn;
  }
  setLang(root.getAttribute('data-lang')==='es'?'es':'en');
  var lb=document.querySelector('.lang-tg');
  if(lb){lb.addEventListener('click',function(){var l=root.getAttribute('data-lang')==='es'?'en':'es';setLang(l);store('lang',l);});}

  /* theme */
  var onTheme=[];
  var tb=document.querySelector('.theme-tg');
  if(tb){tb.addEventListener('click',function(){
    var t=root.getAttribute('data-theme')==='dark'?'light':'dark';
    root.setAttribute('data-theme',t);store('theme',t);onTheme.forEach(function(f){f();});
  });}

  /* arrancar siempre arriba: sin restauración de scroll ni salto por ancla al cargar */
  if('scrollRestoration' in history){ history.scrollRestoration='manual'; }
  window.addEventListener('load', function(){
    if(!window.location.hash){ window.scrollTo(0,0); }
  });

  /* mobile menu */
  var mb=document.querySelector('.menu-btn'), nv=document.querySelector('.bar nav');
  if(mb&&nv){
    mb.addEventListener('click',function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o);});
    nv.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nv.classList.remove('open');mb.setAttribute('aria-expanded',false);});});
  }

  /* filters (operate on real link cards) */
  var chipBtns=document.querySelectorAll('.chip-btn');
  chipBtns.forEach(function(b){
    b.addEventListener('click',function(){
      chipBtns.forEach(function(x){x.classList.remove('active');}); b.classList.add('active');
      var f=b.getAttribute('data-filter');
      document.querySelectorAll('.log').forEach(function(c){
        c.classList.toggle('hide', !(f==='all'||c.getAttribute('data-status')===f));
      });
    });
  });

  /* hero canvas */
  var cv=document.getElementById('traj');
  if(cv){
    var ctx=cv.getContext('2d'),W,H,dpr;
    function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
    function yAt(px){var t=Math.max(0,(px/W-0.15)/0.85);return H*0.95-Math.pow(t,4)*H*0.85;}
    var prog=0,dir=1,INK,ACC;
    function pal(){var d=root.getAttribute('data-theme')==='dark';INK=d?'236,234,230':'21,24,27';ACC=d?'233,162,59':'198,126,18';}
    pal();onTheme.push(function(){pal();if(reduce)frame();});
    var roR=document.getElementById('ro-range'),roA=document.getElementById('ro-alt'),roV=document.getElementById('ro-vel');
    /* swarm: drifting nodes linked to their neighbours, on the right side of the hero */
    var N=16, sw=[], T=0;
    for(var i=0;i<N;i++){sw.push({bx:0.56+Math.random()*0.40,by:0.10+Math.random()*0.62,ax:0.012+Math.random()*0.025,ay:0.015+Math.random()*0.03,w:0.25+Math.random()*0.5,p:Math.random()*6.3});}
    function frame(){
      ctx.clearRect(0,0,W,H);
      ctx.strokeStyle='rgba('+INK+',0.06)';ctx.lineWidth=1;
      for(var gx=0;gx<W;gx+=96){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();}
      for(var gy=0;gy<H;gy+=96){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke();}
      /* swarm (hidden on narrow screens, where text covers it) */
      if(W>760){
        var pts=sw.map(function(n){return [ (n.bx+n.ax*Math.sin(T*n.w+n.p))*W, (n.by+n.ay*Math.cos(T*n.w*0.8+n.p))*H ];});
        var lim=Math.min(W,H)*0.24;
        for(var a1=0;a1<N;a1++)for(var b1=a1+1;b1<N;b1++){
          var dx=pts[a1][0]-pts[b1][0],dy=pts[a1][1]-pts[b1][1],d=Math.sqrt(dx*dx+dy*dy);
          if(d<lim){ctx.strokeStyle='rgba('+INK+','+(0.22*(1-d/lim)).toFixed(3)+')';ctx.beginPath();ctx.moveTo(pts[a1][0],pts[a1][1]);ctx.lineTo(pts[b1][0],pts[b1][1]);ctx.stroke();}
        }
        pts.forEach(function(q,k){ctx.fillStyle=k===0?'rgb('+ACC+')':'rgba('+INK+',0.55)';ctx.beginPath();ctx.arc(q[0],q[1],k===0?3.6:2.2,0,7);ctx.fill();});
        var l=pts[0];ctx.strokeStyle='rgba('+ACC+',0.5)';ctx.beginPath();ctx.arc(l[0],l[1],10+3*Math.sin(T*2),0,7);ctx.stroke();
      }
      /* trajectory */
      ctx.beginPath();for(var x=0;x<=W;x+=6){var y=yAt(x);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}
      ctx.strokeStyle='rgba('+INK+',0.16)';ctx.lineWidth=1.2;ctx.setLineDash([4,6]);ctx.stroke();ctx.setLineDash([]);
      var end=W*prog;
      var grad=ctx.createLinearGradient(0,0,Math.max(end,1),0);
      grad.addColorStop(0,'rgba('+ACC+',0.05)');grad.addColorStop(1,'rgba('+ACC+',0.95)');
      ctx.beginPath();for(var x2=0;x2<=end;x2+=5){var y2=yAt(x2);x2===0?ctx.moveTo(x2,y2):ctx.lineTo(x2,y2);}
      ctx.strokeStyle=grad;ctx.lineWidth=2;ctx.stroke();
      var nx=end,ny=yAt(end);
      var g=ctx.createRadialGradient(nx,ny,0,nx,ny,28);
      g.addColorStop(0,'rgba('+ACC+',0.45)');g.addColorStop(1,'rgba('+ACC+',0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(nx,ny,28,0,7);ctx.fill();
      ctx.fillStyle='rgb('+ACC+')';ctx.beginPath();ctx.arc(nx,ny,3.6,0,7);ctx.fill();
      ctx.strokeStyle='rgba('+ACC+',0.45)';ctx.setLineDash([3,5]);
      ctx.beginPath();ctx.moveTo(nx,ny);ctx.lineTo(nx,H);ctx.stroke();ctx.setLineDash([]);
    }
    function loop(){T+=0.016;prog+=dir*0.0028;if(prog>=1){prog=1;dir=-1;}if(prog<=0){prog=0;dir=1;}frame();requestAnimationFrame(loop);}
    function init(){size();if(reduce){prog=1;frame();}else{loop();}}
    window.addEventListener('resize',function(){size();if(reduce)frame();});
    init();
    if(!reduce){
      var hero=document.querySelector('.hero');
      hero.addEventListener('mousemove',function(e){
        var r=hero.getBoundingClientRect();
        var dx=(e.clientX-r.left)/r.width-0.5, dy=(e.clientY-r.top)/r.height-0.5;
        cv.style.transform='translate('+(dx*-16)+'px,'+(dy*-12)+'px)';
      });
      hero.addEventListener('mouseleave',function(){cv.style.transform='translate(0,0)';});
    }
  }

  /* card clips: respect reduced motion */
  if(reduce){document.querySelectorAll('.log-media video').forEach(function(v){v.removeAttribute('autoplay');v.pause();});}

  /* scroll reveal */
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
  } else { document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');}); }
})();
