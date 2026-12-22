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
  const GRAS={ Sommer:'#93c65f', Herbst:'#b3b45c', Winter:'#eaf0f3', 'Frühjahr':'#9fd267' };

  let cv,c,dpr=1,B=0,Hh=0,zoom=1,kx=0,ky=0,zielK=null,unten=0,tipp=()=>{},uhr=0,cache=new Map(),leute=[],autos=[],ich=null,muster={},stand=null,treffer=[],baueModus=false,liste=[],listeKey='';
  const minZ=()=>flur?.28:Math.max(.5,Math.min(.75,B/900)), maxZ=2.2;

  // --- Bilder der Gebäude ---
  function sprite(b,o,zeit,s,extra='') {
    const key=b+'|'+zeit+'|'+o.w+'x'+o.d+'|'+extra; let x=cache.get(key); if(x) return x;
    const q=dpr>1.6?2.4:2, h=(D[b].h||2), li=o.d*HX+46, re=o.w*HX+60, ob=h*HZ+34, un=(o.w+o.d)*HY+44, k=document.createElement('canvas'); k.width=(li+re)*q; k.height=(ob+un)*q;
    const kc=k.getContext('2d'); kc.scale(q,q); kc.translate(li,ob); D[b].z(H.maler(kc,zeit),s,o); x={ k,li,ob,b:li+re,h:ob+un }; if(cache.size>220) cache.delete(cache.keys().next().value); cache.set(key,x); return x;
  }
  const BAUMBILD=(art,zeit)=>{ const key='baum'+art+zeit; let x=cache.get(key); if(x) return x; const k=document.createElement('canvas'),q=2.4; k.width=70*q;k.height=84*q; const kc=k.getContext('2d'); kc.scale(q,q); kc.translate(35,70); H.maler(kc,zeit).baum(0,0,1,art); x={k,li:35,ob:70,b:70,h:84}; cache.set(key,x); return x; };

  // --- Bäume, fest verteilt und nie auf einem Bauplatz ---
  let saat=7; const zuf=()=>(saat=(saat*16807)%2147483647)/2147483647;
  const SEE={ x:17.6,y:2.1,rx:4.9,ry:3 }, imSee=(x,y,r=0)=>((x-SEE.x)/(SEE.rx+r))**2+((y-SEE.y)/(SEE.ry+r))**2<1;
  const belegt=(()=>{ const alle=[...Object.values(ORTE),PLATZ2,...FEST,...NEU.map(n=>P(n[1],n[2],1.6,1.5)),P(-9.6,12.9,2.4,1.8),P(10.2,2.6,2.2,1.7),P(14.4,5.6,1.6,1.3)]; return (x,y)=>(y>10.5&&y<12.4)||(x>10.7&&x<12.4&&y>5)||imSee(x,y,.8)||alle.some(o=>x>o.x-.45&&x<o.x+o.w+.55&&y>o.y-.45&&y<o.y+o.d+.75); })();
  const LAND=Gemeinde.land, FELDER=[...LAND.map(l=>[l.x,l.y,l.w,l.d]),[-9,22.8,8.6,6]], imFeld=(x,y)=>FELDER.some(f=>x>f[0]-.3&&x<f[0]+f[2]+.3&&y>f[1]-.3&&y<f[1]+f[3]+.3);
  const BAEUME=[]; for(let i=0;i<1500&&BAEUME.length<300;i++){ const x=-17+zuf()*56, y=-14+zuf()*50, rand=x<-2||x>27||y<5||y>24; if(belegt(x,y)||imFeld(x,y)||(!rand&&zuf()>.3)) continue; if(BAEUME.some(b=>Math.hypot(b.x-x,b.y-y)<(rand?.75:1.15))) continue; BAEUME.push({ x,y,g:.75+zuf()*.5,art:(rand&&zuf()<.55)||zuf()<.12?1:[0,0,2,3][Math.floor(zuf()*4)] }); }

  // --- Gelände ---
  const F=(p,col)=>{ c.beginPath(); for(let i=0;i<p.length;i++){ const [a,b]=pt(p[i][0],p[i][1]); i?c.lineTo(a,b):c.moveTo(a,b); } c.closePath(); c.fillStyle=col; c.fill(); };
  const R=(x,y,w,d,col)=>F([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],col);
  const L=(p,col,b,strich)=>{ c.beginPath(); p.forEach((q,i)=>{const [a,d]=pt(q[0],q[1],q[2]||0); i?c.lineTo(a,d):c.moveTo(a,d);}); c.strokeStyle=col; c.lineWidth=b; if(strich) c.setLineDash(strich); c.stroke(); c.setLineDash([]); };
  const E=(x,y,rx,ry,col)=>{ c.beginPath(); for(let i=0;i<=48;i++){ const w=i/24*Math.PI, r=1+.05*Math.sin(w*3+1)+.03*Math.sin(w*5); const [a,b]=pt(x+Math.cos(w)*rx*r,y+Math.sin(w)*ry*r); i?c.lineTo(a,b):c.moveTo(a,b); } c.closePath(); c.fillStyle=col; c.fill(); };
  function grasMuster(zeit) {
    if(muster[zeit]) return muster[zeit]; const k=document.createElement('canvas'); k.width=k.height=256; const m=k.getContext('2d'), g=GRAS[zeit]; m.fillStyle=g; m.fillRect(0,0,256,256); let z=5; const r=()=>(z=(z*16807)%2147483647)/2147483647;
    for(let i=0;i<9;i++){ const x=30+r()*196,y=30+r()*196,q=m.createRadialGradient(x,y,0,x,y,30); q.addColorStop(0,(i%2?hell(g,.16):dunkel(g,.045))); q.addColorStop(1,g+'00'); m.fillStyle=q; m.fillRect(0,0,256,256); }
    for(let i=0;i<110;i++){ const x=4+r()*248,y=6+r()*246; m.strokeStyle=zeit==='Winter'?'#d3dfe6':dunkel(g,.14); m.lineWidth=1; m.beginPath(); m.moveTo(x-1.500,y-3); m.lineTo(x,y); m.lineTo(x+1.500,y-3.500); m.stroke(); }
    if(zeit!=='Winter') for(let i=0;i<(zeit==='Herbst'?8:22);i++){ m.fillStyle=['#fff','#ffe27a','#f4a6bf'][i%3]; m.beginPath(); m.arc(r()*252,r()*252,1.2,0,7); m.fill(); }
    return muster[zeit]=c.createPattern(k,'repeat');
  }
  function gelaende(s,zeit) {
    const [l,o]=welt(0,0),[r,u]=welt(B,Hh), schnee=zeit==='Winter'; c.fillStyle=grasMuster(zeit); c.fillRect(l,o,r-l,u-o);
    const feld=(x,y,w,d,art)=>{ const col=schnee?'#dfe8ec':{ raps:zeit==='Frühjahr'?'#f6d93e':'#a9c25a', korn:zeit==='Sommer'?'#ecc65a':zeit==='Herbst'?'#cfae72':'#a8c95c', acker:'#b98d62', gemuese:'#a87f58' }[art]; R(x,y,w,d,col); const n=Math.round(d/.4); for(let i=1;i<n;i++) L([[x+.1,y+i*d/n],[x+w-.1,y+i*d/n]],art==='gemuese'&&!schnee?'#6fae4a':dunkel(col,.12),art==='gemuese'?4:1.6,art==='gemuese'?[3,5]:null); };
    feld(-9,22.8,8.6,6,'korn');
    for(const l of LAND){ const g=s.land[l.id], im=s.pbau.some(b=>b.land===l.id)||s.bau.some(b=>b.art==='land'&&b.id===l.id), {x,y,w,d}=l;
      if(g.bau&&g.bau!=='solarfeld'&&g.bau!=='golf'||im){ R(x,y,w,d,im?(schnee?'#e2d8cc':'#d3b283'):schnee?'#edf2f3':'#a2cf74'); if(!im&&g.bau!=='park'){ L([[x,y+d*.5],[x+w,y+d*.5]],schnee?'#cfd4da':'#d8c9a8',11); } }
      else if(g.bau){ R(x,y,w,d,schnee?'#edf2f3':g.bau==='golf'?'#74bd58':'#9ccc6c'); }
      else if(g.nutzung==='acker'&&l.frucht) feld(x,y,w,d,l.frucht);
      else if(g.nutzung==='wiese') { R(x,y,w,d,schnee?'#f1f5f6':'#a6d673'); if(!schnee) for(let i=0;i<14;i++){ const [a,b]=pt(x+.2+(i*.83)%(w-.4),y+.2+(i*.57)%(d-.4)); c.fillStyle=['#fff','#ffe27a','#f08ac0'][i%3]; c.beginPath(); c.arc(a,b,1.9,0,7); c.fill(); } }
      else { R(x,y,w,d,schnee?'#e6eaec':g.nutzung==='erholung'?'#98d06f':'#cdbb92'); for(const [a,b] of [[x,y],[x+w,y],[x+w,y+d],[x,y+d]]) L([[a,b,0],[a,b,.4]],'#e4553f',3); L([[x,y],[x+w,y],[x+w,y+d],[x,y+d],[x,y]],'#fff',1.6,[6,6]); } }
    // See
    E(SEE.x,SEE.y,SEE.rx+.35,SEE.ry+.35,schnee?'#dbe4e8':'#ecd9a2'); E(SEE.x,SEE.y,SEE.rx,SEE.ry,schnee?'#b9dcea':'#5bb4d8'); E(SEE.x-.1,SEE.y-.1,SEE.rx*.8,SEE.ry*.78,schnee?'#cbe6f0':'#4aa5d0');
    if(!schnee) for(let i=0;i<9;i++){ const x=SEE.x-3+((i*1.7)%6), y=SEE.y-1.7+((i*.83)%3.3), t=Math.sin(uhr*.9+i*1.9); if(!imSee(x,y,-.7)) continue; const [a,b]=pt(x,y); c.strokeStyle=`rgba(255,255,255,${.28+.25*t})`; c.lineWidth=1.8; c.beginPath(); c.moveTo(a-9-t*2,b); c.quadraticCurveTo(a-4,b-3,a,b); c.quadraticCurveTo(a+4,b+3,a+9+t*2,b); c.stroke(); }
    // Wege zu den Häusern
    const weg=schnee?'#dcd9d3':'#dcc597', bau=[...FEST,...NEU.filter(n=>s.e>=n[0]).map(n=>P(n[1],n[2],1.6,1.5))]; for(const o of bau){ const m=o.x+o.w*.5; if(o.id==='hof'||o.id==='horst'||o.y>16) continue; o.y<11?R(m-.14,o.y+o.d,.3,11-o.y-o.d,weg):R(o.x-.42,11.9,.28,o.d+1.2,weg); }
    R(2.4,19.3,9,.4,weg); R(16.900,5.4,.36,5.700,weg);
    // Straßen
    const neu=s.gebaut.strasse, rand=neu?(schnee?'#eef2f4':'#d9d2c4'):(schnee?'#d9d3ca':'#b99867'), str=neu?(schnee?'#a9b0ba':'#7f8794'):(schnee?'#cdbfae':'#c9a875');
    R(-60,10.93,140,1.14,rand); R(10.930,5.600,1.14,60,rand); R(-60,11.05,140,.9,str); R(11.05,5.7,.9,60,str);
    if(neu){ for(const [a,b] of [[-60,10.9],[12.1,80]]) L([[a,11.5],[b,11.5]],'#fff',1.8,[11,11]); L([[11.5,12.1],[11.5,60]],'#fff',1.8,[11,11]); for(let i=0;i<4;i++) R(10.35,11.1+i*.22,.4,.12,'#fff'); }
    else for(const [x,y,g] of [[9,11.4,1.2],[13.9,11.6,1.5],[17.3,11.4,1],[5.2,11.6,1.3],[20.4,11.55,1.4],[11.45,14.6,1.2],[11.55,18.4,1.4],[1.2,11.4,1],[24,11.5,1.1]]){ const [a,b]=pt(x,y); c.fillStyle='#a5845a'; c.beginPath(); c.ellipse(a,b,13*g,6*g,0,0,7); c.fill(); c.fillStyle=schnee?'#bcd8e6':'#8fc0d6'; c.beginPath(); c.ellipse(a,b+.8,9.5*g,3.8*g,0,0,7); c.fill(); }
    if(s.gebaut.rad){ const b=s.gebaut.rad==='baeckerei', [x,w]=b?[-60,73.9]:[15.5,65]; R(x,10.5,w,.36,schnee?'#e2b7ab':'#d9785f'); L([[x,10.68],[x+w,10.68]],'#fff',1.4,[6,8]); }
    if(flur) maleFlur(s);
    // Kirchhof
    if(!schnee) for(const [x,y] of [[9.4,7],[9.4,7.7],[9.4,8.4]]){ R(x,y,.35,.4,'#7fb554'); }
  }
  // --- Flurplan: wem gehört was, wofür ist es da ---
  let flur=null;
  const FARBE={ besitz:{ gemeinde:'#3f7fd8', radtke:'#4f9a3f', kirche:'#9a62c4', privat:'#f0a030', du:'#dc4a38' }, nutzung:{ acker:'#d39a45', wiese:'#86d05a', erholung:'#2fae8c', gewerbe:'#7a88a6', wohnen:'#ef7f72' } };
  function maleFlur(s) {
    const f=FARBE[flur], fl=(o,col,dick)=>{ const p=[[o.x-.12,o.y-.12],[o.x+o.w+.12,o.y-.12],[o.x+o.w+.12,o.y+o.d+.4],[o.x-.12,o.y+o.d+.4]]; c.globalAlpha=.72; F(p,col); c.globalAlpha=1; L([...p,p[0]],dick?'#ffffff':'#ffffffcc',dick?2.6:1.4); };
    if(flur==='besitz') { c.globalAlpha=.4; R(-60,10.93,140,1.14,f.gemeinde); R(10.93,5.6,1.14,60,f.gemeinde); E(SEE.x,SEE.y,SEE.rx,SEE.ry,f.gemeinde); c.globalAlpha=1; }
    for(const o of FEST){ const ge=(o.id==='h1'&&s.geb.wohnA)||(o.id==='h3'&&s.geb.wohnB)||o.id==='gemeinde'; fl(o,flur==='besitz'?f[ge?'gemeinde':o.id==='baeckerei'?'du':o.id==='kirche'?'kirche':['hof','horst'].includes(o.id)?'radtke':'privat']:f[['baeckerei','gasthaus','hof'].includes(o.id)?'gewerbe':['kirche','gemeinde'].includes(o.id)?'erholung':'wohnen']); }
    for(const n of NEU) if(s.e>=n[0]) fl(P(n[1],n[2],1.6,1.5),f[flur==='besitz'?'privat':'wohnen']);
    for(const id of new Set([...Object.keys(s.gebaut),'wache','cowork'])) if(!['strasse','rad','laternen','solar','flutlicht'].includes(id)) fl(ort(id,s.gebaut[id]),f[flur==='besitz'?'gemeinde':['gewerbe','cowork','gruender','waerme','hofladen','markt'].includes(id)?'gewerbe':'erholung']);
    fl(P(-9,22.8,8.6,5.6),f[flur==='besitz'?'radtke':'acker']); for(const l of LAND) fl({ ...l,d:l.d-.28 },f[s.land[l.id][flur==='besitz'?'von':'nutzung']],1);
  }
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
  function schatten(o,h) { const k=h*.42; F([[o.x,o.y+o.d],[o.x+o.w,o.y+o.d],[o.x+o.w+k,o.y+o.d-k],[o.x+o.w+k,o.y-k],[o.x+k,o.y-k],[o.x,o.y]],'rgba(38,40,80,.17)'); }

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
  function geruest(o,zeit) { c.save(); c.translate(...pt(o.x,o.y)); const m=H.maler(c,zeit); for(let i=0;i<=3;i++) m.l([[o.w*i/3,o.d+.2,0],[o.w*i/3,o.d+.2,1.2]],'#c98f4a',1.8); for(const z of [.6,1.2]) m.l([[0,o.d+.2,z],[o.w,o.d+.2,z]],'#dba85f',2.4); c.restore(); mensch({ x:o.x+o.w*.3,y:o.y+o.d+.45,steht:1,kleid:'#f08a30',haar:'#5a3a2a',hut:'#ffd257',links:Math.sin(uhr*1.2)>0 }); }
  const ausschnitt=o=>{ const [a,b]=schirm(o.x+o.w/2,o.y+o.d/2); return a>-260*zoom&&a<B+260*zoom&&b>-140*zoom&&b<Hh+260*zoom; };
  function male(x,X,Y,ab=0) { const [a,b]=pt(X,Y); if(!ab) c.drawImage(x.k,a-x.li,b-x.ob,x.b,x.h); else { const q=x.k.height/x.h, y0=x.h*ab; c.drawImage(x.k,0,y0*q,x.k.width,x.k.height-y0*q,a-x.li,b-x.ob+y0,x.b,x.h-y0); } }
  function baustelle(o,anteil,b,zeit,s) {
    F([[o.x-.15,o.y-.15],[o.x+o.w+.15,o.y-.15],[o.x+o.w+.15,o.y+o.d+.15],[o.x-.15,o.y+o.d+.15]],zeit==='Winter'?'#d8c9b8':'#c69c6d'); const m=H.maler(c,zeit); c.save(); c.translate(...pt(o.x,o.y));
    if(b){ c.restore(); const x=sprite(b,o,zeit,s,'bau'+(o.text||'')+(o.nr??'')); male(x,o.x,o.y,Math.max(0,.86-anteil*.86)); c.save(); c.translate(...pt(o.x,o.y)); }
    const h=(D[b]?.h||1.5)*.72; if(!D[b]?.flach) { for(let i=0;i<=3;i++) m.l([[o.w*i/3,o.d+.12,0],[o.w*i/3,o.d+.12,h]],'#c98f4a',1.8); for(let k=1;k<=2;k++) m.l([[0,o.d+.12,h*k/2],[o.w,o.d+.12,h*k/2]],'#dba85f',2.4); }
    for(let i=0;i<4;i++) m.vorn(o.d+.3,o.w*i/4,.1,o.w/4,.14,i%2?'#fff':'#e4553f'); for(let i=0;i<4;i++) m.seite(o.w+.3,o.d*i/4,.1,o.d/4,.14,i%2?'#eee':'#c84634');
    c.restore();
    if(!o.viele||o.nr===undefined&&!/^h\d/.test(b)) for(const [dx,dy,t] of [[o.w*.25,o.d+.5,0],[o.w+.45,o.d*.5,2]]) mensch({ x:o.x+dx,y:o.y+dy,steht:1,kleid:'#f08a30',haar:'#5a3a2a',hut:'#ffd257',links:Math.sin(uhr*1.2+t)>0 });
  }

  // --- Hauptbild ---
  function zeichne(s,dt,zeit,laeuft) {
    stand=s; uhr+=dt; if(!B) return; if(zielK){ const k=Math.min(1,dt*6); kx+=(zielK[0]-kx)*k; ky+=(zielK[1]-ky)*k; if(zielK[2]) zoom+=(zielK[2]-zoom)*k; if(Math.hypot(zielK[0]-kx,zielK[1]-ky)<.5) zielK=null; }
    bevoelkere(s,zeit); const t=laeuft?dt*Math.min(2,laeuft):0;
    if(t){ leute.forEach(p=>geh(p,t)); autos.forEach(a=>{ bremse(a,t); a.x+=a.v*a.tempo*a.r*t; if(a.x>50||a.x<-28){ a.r*=-1; a.x=Math.max(-28,Math.min(50,a.x)); } }); }
    if(s.ich){ if(!ich||ich.was!==s.ich.was+s.ich.von){ const z=ichZiel(s); ich={ ...LEUTE.ich, x:ich?.x??13.8, y:ich?.y??10.5, v:1.9, o:.58, was:s.ich.was+s.ich.von }; ich.ziel=route([ich.x,ich.y],z); } } else if(!ich) ich={ ...LEUTE.ich,x:13.8,y:10.5,ziel:[],v:1.9,o:.58,was:'' }; else if(ich.was){ ich.ziel=route([ich.x,ich.y],[13.8,10.5]); ich.was=''; }
    if(ich.ziel.length){ ich.steht=0; if(t) geh(ich,t*1.4); } else ich.steht=1;
    c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(B/2-kx*zoom),dpr*(Hh/2-ky*zoom)); gelaende(s,zeit);
    const l=sammle(s).filter(ausschnitt), bz=[...s.bau.filter(b=>!b.back&&!b.art).map(b=>({ ...ort(b.id,b.ort),id:b.id,bau:b })),...[...s.pbau.map(b=>[b.land,b]),...s.bau.filter(b=>b.art==='land').map(b=>[b.id,b])].flatMap(([id,b])=>bauten(LAND.find(l=>l.id===id),b.bau,antragVon(b.id)).filter(o=>o.b!=='schaf').map(o=>({ ...o,id:o.b,bau:b,viele:1 })))], rb=s.bau.find(b=>b.back);
    const amBau=new Set(bz.map(b=>b.id)); for(const o of l) if(!D[o.b].flach&&!o.deko) schatten(o,(D[o.b].h||2)*.55);
    const dinge=[]; for(const o of l) if(!((amBau.has('wache')&&o.id==='schuppen')||(amBau.has('cowork')&&o.id==='speicher'))) dinge.push([o.tief,()=>{ if(flur) c.globalAlpha=.6; male(sprite(o.b,o,zeit,s,o.extra),o.x,o.y); c.globalAlpha=1; }]);
    for(const o of bz){ const q=(s.tag-o.bau.von+(laeuft?teil:0))/(o.bau.bis-o.bau.von); dinge.push([o.x+o.w/2+o.y+o.d/2+(o.id==='flutlicht'?.6:0),()=>baustelle(o,Math.min(1,q),D[o.id]?o.id:null,zeit,s)]);
       }
    for(const b of BAEUME) if(ausschnitt({x:b.x,y:b.y,w:0,d:0})) dinge.push([b.x+b.y,()=>{ const [a,q]=pt(b.x,b.y), x=BAUMBILD(b.art,zeit), g=b.g, w=Math.sin(uhr*.8+b.x)*.012; c.save(); c.translate(a,q); c.fillStyle='rgba(38,40,80,.16)'; c.beginPath(); c.ellipse(10*g,-1,17*g,7*g,0,0,7); c.fill(); c.transform(g,0,w,g,0,0); c.drawImage(x.k,-x.li,-x.ob,x.b,x.h); c.restore(); }]);
    if(baueModus) for(const p of baueModus){ const o=ort(p.id,p.wo); if(p.zu||!D[p.id]) continue; dinge.push([o.x+o.w/2+o.y+o.d/2+.3,()=>{ F([[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.d],[o.x,o.y+o.d]],p.wahl?'rgba(255,214,87,.75)':'rgba(255,255,255,.42)'); c.globalAlpha=p.wahl?.92:.6; male(sprite(p.id,o,zeit,s,'geist'),o.x,o.y); c.globalAlpha=1; }]); }
    for(const [id,f] of Object.entries(LEUTE)) if(id!=='ich'){ const z=tuer(HEIM[id]); dinge.push([z[0]+z[1],()=>mensch({ ...f,x:z[0],y:z[1],steht:1 },1.15)]); }
    for(const p of leute) dinge.push([p.x+p.y+(p.quer?p.o:p.o),()=>mensch(p)]); dinge.push([ich.x+ich.y+.1,()=>mensch(ich,1.25)]);
    for(const a of autos) dinge.push([a.x+.4+(a.r>0?11.7:11.3),()=>{ c.save(); c.translate(...pt(a.x,a.r>0?11.52:11.08)); H.maler(c,zeit).auto(0,0,0,a.col,a.art,a.r); c.restore(); }]);
    if(s.fund){ const [x,y]=FUND[s.fund.ort]; dinge.push([x+y,()=>fund(s.fund.id,x,y)]); }
    dinge.sort((a,b)=>a[0]-b[0]); for(const d of dinge) d[1]();
    for(const b of s.bau.filter(b=>b.art==='sanieren')){ const o=gebOrt(s,b.id); if(o) geruest(o,zeit); }
    if(rb){ const o=FEST[0]; c.save(); c.translate(...pt(o.x,o.y)); const m=H.maler(c,zeit); for(let i=0;i<=3;i++) m.l([[o.w*i/3,o.d+.42,0],[o.w*i/3,o.d+.42,1.3]],'#c98f4a',1.8); m.l([[0,o.d+.42,.65],[o.w,o.d+.42,.65]],'#dba85f',2.4); m.l([[0,o.d+.42,1.3],[o.w,o.d+.42,1.3]],'#dba85f',2.4); c.restore(); }
    // Rauch, Windrad, Schnee
    const rauch=(x,y,z,g=1)=>{ for(let i=0;i<4;i++){ const t2=(uhr*.28+i/4)%1,[a,b]=pt(x,y,z+t2*1.5); c.fillStyle=`rgba(255,255,255,${.5*(1-t2)})`; c.beginPath(); c.arc(a+t2*13,b,(3+t2*7)*g,0,7); c.fill(); } };
    rauch(14.55,9,2.5,1.15); if(zeit==='Winter'||zeit==='Herbst'){ rauch(17.9,9.1,2.5); rauch(5.4,13.8,1.8,.8); } if(s.gebaut.waerme) rauch(1.05,13.2,3.1,.8);
    if(s.gebaut.wind){ const [a,b]=pt(ORTE.wind.x+.3,ORTE.wind.y+.3,4.6); c.save(); c.translate(a,b); c.fillStyle='#fff'; c.strokeStyle='#b4c0cc'; c.lineWidth=.8; for(let i=0;i<3;i++){ c.save(); c.scale(.9,1); c.rotate(uhr*1.1+i*Math.PI*2/3); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(7,-16,1.500,-62); c.quadraticCurveTo(-3,-20,0,0); c.fill(); c.stroke(); c.restore(); } c.beginPath(); c.arc(0,0,4,0,7); c.fill(); c.stroke(); c.restore(); }
    c.setTransform(dpr,0,0,dpr,0,0); if(zeit==='Winter'&&!ruhig){ c.fillStyle='#fff'; for(let i=0;i<70;i++){ const x=((i*97.3+uhr*(10+i%5*4)-kx*zoom*.4)%B+B)%B, y=((i*61.7+uhr*(26+i%7*6)-ky*zoom*.4)%Hh+Hh)%Hh; c.globalAlpha=.85; c.beginPath(); c.arc(x,y,1+i%3*.7,0,7); c.fill(); } c.globalAlpha=1; }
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
  const halte=(x,y)=>[Math.max(-640,Math.min(960,x)),Math.max(0,Math.min(760,y))];
  let grenze=760; // nach dem Blick auf ein Haus über einer offenen Karte darf die Kamera tiefer stehen
  function klammer() { zoom=Math.max(minZ(),Math.min(maxZ,zoom)); const y=ky; [kx,ky]=halte(kx,ky); if(y>760&&grenze>760) ky=grenze=Math.min(y,grenze); else grenze=760; }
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
    const b=stand.bau.find(b=>!b.back&&!b.art&&drin(ort(b.id,b.ort),1)); if(b) return { art:'baustelle',id:b.id };
    const l=sammle(stand).filter(o=>!o.deko&&drin(o,D[o.b].flach?.3:D[o.b].h*.75)).sort((a,b)=>b.tief-a.tief); if(l[0]&&!flur&&!l[0].id.startsWith('land:')) return { art:'haus',id:l[0].id };
    const [a,q]=welt(x,y), wx=(a/HX+q/HY)/2, wy=(q/HY-a/HX)/2, g=LAND.find(g=>wx>g.x&&wx<g.x+g.w&&wy>g.y&&wy<g.y+g.d); return g?{ art:'land',id:g.id }:l[0]?.id.startsWith('land:')?{ art:'land',id:l[0].id.slice(5) }:null;
  }
  function start(el,beiTipp) { cv=el; c=cv.getContext('2d',{alpha:false}); tipp=beiTipp; groesse(); zoom=B<600?1:1.25; [kx,ky]=pt(12.8,10.6); addEventListener('resize',groesse); anfassen(); }
  // kleines Bild eines Gebäudes für Karten in der Oberfläche
  function bild(id,s,zeit,wo) { const o=FEST.find(f=>f.id===id)||ort(id,wo); if(!o) return ''; const b=id==='solar'?'gemeinde':D[id]?id:'laterne', x=sprite(b,o,zeit,id==='solar'?{ gebaut:{solar:1},ausbau:{} }:s,'mini'+(id==='baeckerei'?Object.keys(s.ausbau).join():'')); return x.url??=schneide(x.k); }
  function schneide(q) { const W=q.width, T=q.height, p=q.getContext('2d').getImageData(0,0,W,T).data; let l=W,r=0,o=T,u=0; for(let y=0;y<T;y+=2) for(let i=0;i<W;i+=2) if(p[(y*W+i)*4+3]>20){ l=Math.min(l,i); r=Math.max(r,i); o=Math.min(o,y); u=Math.max(u,y); }
    const k=document.createElement('canvas'); k.width=r-l+4; k.height=u-o+4; k.getContext('2d').drawImage(q,2-l,2-o); return k.toDataURL('image/png'); }
  function bildBau(bau,a,zeit) { const o=bauten({ x:0,y:0,w:4,d:3,id:'bild' },bau,a)[0]; return sprite(o.b,o,zeit,{ gebaut:{},ausbau:{} },'mini'+(o.text||'')).url??=schneide(sprite(o.b,o,zeit,null,'mini'+(o.text||'')).k); }
  function bildHaus(b,s,zeit) { if(!D[b]) return ''; const o=FEST.find(f=>f.id===b)||P(0,0,1.6,1.5,b); return sprite(b,o,zeit,s,'mini').url??=schneide(sprite(b,o,zeit,s,'mini').k); }
  function kopf(id) { const q=3, k=document.createElement('canvas'); k.width=k.height=44*q; const alt=c; c=k.getContext('2d'); c.scale(q,q); c.fillStyle={wirtin:'#ffd98a',wehr:'#a9d4f0',sauer:'#dcc8ee',mia:'#ffd0e2',radtke:'#cfe3a8',ich:'#ffe3b8'}[id]; c.fillRect(0,0,44,44); c.translate(22,58); mensch({ ...LEUTE[id],x:0,y:0,steht:1 },2.1); c=alt; return k.toDataURL(); }
  return { verkehr:()=>autos.map(a=>({ x:+a.x.toFixed(1), r:a.r, art:a.art, tempo:+(a.tempo??1).toFixed(2) })), start, zeichne, zu, zuOrt, naeher, schirm, bild, kopf, ORTE, HEIM, FEST, FUND, ort, setzeTeil:t=>{ teil=t; }, setzeBau:l=>{ baueModus=l; }, setzeFlur:x=>{ flur=x; }, FARBE, bildBau, bildHaus, gibt:b=>!!D[b], gebOrt:id=>gebOrt(stand,id), zuLand:(id,frei,z)=>{ const l=LAND.find(l=>l.id===id); zu(l.x+l.w/2,l.y+l.d/2,frei,z); }, neu:()=>{ leute=[]; autos=[]; ich=null; listeKey=''; }, groesse, groeber, werte:()=>({ dpr,zoom,kx,ky,B,Hh,leute:leute.length,autos:autos.length,bilder:cache.size }) };
})();
