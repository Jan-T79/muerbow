// Die Dorfkarte: Gelände, Gebäude, Leute, Kamera. Gezeichnet auf ein Canvas, die Häuser liegen als fertige Bilder im Speicher.
const Karte = (() => {
  const H=Haeuser, { HX,HY,HZ,pt,mix,hell,dunkel,D }=H;
  const P=(x,y,w,d,b)=>({ x,y,w,d,b });
  // Plätze der Dorfprojekte. b: Bild in haeuser.js
  const ORTE={
    laternen:P(9.2,10.7,.5,.3), glasfaser:P(17.55,12.5,.6,.4), bus:P(10,10.15,1,.5), solar:P(3.6,8.3,2.4,1.9), lade:P(18.6,12.4,2.2,1.3), waerme:P(-.6,12.9,2,1.7), wind:P(-3,3.4,.6,.6), strasse:P(10.8,11.2,.6,.6),
    spielplatz:P(4.2,15.5,2,1.7), kita:P(2.1,12.9,2.2,1.6), club:P(12.8,15.6,2,1.6), skate:P(12.7,18,2.4,1.9), sport:P(16.4,15.7,4.6,2.6), flutlicht:P(16.4,15.7,3.5,2.6), wache:P(19.3,8.3,2.6,1.8),
    platz:P(6.9,9.8,2.4,1.1), markt:P(8.8,12.5,1.9,1.5), buehne:P(8.2,14.9,2.4,1.9), arzt:P(22.7,8.5,2,1.7),
    steg:P(16.8,3.4,.56,2.2), boote:P(18.9,5,1.4,1.3), camping:P(21,5.2,3.4,2.2), rad:P(11.7,10.7,.6,.3), rast:P(1.8,9.4,1.2,.8), museum:P(8.5,17.7,2,1.7), turm:P(3.4,3.4,1,1),
    hofladen:P(5.7,18.4,1.2,.9), gewerbe:P(12.8,21,3.8,1.8), cowork:P(8.3,20.4,2.2,1.9), gruender:P(18,20.8,2.4,2) };
  const PLATZ2=P(12.5,12.5,2.4,1.9);
  const FEST=[ ['baeckerei',12.7,8.1,2.2,2], ['gasthaus',15.8,8.2,2.6,2], ['kirche',7.2,6.3,1.8,3.1], ['gemeinde',3.6,8.3,2.4,1.9], ['erika',5,12.9,1.6,1.5], ['mia',15.4,12.9,1.6,1.5], ['hof',.2,17.2,2.8,1.9], ['horst',4,18,1.7,1.5],
    ['h0',-1,8.7,1.6,1.5], ['h1',7,12.9,1.5,1.5], ['h2',25.4,8.7,1.6,1.5], ['h3',21.5,12.9,1.6,1.5], ['h4',-3.6,8.7,1.6,1.5] ].map(([b,x,y,w,d])=>({ ...P(x,y,w,d,b), id:b }));
  // Neue Häuser, sobald mehr Leute hier wohnen
  const NEU=[[418,23.9,12.9],[426,-3.2,12.9],[434,26.4,12.9],[442,-6.3,8.7],[450,28.2,8.7],[458,-5.9,12.9],[468,8.8,23.2],[480,13,23.6],[492,6.1,21.2]];
  const HEIM={ wirtin:'gasthaus', wehr:'wache', sauer:'erika', mia:'mia', radtke:'horst' };
  const FUND=[[6.4,11.2],[14.9,11.15],[10.7,14],[17.2,7],[2.5,11],[21,11.2],[11.8,16.9],[7.3,16.9],[24.6,11],[14.4,6.7],[3.6,14.8],[11.9,19.8]];
  const LEUTE={ wirtin:{haar:'#c8502e',kleid:'#2f8f7c',frisur:'dutt'}, wehr:{haar:'#7a4a30',kleid:'#27466e',hut:'#d9382a',bart:1}, sauer:{haar:'#e6e6ee',kleid:'#7b5aa6',frisur:'dutt',brille:1}, mia:{haar:'#3a2c5e',kleid:'#ff7ab0',frisur:'lang'}, radtke:{haar:'#8a7a68',kleid:'#7a5236',hut:'#6b7a48'}, ich:{haar:'#6b4330',kleid:'#fffaf0',hut:'#ffffff',koch:1} };
  const GRAS={ Sommer:'#86a953', Herbst:'#a5a052', Winter:'#e8eef2', 'Frühjahr':'#8fb655' };

  let cv,c,dpr=1,B=0,Hh=0,zoom=1,kx=0,ky=0,zielK=null,unten=0,tipp=()=>{},uhr=0,cache=new Map(),leute=[],autos=[],ich=null,muster={},stand=null,treffer=[],baueModus=false,liste=[],listeKey='';
  const minZ=()=>flur?(B<600?.22:.3):Math.max(.5,Math.min(.75,B/900)), maxZ=2.2;

  // --- Bilder der Gebäude ---
  function sprite(b,o,zeit,s,extra='') {
    const key=b+'|'+zeit+'|'+o.w+'x'+o.d+'|'+extra; let x=cache.get(key); if(x) return x;
    const q=dpr>1.6?2.4:2, h=(D[b].h||2), li=o.d*HX+46, re=o.w*HX+60, ob=h*HZ+34, un=(o.w+o.d)*HY+44, k=leinwand(); k.width=(li+re)*q; k.height=(ob+un)*q;
    const kc=k.getContext('2d'); kc.scale(q,q); kc.translate(li,ob); D[b].z(H.maler(kc,zeit),s,o); H.schliff(kc,k.width,k.height); x={ k,li,ob,b:li+re,h:ob+un }; if(cache.size>220) cache.delete(cache.keys().next().value); cache.set(key,x); return x;
  }
  const BAUMBILD=(art,zeit,v=1)=>{ const key='baum'+art+zeit+v; let x=cache.get(key); if(x) return x; const k=leinwand(),q=dpr>1.6?3:2.4; k.width=78*q;k.height=88*q; const kc=k.getContext('2d'); kc.scale(q,q); kc.translate(39,76); H.maler(kc,zeit).baum(0,0,1,art,v); H.schliff(kc,k.width,k.height); x={k,li:39,ob:76,b:78,h:88}; cache.set(key,x); return x; };

  // --- Bäume, fest verteilt und nie auf einem Bauplatz ---
  let saat=7; const zuf=()=>(saat=(saat*16807)%2147483647)/2147483647;
  const SEE={ x:17.6,y:2.1,rx:4.9,ry:3 }, imSee=(x,y,r=0)=>((x-SEE.x)/(SEE.rx+r))**2+((y-SEE.y)/(SEE.ry+r))**2<1;
  const belegt=(()=>{ const alle=[...Object.values(ORTE),PLATZ2,...FEST,...NEU.map(n=>P(n[1],n[2],1.6,1.5)),P(-9.6,12.9,2.4,1.8),P(10.2,2.6,2.2,1.7),P(14.4,5.6,1.6,1.3)]; return (x,y)=>(y>10.5&&y<12.4)||(x>10.7&&x<12.4&&y>5)||imSee(x,y,.8)||alle.some(o=>x>o.x-.45&&x<o.x+o.w+.55&&y>o.y-.45&&y<o.y+o.d+.75); })();
  const LAND=Gemeinde.land, FELDER=LAND.filter(l=>!l.natur).map(l=>[l.x,l.y,l.w,l.d]), imFeld=(x,y)=>FELDER.some(f=>x>f[0]-.3&&x<f[0]+f[2]+.3&&y>f[1]-.3&&y<f[1]+f[3]+.3);
  const BAEUME=[]; for(let i=0;i<1500&&BAEUME.length<300;i++){ const x=-17+zuf()*56, y=-14+zuf()*50, rand=x<-2||x>27||y<5||y>24; if(belegt(x,y)||imFeld(x,y)||(!rand&&zuf()>.3)) continue; if(BAEUME.some(b=>Math.hypot(b.x-x,b.y-y)<(rand?.75:1.15))) continue; BAEUME.push({ x,y,g:.75+zuf()*.5,art:(rand&&zuf()<.55)||zuf()<.12?1:[0,0,2,3][Math.floor(zuf()*4)] }); }

  // --- Gelände ---
  const F=(p,col)=>{ c.beginPath(); for(let i=0;i<p.length;i++){ const [a,b]=pt(p[i][0],p[i][1]); i?c.lineTo(a,b):c.moveTo(a,b); } c.closePath(); c.fillStyle=col; c.fill(); };
  const R=(x,y,w,d,col)=>F([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],col);
  const L=(p,col,b,strich)=>{ c.beginPath(); p.forEach((q,i)=>{const [a,d]=pt(q[0],q[1],q[2]||0); i?c.lineTo(a,d):c.moveTo(a,d);}); c.strokeStyle=col; c.lineWidth=b; if(strich) c.setLineDash(strich); c.stroke(); c.setLineDash([]); };
  const E=(x,y,rx,ry,col)=>{ c.beginPath(); for(let i=0;i<=48;i++){ const w=i/24*Math.PI, r=1+.05*Math.sin(w*3+1)+.03*Math.sin(w*5); const [a,b]=pt(x+Math.cos(w)*rx*r,y+Math.sin(w)*ry*r); i?c.lineTo(a,b):c.moveTo(a,b); } c.closePath(); c.fillStyle=col; c.fill(); };
  // Weiches Rauschen, das sich nahtlos kacheln lässt
  function rauschen(n,stufen,saat) { const z=H.zufall(saat), f=new Float32Array(n*n); let kraft=1, summe=0; for(const g of stufen){ const p=Float32Array.from({length:g*g},()=>z()), w=x=>x*x*(3-2*x); for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const u=x/n*g, v=y/n*g, a=Math.floor(u), b=Math.floor(v), s=w(u-a), t=w(v-b), a1=(a+1)%g, b1=(b+1)%g; f[y*n+x]+=kraft*((p[b*g+a]*(1-s)+p[b*g+a1]*s)*(1-t)+(p[b1*g+a]*(1-s)+p[b1*g+a1]*s)*t); } summe+=kraft; kraft*=.6; } return f.map(v=>v/summe); }
  const farbe=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  function grasMuster(zeit) {
    if(muster[zeit]) return muster[zeit]; const N=512, k=document.createElement('canvas'); k.width=N; k.height=N/2; const m=k.getContext('2d'), g=GRAS[zeit], schnee=zeit==='Winter', z=H.zufall(21), f=rauschen(N,[4,9,20,46],3), d=m.createImageData(N,N/2), A=farbe(schnee?'#d5e0e8':mix(g,'#3f6a35',.36)), M=farbe(g), C=farbe(schnee?'#f8fbfc':mix(g,'#d8cf7e',.34));
    for(let y=0;y<N/2;y++) for(let x=0;x<N;x++){ const v=Math.max(0,Math.min(1,(f[y*2*N+x]-.5)*2.5+.5)), [P,Q,t2]=v<.5?[A,M,v*2]:[M,C,(v-.5)*2], i=(y*N+x)*4, r=(z()-.5)*(schnee?5:13); for(let q=0;q<3;q++) d.data[i+q]=P[q]+(Q[q]-P[q])*t2+r; d.data[i+3]=255; } m.putImageData(d,0,0);
    // Halme in Büscheln, wo das Gras dunkler ist
    for(let i=0;i<(schnee?260:2600);i++){ const x=4+z()*(N-8), y=5+z()*(N/2-8), v=f[Math.floor(y)*2*N+Math.floor(x)]; if(v>.62&&z()<.7) continue; const h=1.6+z()*2.6; m.strokeStyle=schnee?'#b9c8d2aa':(z()<.5?mix(g,'#2f5a2c',.45):mix(g,'#e4dc8e',.4))+'99'; m.lineWidth=.8; m.beginPath(); m.moveTo(x,y); m.lineTo(x+(z()-.5)*2.2,y-h); m.stroke(); }
    if(!schnee) for(let n=0;n<(zeit==='Herbst'?5:15);n++){ const X=20+z()*(N-40), Y=14+z()*(N/2-28), cc=['#fbf7ea','#f3d873','#e9b3c4','#d9d0f0'][Math.floor(z()*4)]; for(let i=0;i<4+z()*6;i++){ m.fillStyle=cc+'dd'; m.beginPath(); m.arc(X+(z()-.5)*30,Y+(z()-.5)*15,.75+z()*.35,0,7); m.fill(); } }
    return muster[zeit]=c.createPattern(k,'repeat');
  }
  // große, sanfte Flecken gegen das Kachelmuster
  function flecken() { if(muster.flecken) return muster.flecken; const n=128, k=document.createElement('canvas'); k.width=k.height=n; const m=k.getContext('2d'), f=rauschen(n,[3,7],8), d=m.createImageData(n,n); for(let i=0;i<n*n;i++){ const v=(f[i]-.5)*2.4; d.data[i*4]=v>0?255:20; d.data[i*4+1]=v>0?238:46; d.data[i*4+2]=v>0?170:52; d.data[i*4+3]=Math.min(1,Math.abs(v))*52; } m.putImageData(d,0,0); const p=c.createPattern(k,'repeat'); p.setTransform?.(new DOMMatrix([13,0,0,6.5,0,0])); return muster.flecken=p; }
  // Körnung über eine Fläche legen: Schotter, Acker, Sand
  const kornMuster=()=>muster.korn??=c.createPattern(H.koernung(),'repeat');
  const rau=(x,y,w,d,n=2)=>{ for(let i=0;i<n;i++) R(x,y,w,d,kornMuster()); };
  // Grasbüschel, die über Wegränder wachsen. Einmal berechnet, dann nur noch gefüllt
  let saum=null; function saeume() { if(saum) return saum; saum=[new Path2D(),new Path2D(),new Path2D()]; const z=H.zufall(77), dazu=(x,y)=>{ const [a,b]=pt(x,y), p=saum[Math.floor(z()*3)], q=2.4+z()*4.2; p.moveTo(a+q,b); p.ellipse(a,b,q,q*.45,0,0,7); }; const lang=(fest,von,bis,quer,luecke)=>{ for(let v=von;v<bis;v+=.13+z()*.1){ if(luecke&&luecke(v)) continue; const o=fest+(z()-.5)*.13; quer?dazu(o,v):dazu(v,o); } }; const kreuz=v=>v>10.8&&v<12.2; lang(10.95,-26,48,0,v=>v>10.9&&v<12.1); lang(12.06,-26,48,0,v=>v>10.9&&v<12.1); lang(10.95,5.6,42,1,kreuz); lang(12.06,5.6,42,1,kreuz); return saum; }
  function gelaende(s,zeit) {
    const [l,o]=welt(-RAND,-RAND),[r,u]=welt(B+RAND,Hh+RAND), schnee=zeit==='Winter'; c.fillStyle=grasMuster(zeit); c.fillRect(l,o,r-l,u-o); if(!schnee){ c.fillStyle=flecken(); c.fillRect(l,o,r-l,u-o); }
    const feld=(x,y,w,d,art)=>{ const col=schnee?'#dde6eb':{ raps:zeit==='Frühjahr'?'#e6c93c':'#93a94c', korn:zeit==='Sommer'?'#d9b355':zeit==='Herbst'?'#bf9f68':'#92b050', acker:'#94704c', gemuese:'#8a684a' }[art], n=Math.round(d/.2); R(x,y,w,d,dunkel(col,.1)); rau(x,y,w,d,1); for(let i=0;i<n;i++){ const v=y+(i+.5)*d/n; L([[x+.06,v],[x+w-.06,v]],i%2?hell(col,.1):col,3.4); L([[x+.06,v+.07],[x+w-.06,v+.07]],dunkel(col,.3)+'99',1.2); if(art!=='acker'&&!schnee) L([[x+.06,v-.02],[x+w-.06,v-.02]],art==='gemuese'?'#5f8f3c':hell(col,.3),art==='gemuese'?3.4:1.4,art==='gemuese'?[4,5]:[2,3]); }
      for(const q of [.3,.66]) for(const e of [0,.13]) L([[x+w*q+e,y+.05],[x+w*q+e,y+d-.05]],dunkel(col,.3)+'66',2.4); L([[x,y],[x+w,y],[x+w,y+d],[x,y+d],[x,y]],schnee?'#cfdae0':'#6f8c42',2.4); };
    for(const l of LAND){ const g=s.land[l.id], im=s.pbau.some(b=>b.land===l.id)||s.bau.some(b=>b.art==='land'&&b.id===l.id), {x,y,w,d}=l; if(l.natur&&!im&&!geaendert(s,l)) continue;
      if(g.bau&&g.bau!=='solarfeld'&&g.bau!=='golf'||im){ R(x,y,w,d,im?(schnee?'#e2d8cc':'#b99a70'):schnee?'#edf2f3':'#92b65e'); rau(x,y,w,d,im?3:1); if(!im&&g.bau!=='park'){ L([[x,y+d*.5],[x+w,y+d*.5]],schnee?'#cfd4da':'#d8c9a8',11); } }
      else if(g.bau){ R(x,y,w,d,schnee?'#edf2f3':g.bau==='golf'?'#6aa84f':'#8fb35c'); }
      else if(g.nutzung==='acker'&&l.frucht) feld(x,y,w,d,l.frucht);
      else if(g.nutzung==='acker') feld(x,y,w,d,'acker');
      else if(g.nutzung==='wiese') { if(!schnee) for(let i=0;i<34;i++){ const [a,b]=pt(x+.2+(i*.83+Math.sin(i*5)*.3+.3)%(w-.4),y+.2+(i*.57+Math.sin(i*3)*.3+.3)%(d-.4)); c.fillStyle=['#fbf7ea','#f3d873','#e9a9c0'][i%3]; c.beginPath(); c.arc(a,b,1.3+(i%4)*.18,0,7); c.fill(); } }
      else if(l.ruine&&g.nutzung==='gewerbe'){ R(x,y,w,d,schnee?'#dfe5e8':'#a3a077'); rau(x,y,w,d,3); }
      else { R(x,y,w,d,schnee?'#e6eaec':g.nutzung==='erholung'?'#8fb95e':'#b7a67c'); rau(x,y,w,d,2); for(const [a,b] of [[x,y],[x+w,y],[x+w,y+d],[x,y+d]]) L([[a,b,0],[a,b,.4]],'#e4553f',3); L([[x,y],[x+w,y],[x+w,y+d],[x,y+d],[x,y]],'#fff',1.6,[6,6]); } }
    // See
    E(SEE.x,SEE.y,SEE.rx+.6,SEE.ry+.6,schnee?'#d5dfe4':'#7d9a4c'); E(SEE.x,SEE.y,SEE.rx+.36,SEE.ry+.36,schnee?'#dbe4e8':'#d3bd84'); E(SEE.x,SEE.y,SEE.rx+.36,SEE.ry+.36,kornMuster()); E(SEE.x,SEE.y,SEE.rx+.06,SEE.ry+.06,schnee?'#cfe0e8':'#a8b98c');
    { const [a,b]=pt(SEE.x,SEE.y), g=c.createLinearGradient(a-190,b-90,a+190,b+100); if(schnee){ g.addColorStop(0,'#cfe3ec'); g.addColorStop(1,'#a9cbdb'); } else { g.addColorStop(0,'#8cc3cf'); g.addColorStop(.45,'#4f9ab5'); g.addColorStop(1,'#2f7396'); } E(SEE.x,SEE.y,SEE.rx,SEE.ry,g); for(let i=0;i<12;i++){ const q=.95-i*.055; E(SEE.x+.2*(1-q),SEE.y+.15*(1-q),SEE.rx*q,SEE.ry*q,schnee?'rgba(255,255,255,.035)':'rgba(20,74,112,.042)'); } }
    { const z=H.zufall(4); for(let i=0;i<58;i++){ const w=2.5+z()*3.6, q=1.02+z()*.05, x=SEE.x+Math.cos(w)*SEE.rx*q, y=SEE.y+Math.sin(w)*SEE.ry*q, [a,b]=pt(x,y); if(z()<.25) continue; for(let k=0;k<4;k++){ const h=9+z()*9, n=(z()-.5)*4; c.strokeStyle=schnee?'#a99a78':['#6d8a3c','#86a04a','#5c7736'][k%3]; c.lineWidth=1.3; c.beginPath(); c.moveTo(a+k*2-3,b+2); c.quadraticCurveTo(a+k*2-3,b-h*.6,a+k*2-3+n,b-h); c.stroke(); if(k===1){ c.strokeStyle='#6b4a30'; c.lineWidth=2.2; c.beginPath(); c.moveTo(a-1+n*.8,b-h+1); c.lineTo(a-1+n,b-h-3); c.stroke(); } } } }
    // Wege zu den Häusern
    const weg=schnee?'#dcd9d3':'#c2a878', bau=[...FEST,...NEU.filter(n=>s.e>=n[0]).map(n=>P(n[1],n[2],1.6,1.5))]; for(const o of bau){ const m=o.x+o.w*.5; if(o.id==='hof'||o.id==='horst'||o.y>16) continue; o.y<11?R(m-.14,o.y+o.d,.3,11-o.y-o.d,weg):R(o.x-.42,11.9,.28,o.d+1.2,weg); }
    R(2.4,19.3,9,.4,weg); R(16.900,5.4,.36,5.700,weg);
    // Straßen
    const neu=s.gebaut.strasse, rand=neu?(schnee?'#eef2f4':'#d9d2c4'):(schnee?'#d9d3ca':'#8f7a4e'), str=neu?(schnee?'#a3a9b2':'#6f7480'):(schnee?'#cdbfae':'#b39870');
    R(-60,10.93,140,1.14,rand); R(10.930,5.600,1.14,60,rand); R(-60,11.05,140,.9,str); R(11.05,5.7,.9,60,str); rau(-30,10.95,84,1.1,neu?1:3); rau(10.95,5.6,1.1,5.35,neu?1:3); rau(10.95,12.05,1.1,32,neu?1:3);
    if(!neu) for(const o of [11.28,11.72]){ for(const [b,al] of [[9,'22'],[5,'33']]){ L([[-60,o],[11.05,o]],'#6e5638'+al,b); L([[11.95,o],[80,o]],'#6e5638'+al,b); L([[o,12],[o,60]],'#6e5638'+al,b); L([[o,5.7],[o,11]],'#6e5638'+al,b); } }
    if(!schnee){ const q=saeume(); [dunkel(GRAS[zeit],.16),GRAS[zeit],hell(GRAS[zeit],.14)].forEach((cc,i)=>{ if(neu&&i) return; c.fillStyle=cc; c.fill(q[i]); }); }
    if(neu){ for(const [a,b] of [[-60,10.9],[12.1,80]]) L([[a,11.5],[b,11.5]],'#fff',1.8,[11,11]); L([[11.5,12.1],[11.5,60]],'#fff',1.8,[11,11]); for(let i=0;i<4;i++) R(10.35,11.1+i*.22,.4,.12,'#fff'); }
    else for(const [x,y,g] of [[9,11.4,1.2],[13.9,11.6,1.5],[17.3,11.4,1],[5.2,11.6,1.3],[20.4,11.55,1.4],[11.45,14.6,1.2],[11.55,18.4,1.4],[1.2,11.4,1],[24,11.5,1.1]]){ const [a,b]=pt(x,y); const k=(rx,ry,cc,v)=>{ c.fillStyle=cc; c.beginPath(); for(let i=0;i<=14;i++){ const w=i/14*6.283, q=1+.13*Math.sin(w*3+x)+.08*Math.sin(w*5+y*3); c.lineTo(a+Math.cos(w)*rx*g*q,b+v+Math.sin(w)*ry*g*q); } c.fill(); }; k(14,6.4,'rgba(84,62,38,.4)',0); k(11.5,5,'#7d6242',.4); k(9.6,3.9,schnee?'#b4cddb':'#7f9aa3',.9); k(5,1.5,schnee?'#e4f0f6':'#b9cdd0',-.3); }
    if(s.gebaut.rad){ const b=s.gebaut.rad==='baeckerei', [x,w]=b?[-60,73.9]:[15.5,65]; R(x,10.5,w,.36,schnee?'#e2b7ab':'#d9785f'); L([[x,10.68],[x+w,10.68]],'#fff',1.4,[6,8]); }
    if(flur) maleFlur(s);
    // Kirchhof
    if(!schnee) for(const [x,y] of [[9.4,7],[9.4,7.7],[9.4,8.4]]){ R(x,y,.35,.4,'#7fb554'); }
  }
  function wellen(schnee) {
    if(!schnee) for(let i=0;i<9;i++){ const x=SEE.x-3+((i*1.7)%6), y=SEE.y-1.7+((i*.83)%3.3), t=Math.sin(uhr*.9+i*1.9); if(!imSee(x,y,-.7)) continue; const [a,b]=pt(x,y); c.strokeStyle=`rgba(255,255,255,${.28+.25*t})`; c.lineWidth=1.8; c.beginPath(); c.moveTo(a-9-t*2,b); c.quadraticCurveTo(a-4,b-3,a,b); c.quadraticCurveTo(a+4,b+3,a+9+t*2,b); c.stroke(); }
  }
  // Der Boden ändert sich selten: einmal malen, beim Verschieben nur weiterrücken. Beim Zoomen wird direkt gemalt
  const RAND=70; let grund=null, grundKey='';
  function boden(s,zeit) {
    const key=[zeit,zoom,dpr,B,Hh,flur,Object.keys(s.gebaut),s.gebaut.rad,NEU.filter(n=>s.e>=n[0]).length,Object.keys(s.geb),!!s.ausbau.filiale,s.flags.billi,s.flags.hotel,LAND.map(l=>{ const g=s.land[l.id]; return g.von[0]+g.von[1]+g.nutzung+(g.bau||''); }),s.pbau.map(b=>b.land),s.bau.filter(b=>b.art==='land').map(b=>b.id)].join();
    if(key!==grundKey){ grundKey=key; grund=null; gelaende(s,zeit); return; }
    if(!grund||Math.abs(kx-grund.x)*zoom>RAND||Math.abs(ky-grund.y)*zoom>RAND){ const k=grund?.k||leinwand(), w=Math.round((B+2*RAND)*dpr), h=Math.round((Hh+2*RAND)*dpr); if(k.width!==w||k.height!==h){ k.width=w; k.height=h; } const haupt=c; c=k.getContext('2d',{alpha:false}); c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(B/2+RAND-kx*zoom),dpr*(Hh/2+RAND-ky*zoom)); try { gelaende(s,zeit); } finally { c=haupt; } grund={ k,x:kx,y:ky }; }
    c.setTransform(1,0,0,1,0,0); c.drawImage(grund.k,Math.round(((grund.x-kx)*zoom-RAND)*dpr),Math.round(((grund.y-ky)*zoom-RAND)*dpr));
  }
  // Verliert das Gerät seinen Grafikspeicher (etwa im Hintergrund), wird alles neu gemalt
  let geheilt=0; const vergiss=()=>{ geheilt++; cache.clear(); muster={}; grund=null; grundKey=''; licht=null; H.vergiss(); };
  function leinwand() { const k=document.createElement('canvas'); k.addEventListener('contextlost',vergiss); k.addEventListener('contextrestored',vergiss); return k; }
  // --- Flurplan: wem gehört was, wofür ist es da ---
  let flur=null, licht=null;
  let wahl=null;
  const FARBE={ besitz:{ gemeinde:'#3f7fd8', radtke:'#86bd2e', kirche:'#9a62c4', privat:'#f0a030', landesforst:'#1f7a62', du:'#dc4a38' }, nutzung:{ wohnen:'#ef7f72', gewerbe:'#6f7f9f', erholung:'#b07fd6', acker:'#d9a04a', wiese:'#9bdc62', wald:'#2f8a50', strasse:'#c9ccd2', wasser:'#4aa5d8' } };
  const geaendert=(s,l)=>{ const g=s.land[l.id]; return !!g.bau||g.nutzung!==l.nutzung||s.pbau.some(b=>b.land===l.id)||s.bau.some(b=>b.art==='land'&&b.id===l.id); };
  // Eigentümer und Nutzung eines Flurstücks
  function amt(s,q) {
    const id=q.id; if(q.art==='strasse') return ['gemeinde','strasse']; if(q.art==='see') return ['gemeinde','wasser']; if(q.art==='land') return [s.land[id].von,s.land[id].nutzung]; if(q.art==='anger') return ['gemeinde','erholung']; if(q.art==='neu') return ['privat','wohnen'];
    if(q.art==='privat') return id==='filiale'?[s.ausbau.filiale?'du':'privat','gewerbe']:['privat',id==='billi'&&!s.flags.billi||id==='hotel'&&!s.flags.hotel?'wiese':'gewerbe'];
    if(q.art==='ort') return ['gemeinde',['gewerbe','cowork','gruender','waerme','wind','hofladen','markt','lade'].includes(id)?'gewerbe':'erholung'];
    return [id==='gemeinde'||(id==='h1'&&s.geb.wohnA)||(id==='h3'&&s.geb.wohnB)?'gemeinde':id==='baeckerei'?'du':id==='kirche'?'kirche':['hof','horst'].includes(id)?'radtke':'privat',['baeckerei','gasthaus','hof'].includes(id)?'gewerbe':['kirche','gemeinde'].includes(id)?'erholung':'wohnen'];
  }
  function maleFlur(s) {
    const [X,Y,W,T]=Flur.gebiet, i=flur==='besitz'?0:1, weg=p=>p.forEach((q,k)=>{ const [a,b]=pt(...q); k?c.lineTo(a,b):c.moveTo(a,b); });
    // je Farbe ein einziger Pfad, damit zwischen den Teilen keine Fugen bleiben
    const nach={}; for(const q of Flur.stuecke) (nach[amt(s,q)[i]]??=[]).push(...q.r); c.globalAlpha=.78; for(const f in nach){ c.fillStyle=FARBE[flur][f]; c.beginPath(); for(const [x,y,w,d] of nach[f]){ weg([[x,y],[x+w,y],[x+w,y+d],[x,y+d]]); c.closePath(); } c.fill(); } c.globalAlpha=1;
    c.beginPath(); for(const [x,y,u,v] of Flur.linien) weg([[x,y],[u,v]]); c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=Math.min(2.4,1.1/zoom); c.stroke();
    // außerhalb der Gemeinde: abgedunkelt
    const [l,o]=welt(-RAND-5,-RAND-5),[re,u]=welt(B+RAND+5,Hh+RAND+5); c.beginPath(); c.rect(l,o,re-l,u-o); weg([[X,Y],[X+W,Y],[X+W,Y+T],[X,Y+T]]); c.closePath(); c.fillStyle='rgba(38,34,48,.5)'; c.fill('evenodd'); L([[X,Y],[X+W,Y],[X+W,Y+T],[X,Y+T],[X,Y]],'#fff',3/zoom,[12/zoom,7/zoom]);
  }
  function maleNummern(s) {
    c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; for(const q of Flur.stuecke){ const g=q.gross??=q.r.reduce((a,b)=>a[2]*a[3]>=b[2]*b[3]?a:b), [x,y]=schirm(g[0]+g[2]/2,g[1]+g[3]/2); if(q.nr===wahl){ const e={}; c.beginPath(); for(const [a,b,w,d] of q.r){ [[a,b],[a+w,b],[a+w,b+d],[a,b+d]].forEach((p,k)=>{ const v=schirm(...p); k?c.lineTo(...v):c.moveTo(...v); }); c.closePath(); } c.fillStyle='rgba(255,226,90,.55)'; c.fill(); if(q.r.length===1){ c.strokeStyle='#fff'; c.lineWidth=4; c.stroke(); } }
      if(x<-60||y<-30||x>B+60||y>Hh+30) continue; const b=Math.min(g[2],g[3])*HX*2*zoom, name=q.art==='land'&&Gemeinde.land.find(l=>l.id===q.id).name; if(b<26) continue; c.font=`700 ${b<44?11:13}px Asap, sans-serif`; const mit=name&&b>c.measureText(name).width*1.15, z=(t,yy)=>{ c.strokeStyle='rgba(30,24,30,.75)'; c.lineWidth=3.5; c.strokeText(t,x,yy); c.fillStyle='#fff'; c.fillText(t,x,yy); }; if(mit){ z(name,y-7); c.font='600 12px Asap, sans-serif'; z(q.nr,y+8); } else z(q.nr,y); }
  }
  const stueckBei=(wx,wy)=>Flur.stuecke.find(q=>q.r.some(([x,y,w,d])=>wx>=x&&wx<x+w&&wy>=y&&wy<y+d));
  // Gebäude auf einem Grundstück: Liste aus Bild und Lage
  function bauten(l,bau,a) {
    const o=(b,x,y,w,d,mehr)=>({ ...P(l.x+x,l.y+y,w,d,b),...mehr }), mitte=(b,w,d,mehr)=>[o(b,(l.w-w)/2,Math.max(.15,(l.d-d)/2-.2),w,d,mehr)];
    if(bau==='haeuser'){ const r=[],n=Math.max(2,Math.floor(l.w/2.4)),z=Math.max(1,Math.floor(l.d/2.3)); for(let q=0;q<z;q++) for(let i=0;i<n;i++) r.push(o('h'+((i*2+q*3+l.id.length)%12),.35+i*(l.w-.5)/n,.2+q*(l.d/z),1.6,1.5)); return r; }
    if(bau==='ferien'){ const r=[],n=Math.max(2,Math.floor(l.w/1.85)),z=Math.max(1,Math.floor(l.d/1.6)); for(let q=0;q<z;q++) for(let i=0;i<n;i++) r.push(o('ferien',.2+i*(l.w-.2)/n,.1+q*(l.d/z),1.25,1.05,{ nr:q*n+i })); return r; }
    if(bau==='solarfeld'){ const r=[],n=Math.floor(l.d/.95); for(let q=0;q<n;q++) r.push(o('solarfeld',.3,.35+q*.95,l.w-.5,.45)); r.push(o('schaf',l.w*.3,l.d*.42,.1,.1),o('schaf',l.w*.62,l.d*.6,.1,.1),o('schaf',l.w*.8,l.d*.23,.1,.1)); return r; }
    if(bau==='stall') return [o('stall',.4,.3,3.8,1.5),o('stall',1.2,l.d-2.4,3.8,1.5)]; if(bau==='golf') return [o('golf',.6,.4,6.2,4.6)]; if(bau==='park') return [o('park',.15,.15,l.w-.3,l.d-.3)];
    if(bau==='mietshaus'||bau==='gemeindehaus'||bau==='luxus') return l.w>6?[o(bau,.5,.5,2.8,1.8),o(bau,l.w-3.4,l.d-2.4,2.8,1.8)]:mitte(bau,2.8,1.8);
    if(bau==='heim') return mitte('heim',3.2,1.9); return mitte('halle',3.8,2.2,{ text:a?.schild||'Gewerbe',farbe:a?.farbe });
  }
  const antragVon=id=>Gemeinde.antraege.find(a=>a.id===id);
  function schatten(o,h) { const k=h*.46; for(const [e,al] of [[.16,.05],[.08,.06],[0,.08],[-.07,.07]]) F([[o.x-e,o.y+o.d+e],[o.x+o.w+e*.4,o.y+o.d+e],[o.x+o.w+k+e,o.y+o.d-k+e],[o.x+o.w+k+e,o.y-k-e],[o.x+k-e,o.y-k-e],[o.x-e,o.y-e]],`rgba(26,34,58,${al})`); for(const [e,al] of [[.16,.07],[.08,.12]]) R(o.x-e,o.y-e,o.w+2*e,o.d+2*e,`rgba(32,30,48,${al})`); }

  // --- Was gerade auf der Karte steht ---
  function sammle(s) {
    const key=[Object.entries(s.gebaut).join(),Object.keys(s.ausbau),s.bau.map(b=>b.id+b.back+b.art),NEU.filter(n=>s.e>=n[0]).length,Object.values(s.land).map(l=>l.bau+l.antrag),s.pbau.length,s.flags.billi,s.flags.hotel].join('|'); if(key===listeKey) return liste; listeKey=key;
    const l=[], da=(id,b,o,extra)=>l.push({ ...o,b,id,extra:extra||'' });
    for(const o of FEST) da(o.id,o.b,o,o.id==='baeckerei'?Object.keys(s.ausbau).sort().join():o.id==='gemeinde'?(s.gebaut.solar?'solar':''):'');
    for(const n of NEU) if(s.e>=n[0]) da('neu','h'+(n[0]%12),P(n[1],n[2],1.6,1.5));
    if(!s.gebaut.wache) da('schuppen','schuppen',ORTE.wache); if(!s.gebaut.cowork) da('speicher','speicher',ORTE.cowork);
    if(s.flags.billi) da('billi','billi',P(-9.6,12.9,2.4,1.8)); if(s.flags.hotel) da('hotel','hotel',P(10.2,2.6,2.2,1.7)); if(s.ausbau.filiale) da('filiale','filiale',P(14.4,5.6,1.6,1.3));
    for(const x of LAND){ const g=s.land[x.id]; if(g.bau) for(const o of bauten(x,g.bau,antragVon(g.antrag))) da('land:'+x.id,o.b,o,(o.text||'')+(o.nr??'')); else if(x.ruine&&!s.pbau.some(b=>b.land===x.id)&&!s.bau.some(b=>b.art==='land'&&b.id===x.id)) da('land:'+x.id,'ruine',P(x.x+.8,x.y+.4,2.9,1.4)); }
    for(const id in s.gebaut) if(D[id]) da(id,id,ort(id,s.gebaut[id]));
    for(const o of l) o.tief=o.x+o.w/2+o.y+o.d/2+(o.id==='flutlicht'?.6:o.id==='camping'||o.id==='steg'||o.id==='platz'?-.9:0);
    if(s.gebaut.laternen) for(const [x,y] of [[-2,10.8],[1.6,12.3],[4.3,12.3],[6.6,10.8],[10.7,12.4],[14.9,12.35],[17.3,10.35],[21.2,12.3],[25,10.8],[10.6,16.7],[12.4,20.2],[10.7,23]]) l.push({ x,y,w:.1,d:.1,b:'laterne',id:'laterne',tief:x+y+.1,deko:1 });
    return liste=l;
  }
  D.laterne={ h:1.5, z:m=>m.lampe(0,0) };
  const ort=(id,wo)=>id==='platz'&&wo==='baeckerei'?PLATZ2:ORTE[id];

  // --- Leute und Autos ---
  const STR=[[-6,1],[0,1],[3,1],[6,1],[8.2,1],[13.7,1],[16.2,1],[20.5,1],[24,1],[27,1],[11.5,0,14.5],[11.5,0,17],[11.5,0,20.6],[11.5,0,6.4],[11.5,0,23]];
  const knoten=q=>q[1]?[q[0],11.5]:[11.5,q[2]], waehle=a=>a[Math.floor(Math.random()*a.length)];
  function route(a,b){ const [x,y]=a,[X,Y]=b, qa=Math.abs(y-11.5)<.9, qb=Math.abs(Y-11.5)<.9, w=[]; if(!qa&&Math.abs(x-11.5)>.9) w.push([x,11.5]); else if(!(qa&&qb)&&!(Math.abs(x-11.5)<=.9&&Math.abs(X-11.5)<=.9)) w.push([11.5,11.5]); if(!qb&&Math.abs(X-11.5)>.9){ if(!qa) w.push([11.5,11.5]); w.push([X,11.5]); } w.push(b); return w; }
  const FARBEN=['#e4553f','#3f8fd0','#ffd257','#5fb35a','#f08ac0','#7b5aa6','#f0a03a','#4aa8a0'], HAARE=['#5a3a2a','#c98a45','#2e2a3a','#e6c06a','#b5502e','#9a9aa6'];
  function bevoelkere(s,zeit) {
    const soll=Math.round(Math.min(26,6+(s.e-400)/12+s.t/9+s.k/14)*(zeit==='Winter'?.7:1)*(B<600?.75:1)); while(leute.length<soll){ const a=knoten(waehle(STR)); leute.push({ x:a[0]+Math.random(),y:a[1],ziel:[],o:(Math.random()<.5?-1:1)*(.56+Math.random()*.12),v:.45+Math.random()*.35,kleid:waehle(FARBEN),haar:waehle(HAARE),kind:Math.random()<.25,rad:s.gebaut.rad&&Math.random()<.35,warte:Math.random()*3 }); } if(leute.length>soll+2) leute.length=soll;
    const av=Math.min(5,1+Math.floor(s.w/22)); while(autos.length<av) autos.push({ x:-30-Math.random()*40,r:Math.random()<.5?1:-1,col:waehle(['#e4553f','#4a8fc4','#f2f0ea','#ffd257','#5fb35a']),art:'',v:2+Math.random() });
    const bus=autos.find(a=>a.art==='bus'); if(s.gebaut.bus&&!bus) autos.push({ x:-30,r:1,col:'#2f8f4a',art:'bus',v:1.9 }); const wg=autos.find(a=>a.art==='wagen'); if(s.ausbau.wagen&&!wg) autos.push({ x:14,r:1,col:'#dc4a38',art:'wagen',v:1.7 });
  }
  function geh(p,dt){ if(p.warte>0){ p.warte-=dt; return; } if(!p.ziel.length){ p.ziel=route([p.x,p.y],knoten(waehle(STR))); p.warte=Math.random()<.4?1+Math.random()*4:0; return; } const [X,Y]=p.ziel[0], dx=X-p.x, dy=Y-p.y, d=Math.hypot(dx,dy), v=p.v*(p.rad?2.2:1)*dt; if(d<=v){ p.x=X;p.y=Y;p.ziel.shift(); } else { p.x+=dx/d*v; p.y+=dy/d*v; p.quer=Math.abs(dy)>Math.abs(dx); p.links=(dx-dy)<0; } p.gang=(p.gang||0)+v*9; }
  function mensch(p,g=1) {
    const ox=p.quer?(p.o||0):0, oy=p.quer?0:(p.o||0), [a,b]=pt(p.x+ox,p.y+oy), k=(p.kind?.78:1)*g, still=p.warte>0||p.steht, w=still?0:Math.sin(p.gang||0), hoch=still?Math.sin(uhr*2+p.x)*.3:Math.abs(w)*1.2;
    c.save(); c.translate(a,b); c.scale(k*(p.links?-1:1),k); c.fillStyle='rgba(38,40,80,.2)'; c.beginPath(); c.ellipse(1,0,6,2.8,0,0,7); c.fill();
    if(p.rad){ c.strokeStyle='#3a3340'; c.lineWidth=1.5; for(const x of [-6,6]){ c.beginPath(); c.arc(x,-3.5,3.6,0,7); c.stroke(); } c.strokeStyle='#e4553f'; c.beginPath(); c.moveTo(-6,-3.5); c.lineTo(-1,-9); c.lineTo(5,-9); c.lineTo(6,-3.5); c.stroke(); c.translate(-1,-5); }
    c.strokeStyle='#3f3a4c'; c.lineWidth=2.4; c.lineCap='round'; c.beginPath(); c.moveTo(-1.5,-6); c.lineTo(-1.5-w*2.2,-.6); c.moveTo(1.5,-6); c.lineTo(1.5+w*2.2,-.6); c.stroke(); c.translate(0,-hoch);
    const kl=p.kleid; c.fillStyle=kl; c.beginPath(); c.moveTo(-4.4,-5); c.quadraticCurveTo(-4.4,-14,0,-14); c.quadraticCurveTo(4.4,-14,4.4,-5); c.closePath(); c.fill(); c.fillStyle='rgba(42,35,80,.14)'; c.beginPath(); c.moveTo(1.2,-5); c.lineTo(1.2,-13.8); c.quadraticCurveTo(4.4,-13,4.4,-5); c.fill();
    if(p.frisur==='lang'){ c.fillStyle=p.haar; c.beginPath(); c.roundRect(-5,-18.500,10,9,3.500); c.fill(); }
    c.fillStyle='#f6cfa9'; c.beginPath(); c.arc(0,-17,4.6,0,7); c.fill(); c.fillStyle=p.haar; c.beginPath(); c.arc(0,-17.7,4.9,Math.PI*.96,Math.PI*2.04); c.fill(); if(p.frisur==='dutt'){ c.beginPath(); c.arc(-1,-23,2.3,0,7); c.fill(); }
    c.fillStyle='#33283a'; c.beginPath(); c.arc(.3,-16.2,.75,0,7); c.arc(3,-16.2,.75,0,7); c.fill(); if(p.brille){ c.strokeStyle='#5b3b78'; c.lineWidth=.7; c.beginPath(); c.arc(.2,-16.2,1.6,0,7); c.stroke(); c.beginPath(); c.arc(3.3,-16.2,1.4,0,7); c.stroke(); } if(p.bart){ c.fillStyle=p.haar; c.beginPath(); c.ellipse(1.700,-14.300,2.300,.900,0,0,7); c.fill(); }
    if(p.koch){ c.fillStyle='#fff'; c.beginPath(); c.arc(-2.400,-24,2.900,0,7); c.arc(2.400,-24,2.900,0,7); c.arc(0,-25.500,3.200,0,7); c.fill(); c.fillRect(-4,-23.500,8,3.500); c.fillStyle='#d9382a'; c.fillRect(-1.400,-13.400,3.600,2); } else if(p.hut){ c.fillStyle=p.hut; c.beginPath(); c.arc(0,-19,5,Math.PI,0); c.fill(); c.fillRect(-5,-19.300,11,1.700); }
    c.restore();
  }
  // Autos bremsen für Leute auf der Fahrbahn und halten Abstand, nach ein paar Sekunden rollen sie langsam weiter
  function bremse(a,t) {
    const L=a.art==='bus'?1.35:a.art==='wagen'?1.1:.92, vorn=a.r>0?a.x+L:a.x, y=a.r>0?11.72:11.28, nah=(x,w)=>{ const d=(x-vorn)*a.r; return d>-.25&&d<w; };
    const mensch=[...leute,ich].some(p=>p&&Math.abs(p.y+(p.quer?0:p.o||0)-y)<.34&&nah(p.x+(p.quer?p.o||0:0),1)), stau=autos.some(b=>b!==a&&b.r===a.r&&((b.x-a.x)*a.r>0||(b.x===a.x&&autos.indexOf(b)<autos.indexOf(a)))&&((a.r>0?b.x:b.x+(b.art==='bus'?1.35:b.art==='wagen'?1.1:.92))-vorn)*a.r<.6);
    a.halt=mensch?(a.halt||0)+t:0; const soll=stau?0:mensch?(a.halt>4?.25:0):1; a.tempo=(a.tempo??1)+(soll-(a.tempo??1))*Math.min(1,t*6);
  }
  // Wo steht ein Gebäude der Gemeinde?
  function gebOrt(s,id) { const n=Gemeinde.gebaeude[id]?.ort; return n==='schuppen'?ORTE.wache:n==='speicher'?ORTE.cowork:n?FEST.find(f=>f.id===n):ort(id,s.gebaut[id]); }
  const arbeiter=(x,y,t=0,z=0)=>{ c.save(); c.translate(0,-z*HZ); mensch({ x,y,steht:1,kleid:'#f08a30',haar:'#5a3a2a',hut:'#ffd257',links:Math.sin(uhr*1.2+t)>0 }); c.restore(); };
  // Arbeiten an einem Haus, das stehen bleibt: Gerüst davor, Leute oben und unten
  function geruest(o,zeit,b) { const gh=Math.max(.7,Math.min(1.9,(D[b||o.b]?.h||2)*.5)), g={ ...o,gh }; male(sprite('geruest',g,zeit,null,gh.toFixed(2)),o.x,o.y); const st=Math.max(1,Math.round(gh/.62)); arbeiter(o.x+o.w*.28+Math.sin(uhr*.35)*o.w*.12,o.y+o.d+.22,0,gh/st); arbeiter(o.x+o.w*.8,o.y+o.d+.55,2); }
  const ausschnitt=o=>{ const [a,b]=schirm(o.x+o.w/2,o.y+o.d/2); return a>-260*zoom&&a<B+260*zoom&&b>-140*zoom&&b<Hh+260*zoom; };
  function male(x,X,Y,ab=0) { const [a,b]=pt(X,Y); if(!ab) c.drawImage(x.k,a-x.li,b-x.ob,x.b,x.h); else { const q=x.k.height/x.h, y0=x.h*ab; c.drawImage(x.k,0,y0*q,x.k.width,x.k.height-y0*q,a-x.li,b-x.ob+y0,x.b,x.h-y0); } }
  const HAUSBAU=/^(h\d+|kita|club|wache|arzt|museum|gewerbe|gruender|waerme|hofladen|mietshaus|gemeindehaus|luxus|heim|halle|ferien|stall)$/, WASSER=/^(steg|boote)$/;
  function baustelle(o,anteil,b,zeit,s) {
    if(o.id==='solar'){ const n=Math.min(4,Math.floor(anteil*5)); if(n) male(sprite('solarteil',{ ...o,teile:n },zeit,null,n),o.x,o.y); geruest(o,zeit,'gemeinde'); return; }
    if(o.id==='cowork'){ geruest(o,zeit,'speicher'); return; }
    if(!b){ male(sprite('strassenbau',o,zeit,null),o.x,o.y); arbeiter(o.x+.4,o.y+1); arbeiter(o.x+1.75,o.y+.35,2); return; }
    const fertig=()=>sprite(b,o,zeit,s,'bau'+(o.text||'')+(o.nr??'')), erde=()=>{ F([[o.x-.2,o.y-.2],[o.x+o.w+.25,o.y-.2],[o.x+o.w+.25,o.y+o.d+.6],[o.x-.2,o.y+o.d+.6]],zeit==='Winter'?'#cdbfae':'#a98a62'); rau(o.x-.2,o.y-.2,o.w+.45,o.d+.8,2); };
    if(!WASSER.test(b)) erde();
    if(HAUSBAU.test(b)){ const wh=Math.max(.6,Math.min(1.9,(D[b].h||2)*.48)); if(anteil<.78){ const stufe=Math.min(6,Math.floor(anteil/.78*7)); male(sprite('rohbau',{ ...o,stufe,wh },zeit,null,stufe+'|'+wh.toFixed(2)),o.x,o.y); } else { male(fertig(),o.x,o.y); male(sprite('geruest',{ ...o,gh:wh },zeit,null,wh.toFixed(2)),o.x,o.y); } }
    else if(b==='wind'||b==='turm') male(fertig(),o.x,o.y,Math.max(0,.86-anteil*.86)); else if(anteil>=.45) male(fertig(),o.x,o.y); else if(!WASSER.test(b)&&o.w>1&&o.d>.7) male(sprite('rohbau',{ ...o,stufe:0,wh:1 },zeit,null,'grube'),o.x,o.y);
    if(!o.viele||o.nr===undefined&&!/^h\d/.test(b)){ arbeiter(o.x+o.w*.62,o.y+o.d+.55); if(!WASSER.test(b)) arbeiter(o.x+o.w+.5,o.y+o.d*.5,2); }
  }

  // --- Hauptbild ---
  function zeichne(s,dt,zeit,laeuft) {
    stand=s; uhr+=dt; if(!B) return; if(zielK){ const k=Math.min(1,dt*6); kx+=(zielK[0]-kx)*k; ky+=(zielK[1]-ky)*k; if(zielK[2]) zoom+=(zielK[2]-zoom)*k; if(Math.hypot(zielK[0]-kx,zielK[1]-ky)<.5) zielK=null; }
    bevoelkere(s,zeit); const t=laeuft?dt*Math.min(2,laeuft):0;
    if(t){ leute.forEach(p=>geh(p,t)); autos.forEach(a=>{ bremse(a,t); a.x+=a.v*a.tempo*a.r*t; if(a.x>50||a.x<-28){ a.r*=-1; a.x=Math.max(-28,Math.min(50,a.x)); } }); }
    if(s.ich){ if(!ich||ich.was!==s.ich.was+s.ich.von){ const z=ichZiel(s); ich={ ...LEUTE.ich, x:ich?.x??13.8, y:ich?.y??10.5, v:1.9, o:.58, was:s.ich.was+s.ich.von }; ich.ziel=route([ich.x,ich.y],z); } } else if(!ich) ich={ ...LEUTE.ich,x:13.8,y:10.5,ziel:[],v:1.9,o:.58,was:'' }; else if(ich.was){ ich.ziel=route([ich.x,ich.y],[13.8,10.5]); ich.was=''; }
    if(ich.ziel.length){ ich.steht=0; if(t) geh(ich,t*1.4); } else ich.steht=1;
    c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(B/2-kx*zoom),dpr*(Hh/2-ky*zoom)); boden(s,zeit); c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(B/2-kx*zoom),dpr*(Hh/2-ky*zoom)); if(!flur) wellen(zeit==='Winter');
    const l=sammle(s).filter(ausschnitt), bz=[...s.bau.filter(b=>!b.back&&!b.art).map(b=>({ ...ort(b.id,b.ort),id:b.id,bau:b })),...[...s.pbau.map(b=>[b.land,b]),...s.bau.filter(b=>b.art==='land').map(b=>[b.id,b])].flatMap(([id,b])=>bauten(LAND.find(l=>l.id===id),b.bau,antragVon(b.id)).filter(o=>o.b!=='schaf').map(o=>({ ...o,id:o.b,bau:b,viele:1 })))], rb=s.bau.find(b=>b.back);
    const amBau=new Set(bz.map(b=>b.id)); for(const o of l) if(!D[o.b].flach&&!o.deko) schatten(o,(D[o.b].h||2)*.55);
    const dinge=[]; for(const o of l) if(!((amBau.has('wache')&&o.id==='schuppen'))) dinge.push([o.tief,()=>{ if(flur) c.globalAlpha=.55; male(sprite(o.b,o,zeit,s,o.extra),o.x,o.y); c.globalAlpha=1; }]);
    for(const o of bz){ const q=(s.tag-o.bau.von+(laeuft?teil:0))/(o.bau.bis-o.bau.von); dinge.push([o.x+o.w/2+o.y+o.d/2+(o.id==='flutlicht'?.6:.02),()=>baustelle(o,Math.min(1,q),D[o.id]?o.id:null,zeit,s)]);
       }
    for(const o of [...s.bau.filter(b=>b.art==='sanieren').map(b=>gebOrt(s,b.id)),rb&&FEST[0]]) if(o&&ausschnitt(o)) dinge.push([o.x+o.w/2+o.y+o.d/2+.02,()=>{ if(flur) c.globalAlpha=.55; geruest(o,zeit); c.globalAlpha=1; }]);
    const kahl=LAND.filter(l=>l.natur&&geaendert(s,l)); for(const b of BAEUME) if(!kahl.some(l=>b.x>l.x-.2&&b.x<l.x+l.w+.2&&b.y>l.y-.2&&b.y<l.y+l.d+.3)&&ausschnitt({x:b.x,y:b.y,w:0,d:0})) dinge.push([b.x+b.y,()=>{ const [a,q]=pt(b.x,b.y), x=BAUMBILD(b.art,zeit,1+Math.floor(Math.abs(b.x*7+b.y*3))%4), g=b.g, w=Math.sin(uhr*.8+b.x)*.012; c.save(); if(flur) c.globalAlpha=.32; c.translate(a,q); for(const [q,al] of [[1.12,.07],[.92,.09],[.66,.1]]){ c.fillStyle=`rgba(26,34,58,${al})`; c.beginPath(); c.ellipse(11*g,-2*g,19*g*q,7.5*g*q,-.12,0,7); c.fill(); } c.transform(g,0,w,g,0,0); c.drawImage(x.k,-x.li,-x.ob,x.b,x.h); c.restore(); }]);
    if(baueModus) for(const p of baueModus){ const o=ort(p.id,p.wo); if(p.zu||!D[p.id]) continue; dinge.push([o.x+o.w/2+o.y+o.d/2+.3,()=>{ F([[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.d],[o.x,o.y+o.d]],p.wahl?'rgba(255,214,87,.75)':'rgba(255,255,255,.42)'); c.globalAlpha=p.wahl?.92:.6; male(sprite(p.id,o,zeit,s,'geist'),o.x,o.y); c.globalAlpha=1; }]); }
    for(const [id,f] of Object.entries(LEUTE)) if(id!=='ich'){ const z=tuer(HEIM[id]); dinge.push([z[0]+z[1],()=>mensch({ ...f,x:z[0],y:z[1],steht:1 },1.15)]); }
    for(const p of leute) dinge.push([p.x+p.y+(p.quer?p.o:p.o),()=>mensch(p)]); dinge.push([ich.x+ich.y+.1,()=>mensch(ich,1.25)]);
    for(const a of autos) dinge.push([a.x+.4+(a.r>0?11.7:11.3),()=>{ c.save(); c.translate(...pt(a.x,a.r>0?11.52:11.08)); H.maler(c,zeit).auto(0,0,0,a.col,a.art,a.r); c.restore(); }]);
    if(s.fund){ const [x,y]=FUND[s.fund.ort]; dinge.push([x+y,()=>fund(s.fund.id,x,y)]); }
    dinge.sort((a,b)=>a[0]-b[0]); for(const d of dinge) d[1]();
    // Rauch, Windrad, Schnee
    const rauch=(x,y,z,g=1)=>{ for(let i=0;i<4;i++){ const t2=(uhr*.28+i/4)%1,[a,b]=pt(x,y,z+t2*1.5); c.fillStyle=`rgba(255,255,255,${.5*(1-t2)})`; c.beginPath(); c.arc(a+t2*13,b,(3+t2*7)*g,0,7); c.fill(); } };
    rauch(14.55,9,2.5,1.15); if(zeit==='Winter'||zeit==='Herbst'){ rauch(17.9,9.1,2.5); rauch(5.4,13.8,1.8,.8); } if(s.gebaut.waerme) rauch(1.05,13.2,3.1,.8);
    if(s.gebaut.wind){ const [a,b]=pt(ORTE.wind.x+.3,ORTE.wind.y+.3,4.6); c.save(); c.translate(a,b); c.fillStyle='#fff'; c.strokeStyle='#b4c0cc'; c.lineWidth=.8; for(let i=0;i<3;i++){ c.save(); c.scale(.9,1); c.rotate(uhr*1.1+i*Math.PI*2/3); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(7,-16,1.500,-62); c.quadraticCurveTo(-3,-20,0,0); c.fill(); c.stroke(); c.restore(); } c.beginPath(); c.arc(0,0,4,0,7); c.fill(); c.stroke(); c.restore(); }
    c.setTransform(dpr,0,0,dpr,0,0); if(flur){ maleNummern(s); return; }
    { const key=zeit+B+'x'+Hh; if(!licht||licht.key!==key){ const a=c.createLinearGradient(0,0,B*.8,Hh), b=c.createRadialGradient(B/2,Hh/2,Math.min(B,Hh)*.45,B/2,Hh/2,Math.hypot(B,Hh)*.56), w={Sommer:'255,226,150',Herbst:'255,196,120',Winter:'210,228,255','Frühjahr':'255,240,190'}[zeit]; a.addColorStop(0,`rgba(${w},.2)`); a.addColorStop(.55,`rgba(${w},0)`); a.addColorStop(1,'rgba(40,40,90,.1)'); b.addColorStop(0,'rgba(20,24,50,0)'); b.addColorStop(1,'rgba(20,24,50,.2)'); licht={ key,a,b }; } c.fillStyle=licht.a; c.fillRect(0,0,B,Hh); c.fillStyle=licht.b; c.fillRect(0,0,B,Hh); } if(zeit==='Winter'&&!ruhig){ c.fillStyle='#fff'; for(let i=0;i<70;i++){ const x=((i*97.3+uhr*(10+i%5*4)-kx*zoom*.4)%B+B)%B, y=((i*61.7+uhr*(26+i%7*6)-ky*zoom*.4)%Hh+Hh)%Hh; c.globalAlpha=.85; c.beginPath(); c.arc(x,y,1+i%3*.7,0,7); c.fill(); } c.globalAlpha=1; }
    if(zeit==='Herbst'&&!ruhig){ for(let i=0;i<14;i++){ const x=((i*131+uhr*(22+i%4*5))%B+B)%B,y=((i*83+uhr*(20+i%5*5))%Hh+Hh)%Hh; c.save(); c.translate(x,y); c.rotate(uhr+i); c.fillStyle=['#e09a35','#cf6f2e','#d9b440'][i%3]; c.beginPath(); c.ellipse(0,0,4,2,0,0,7); c.fill(); c.restore(); } }
  }
  const ruhig=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches; let teil=0;
  function fund(id,x,y) { const [a,b]=pt(x,y), h=Math.abs(Math.sin(uhr*3))*2.5; c.save(); c.translate(a,b); c.fillStyle='rgba(255,226,120,.55)'; c.beginPath(); c.ellipse(0,0,15+h,7.500+h/2,0,0,7); c.fill(); c.translate(0,-h); c.scale(1.35,1.35); const e=(X,Y,r,q,col)=>{ c.fillStyle=col; c.beginPath(); c.ellipse(X,Y,r,q,0,0,7); c.fill(); };
    if(id==='huhn'){ e(0,-5,5.5,4.4,'#fff'); e(4.5,-10,2.6,2.6,'#fff'); e(4.5,-13,1.5,1.4,'#d9382a'); e(7.4,-9.7,1.5,.9,'#f0a03a'); e(5.2,-10.4,.6,.6,'#222'); c.fillStyle='#f0a03a'; c.fillRect(-1.5,-1.5,1,2); c.fillRect(1.200,-1.500,1,2); }
    else if(id==='katze'){ e(0,-4,5.5,3.6,'#e39a4a'); e(5,-8,3.1,2.9,'#e39a4a'); c.beginPath(); c.moveTo(2.4,-9); c.lineTo(3,-13); c.lineTo(5,-10.5); c.lineTo(7,-13); c.lineTo(7.8,-9); c.fill(); e(4.2,-8.3,.6,.7,'#222'); e(6.5,-8.3,.6,.7,'#222'); c.strokeStyle='#e39a4a'; c.lineWidth=2; c.beginPath(); c.moveTo(-5,-4); c.quadraticCurveTo(-10,-8,-7,-12); c.stroke(); }
    else if(id==='ball'){ e(0,-5,5,5,'#fff'); e(0,-5,1.8,1.8,'#333'); for(let i=0;i<5;i++) e(Math.cos(i*1.257)*4,-5+Math.sin(i*1.257)*4,.9,.9,'#333'); }
    else if(id==='muell'){ e(0,-5,5.5,5.5,'#5a6472'); c.fillStyle='#5a6472'; c.fillRect(-1.5,-13,3,4); e(-2,-7,1.4,2.2,'#8894a0'); }
    else if(id==='geld'){ e(-1,-3,5,3,'#d9a02f'); e(-1,-4.2,5,3,'#ffd84f'); e(2,-7,5,3,'#d9a02f'); e(2,-8.2,5,3,'#ffd84f'); }
    else { c.strokeStyle='#8a5a30'; c.lineWidth=1.5; c.beginPath(); c.arc(0,-6,5,Math.PI,0); c.stroke(); c.fillStyle='#b9824f'; c.fillRect(-6,-7,12,7); c.fillStyle='#e4553f'; c.fillRect(-6,-7,6,2.5); c.fillStyle='#fff'; c.fillRect(0,-7,6,2.5); }
    c.restore(); }
  const tuer=id=>{ const o=FEST.find(f=>f.id===id)||ORTE[id]; return id==='wache'?[o.x+2.4,o.y+2.25]:[o.x+o.w*.5+(id==='gasthaus'?.55:.45),o.y+o.d+.35]; };
  function ichZiel(s) { const i=s.ich; if(i.was==='besuch') { const t=tuer(HEIM[i.x]); return [t[0]-.45,t[1]+.1]; } if(i.was==='backen') return [13.8,10.4]; if(i.was==='sprechen') return [10.7,11.9]; return [4.8,10.5]; }

  // --- Kamera ---
  const welt=(x,y)=>[(x-B/2)/zoom+kx,(y-Hh/2)/zoom+ky], schirm=(x,y,z=0)=>{ const [a,b]=pt(x,y,z); return [(a-kx)*zoom+B/2,(b-ky)*zoom+Hh/2]; };
  const halte=(x,y)=>flur?[Math.max(-900,Math.min(1300,x)),Math.max(-350,Math.min(1100,y))]:[Math.max(-640,Math.min(960,x)),Math.max(0,Math.min(760,y))];
  let grenze=760; // nach dem Blick auf ein Haus über einer offenen Karte darf die Kamera tiefer stehen
  function klammer() { zoom=Math.max(minZ(),Math.min(maxZ,zoom)); const y=ky; [kx,ky]=halte(kx,ky); if(flur){ grenze=760; return; } if(y>760&&grenze>760) ky=grenze=Math.min(y,grenze); else grenze=760; }
  let fein=2.5; // höchste Zeichenschärfe, sinkt auf langsamen Geräten
  const groeber=()=>{ if(dpr<=1) return; fein=Math.max(1,dpr-.5); groesse(); };
  function groesse() { const r=cv.getBoundingClientRect(); dpr=Math.min(fein,window.devicePixelRatio||1); B=r.width; Hh=r.height; cv.width=Math.round(B*dpr); cv.height=Math.round(Hh*dpr); klammer(); }
  // frei: wie viele Punkte rechts und unten von Karten verdeckt sind
  function zu(x,y,frei={},z) { const zz=z?Math.max(minZ(),Math.min(maxZ,z)):zoom, [a,b]=pt(x,y,.6), k=halte(a,b); zielK=[k[0]+(frei.rechts||0)/2/zz,k[1]+(frei.unten||0)/2/zz,z?zz:0]; grenze=Math.max(760,zielK[1]); if(ruhig){ [kx,ky]=zielK; zoom=zz; zielK=null; } }
  const zuOrt=(id,frei,z,wo)=>{ const o=FEST.find(f=>f.id===id)||ort(id,wo)||FEST[0]; zu(o.x+o.w/2,o.y+o.d/2,frei,z); };
  function anfassen() {
    const f=new Map(); let bewegt=0, ab=null;
    cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); f.set(e.pointerId,[e.clientX,e.clientY]); if(f.size===1) bewegt=0; else { const [p,q]=[...f.values()]; ab=Math.hypot(p[0]-q[0],p[1]-q[1]); bewegt=99; } zielK=null; });
    cv.addEventListener('pointermove',e=>{ const v=f.get(e.pointerId); if(!v) return; const dx=e.clientX-v[0], dy=e.clientY-v[1]; bewegt+=Math.abs(dx)+Math.abs(dy); f.set(e.pointerId,[e.clientX,e.clientY]); if(f.size===1){ if(bewegt>7){ kx-=dx/zoom; ky-=dy/zoom; } } else if(f.size===2){ const [p,q]=[...f.values()], n=Math.hypot(p[0]-q[0],p[1]-q[1]); kx-=dx/zoom/2; ky-=dy/zoom/2; naeher(n/ab,(p[0]+q[0])/2,(p[1]+q[1])/2); ab=n; } klammer(); });
    const los=e=>{ const v=f.get(e.pointerId); f.delete(e.pointerId); if(v&&e.type==='pointerup'&&bewegt<=7&&!f.size){ const r=cv.getBoundingClientRect(); tipp(finde(e.clientX-r.left,e.clientY-r.top)); } }; cv.addEventListener('pointerup',los); cv.addEventListener('pointercancel',los);
    cv.addEventListener('wheel',e=>{ e.preventDefault(); zielK=null; naeher(Math.exp(-e.deltaY*.0012),e.clientX,e.clientY); },{passive:false});
  }
  function naeher(m,x=B/2,y=Hh/2) { const r=cv.getBoundingClientRect(), [a,b]=welt(x-r.left,y-r.top), z=zoom; zoom=Math.max(minZ(),Math.min(maxZ,zoom*m)); kx=a-(a-kx)*z/zoom; ky=b-(b-ky)*z/zoom; klammer(); }
  function finde(x,y) {
    if(!stand) return null; if(stand.fund){ const [a,b]=schirm(...FUND[stand.fund.ort]); if(Math.hypot(a-x,b-10-y)<30) return { art:'fund' }; }
    const drin=(o,h)=>{ const [l]=schirm(o.x,o.y+o.d),[r]=schirm(o.x+o.w,o.y),[,u]=schirm(o.x+o.w,o.y+o.d),[,ob]=schirm(o.x,o.y,h); return x>l-4&&x<r+4&&y>ob&&y<u+6; };
    if(baueModus) for(const p of [...baueModus].reverse()){ const o=ort(p.id,p.wo); if(drin(o,D[p.id]?D[p.id].h*.7:.6)) return { art:'plan',id:p.id }; }
    const b=!flur&&stand.bau.find(b=>!b.back&&!b.art&&drin(ort(b.id,b.ort),1)); if(b) return { art:'baustelle',id:b.id };
    const l=sammle(stand).filter(o=>!o.deko&&drin(o,D[o.b].flach?.3:D[o.b].h*.75)).sort((a,b)=>b.tief-a.tief); if(l[0]&&!flur&&!l[0].id.startsWith('land:')) return { art:'haus',id:l[0].id };
    const [a,q]=welt(x,y), wx=(a/HX+q/HY)/2, wy=(q/HY-a/HX)/2; if(flur){ const q=stueckBei(wx,wy); return q?q.art==='land'?{ art:'land',id:q.id }:{ art:'stueck',id:q.nr }:null; } const g=LAND.find(g=>(!g.natur||geaendert(stand,g))&&wx>g.x&&wx<g.x+g.w&&wy>g.y&&wy<g.y+g.d); return g?{ art:'land',id:g.id }:l[0]?.id.startsWith('land:')?{ art:'land',id:l[0].id.slice(5) }:null;
  }
  function start(el,beiTipp) { cv=el; c=cv.getContext('2d',{alpha:false}); for(const e of ['contextlost','contextrestored']) cv.addEventListener(e,vergiss); let weg=0; document.addEventListener('visibilitychange',()=>{ if(document.hidden) weg=Date.now(); else if(Date.now()-weg>20000) vergiss(); }); tipp=beiTipp; groesse(); zoom=B<600?1:1.25; [kx,ky]=pt(12.8,10.6); addEventListener('resize',groesse); anfassen(); }
  // kleines Bild eines Gebäudes für Karten in der Oberfläche
  function bild(id,s,zeit,wo) { const o=FEST.find(f=>f.id===id)||ort(id,wo); if(!o) return ''; const b=id==='solar'?'gemeinde':D[id]?id:'laterne', x=sprite(b,o,zeit,id==='solar'?{ gebaut:{solar:1},ausbau:{} }:s,'mini'+(id==='baeckerei'?Object.keys(s.ausbau).join():'')); return x.url??=schneide(x.k); }
  function schneide(q) { const W=q.width, T=q.height, p=q.getContext('2d').getImageData(0,0,W,T).data; let l=W,r=0,o=T,u=0; for(let y=0;y<T;y+=2) for(let i=0;i<W;i+=2) if(p[(y*W+i)*4+3]>20){ l=Math.min(l,i); r=Math.max(r,i); o=Math.min(o,y); u=Math.max(u,y); }
    const k=document.createElement('canvas'); k.width=r-l+4; k.height=u-o+4; k.getContext('2d').drawImage(q,2-l,2-o); return k.toDataURL('image/png'); }
  function bildBau(bau,a,zeit) { const o=bauten({ x:0,y:0,w:4,d:3,id:'bild' },bau,a)[0]; return sprite(o.b,o,zeit,{ gebaut:{},ausbau:{} },'mini'+(o.text||'')).url??=schneide(sprite(o.b,o,zeit,null,'mini'+(o.text||'')).k); }
  function bildHaus(b,s,zeit) { if(!D[b]) return ''; const o=FEST.find(f=>f.id===b)||P(0,0,1.6,1.5,b); return sprite(b,o,zeit,s,'mini').url??=schneide(sprite(b,o,zeit,s,'mini').k); }
  function kopf(id) { const q=3, k=document.createElement('canvas'); k.width=k.height=44*q; const alt=c; c=k.getContext('2d'); c.scale(q,q); c.fillStyle={wirtin:'#ffd98a',wehr:'#a9d4f0',sauer:'#dcc8ee',mia:'#ffd0e2',radtke:'#cfe3a8',ich:'#ffe3b8'}[id]; c.fillRect(0,0,44,44); c.translate(22,58); mensch({ ...LEUTE[id],x:0,y:0,steht:1 },2.1); c=alt; return k.toDataURL(); }
  return { verkehr:()=>autos.map(a=>({ x:+a.x.toFixed(1), r:a.r, art:a.art, tempo:+(a.tempo??1).toFixed(2) })), start, zeichne, zu, zuOrt, naeher, schirm, bild, kopf, ORTE, HEIM, FEST, FUND, ort, setzeTeil:t=>{ teil=t; }, setzeBau:l=>{ baueModus=l; }, setzeFlur:x=>{ flur=x; if(!x) klammer(); }, setzeWahl:x=>{ wahl=x; }, amt, stueck:nr=>Flur.stuecke.find(q=>q.nr===nr), stueckVon:id=>Flur.stuecke.find(q=>q.art==='land'&&q.id===id), FARBE, bildBau, bildHaus, gibt:b=>!!D[b], gebOrt:id=>gebOrt(stand,id), zuLand:(id,frei,z)=>{ const l=LAND.find(l=>l.id===id); zu(l.x+l.w/2,l.y+l.d/2,frei,z); }, neu:()=>{ leute=[]; autos=[]; ich=null; listeKey=''; }, groesse, groeber, werte:()=>({ geheilt,dpr,zoom,kx,ky,B,Hh,leute:leute.length,autos:autos.length,bilder:cache.size }) };
})();
