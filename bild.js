// Zeichnet Dorf und Gesichter als SVG
const Bild = (() => {
  const J = { // Farben je Jahreszeit
    Sommer:{a:'#6fc3ea',b:'#fbe7b5',fern:'#9cc7a0',mitte:'#7fb45f',nah:'#5f9a48',feld:'#efc552',laub:'#3f8245',licht:'#5da156',see:'#3b93bd'},
    Herbst:{a:'#8fb6d3',b:'#fbd3a4',fern:'#b9b58a',mitte:'#b19a4e',nah:'#8f8240',feld:'#a8703a',laub:'#c1602a',licht:'#e08a35',see:'#4b87a6'},
    Winter:{a:'#8fa9c9',b:'#f4dcd6',fern:'#c9d6e4',mitte:'#e3ebf3',nah:'#f6f9fc',feld:'#d6e1ec',laub:'#8c97a5',licht:'#dfe8f0',see:'#a9c8da'},
    Frühjahr:{a:'#86cdee',b:'#fdeedd',fern:'#a9d1a4',mitte:'#96c868',nah:'#74b04f',feld:'#dfd95a',laub:'#6fae55',licht:'#f3bccb',see:'#4aa2c8'} };

  const baum=(x,y,g,c)=>`<g transform="translate(${x} ${y}) scale(${g})"><ellipse cx="10" cy="2" rx="30" ry="5" fill="#0002"/><path d="M-4 0L-3-34H4L5 0z" fill="#6a4a35"/><path d="M0-96C26-96 36-74 30-60C40-44 24-26 2-28C-24-24-38-44-28-60C-36-78-20-96 0-96z" fill="${c.laub}"/><path d="M-4-90C12-92 22-78 14-68C20-58 6-50-8-54C-26-54-28-70-20-76C-20-86-12-90-4-90z" fill="${c.licht}" opacity=".85"/></g>`;
  // Haus: x links, y Boden, b Breite, h Wandhöhe
  function haus(x,y,b,h,wand,dach,c,o={}) {
    const d=h*.75, schnee=c.winter?`<path d="M${x-8} ${y-h}L${x+14} ${y-h-d}H${x+b-14}L${x+b+8} ${y-h}q-${b/8} -9 -${b/4} 0t-${b/4} 0t-${b/4} 0t-${b/4} 0z" fill="#fff"/>`:'';
    let f=''; const n=o.fenster||2, w=16;
    for(let i=0;i<n;i++){ const fx=x+(b/(n+1))*(i+1)-w/2; if(o.tuer===i) f+=`<path d="M${fx-1} ${y}V${y-34}H${fx+w+1}V${y}z" fill="${o.tuerfarbe||'#5b3a29'}"/><circle cx="${fx+w-3}" cy="${y-16}" r="1.6" fill="#f3d9a0"/>`; else f+=`<path d="M${fx-2} ${y-h*.72}h${w+4}v22h-${w+4}z" fill="#fff"/><path d="M${fx} ${y-h*.72+2}h${w}v18h-${w}z" fill="${c.winter?'#ffd978':'#35566f'}"/><path d="M${fx+w/2-1} ${y-h*.72+2}h2v18h-2z" fill="#fff"/>`; }
    return `<g>${o.schornstein?`<path d="M${x+b*.7} ${y-h-d-14}h16v40h-16z" fill="#8c3d2c"/><path d="M${x+b*.7+10} ${y-h-d-14}h6v40h-6z" fill="#6f2e21"/>`:''}<path d="M${x} ${y}h${b}l22 5h-${b}z" fill="#0002"/><path d="M${x} ${y-h}h${b}v${h}h-${b}z" fill="${wand}"/><path d="M${x+b*.82} ${y-h}h${b*.18}v${h}h-${b*.18}z" fill="#0001"/><path d="M${x-8} ${y-h}L${x+14} ${y-h-d}H${x+b-14}L${x+b+8} ${y-h}z" fill="${dach}"/><path d="M${x+b*.72} ${y-h}L${x+b*.72-6} ${y-h-d}H${x+b-14}L${x+b+8} ${y-h}z" fill="#0002"/>${schnee}<path d="M${x} ${y-h}h${b}v5h-${b}z" fill="#0002"/>${f}</g>`;
  }
  const schild=(x,y,b,t,g='#fff',i='#17355a')=>`<path d="M${x} ${y}h${b}v18h-${b}z" fill="${g}"/><text x="${x+b/2}" y="${y+13.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${i}" font-family="Asap,sans-serif">${t}</text>`;
  const mensch=(x,y,f,h='#5b3a29',g=1)=>`<g transform="translate(${x} ${y}) scale(${g})"><ellipse cx="3" cy="0" rx="9" ry="2.5" fill="#0002"/><path d="M-4-11h3.500v11h-3.500zM1-11h3.500v11h-3.500z" fill="#2c3a4c"/><path d="M-6-10C-7-24-4-27 0-27S7-24 6-10z" fill="${f}"/><circle cy="-32" r="5.500" fill="#f0c39d"/><path d="M-5.500-32a5.500 5.500 0 0 1 11 0q-5-3-11 0z" fill="${h}"/></g>`;

  function dorf(s,name) {
    const z=name.split(' ')[0], c={...J[z],winter:z==='Winter'}, g=s.gebaut, f=s.flags, an=(x,y)=>x?y:'';
    const viele=Math.min(9, 2+Math.floor(s.t/14)+Math.floor(s.k/20));
    const orte=[[470,398],[640,410],[705,396],[560,416],[820,404],[395,408],[910,392],[330,398],[760,414]], ff=['#c5362b','#2d6fa3','#e2a33a','#7b4f8c','#f4f1e8','#3d7f6b','#d9705a','#35566f','#b8455f'];
    const strasse=g.strasse?'#77797f':'#a5937b';
    return `<svg viewBox="0 0 1200 460" role="img" aria-label="Das Dorf Mürbow im ${name}, ${s.e} Einwohner">
<defs><linearGradient id="h" x2="0" y2="1"><stop stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient><linearGradient id="se" x2="0" y2="1"><stop stop-color="${c.see}"/><stop offset="1" stop-color="${c.a}"/></linearGradient></defs>
<path d="M0 0h1200v330H0z" fill="url(#h)"/>
<circle cx="250" cy="82" r="34" fill="#fff6d8"/>
<g class="wolke" fill="#fff" opacity=".85"><path d="M640 78q8-26 34-18q14-24 40-8q28-6 30 18q22 2 18 18H626q-6-8 14-10z"/><path d="M60 128q6-18 26-12q12-16 30-4q20-4 22 12q14 2 12 12H50q-4-6 10-8z" opacity=".8"/></g>
<path d="M0 232Q180 160 380 214T760 196T1200 220V340H0z" fill="${c.fern}"/>
<path d="M0 262Q240 214 520 254T1200 246V360H0z" fill="${c.mitte}"/>
<path d="M0 268Q120 238 268 250L330 300L0 322z" fill="${c.feld}"/><path d="M40 266L10 318M100 256L88 314M160 250L166 310M216 248L244 306" stroke="#0001" stroke-width="5"/>
${an(g.gewerbe,`<path d="M70 236h92v-34l24 14v-14l24 14v-14l24 14v50H70z" fill="#d9dee3"/><path d="M70 236h164v8H70z" fill="#0002"/><path d="M84 244h26v22H84zM124 244h26v22h-26z" fill="#4c7ea1"/><path d="M212 164h12v44h-12z" fill="#a9584a"/>`)}
${an(f.umgehung,`<path d="M0 256Q300 214 620 240T1200 226" fill="none" stroke="#6f7278" stroke-width="9"/><path d="M0 256Q300 214 620 240T1200 226" fill="none" stroke="#fff" stroke-width="1.500" stroke-dasharray="12 10"/><path d="M420 214h34v16h-34zM456 219h12v11h-12z" fill="#c5362b"/>`)}
<path d="M860 330Q900 274 1010 272T1200 262V372Q1040 384 940 368T860 330z" fill="url(#se)"/><path d="M930 304h70M1050 292h90M1010 334h80M1130 344h50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
${an(f.hotel||s.wahlen.hotel===1,`${haus(1050,272,122,64,'#f7efe2','#35566f',c,{fenster:4})}${schild(1074,222,76,'Seehotel')}`)}
${an(f.hotel,`<path d="M900 282H1200M910 270v22M950 270v22M990 270v22M1030 270v22M1180 270v22" stroke="#5b6570" stroke-width="3"/>`)}
<path d="M0 306Q300 286 600 304T900 344T1200 370V460H0z" fill="${c.nah}"/>
${an(g.steg,`<path d="M938 352l74-34 12 6-72 38z" fill="#b98352"/><path d="M944 356v14M976 340v14M1010 324v14" stroke="#7a5334" stroke-width="4"/>${c.winter?'':mensch(1000,326,'#e2a33a','#2b2b2b',.8)}<path d="M880 356l18-26 18 26z" fill="#c5362b"/><path d="M898 330l6 26h12z" fill="#fff"/>`)}
${an(g.sport,`<path d="M10 336L196 322L262 372L34 392z" fill="${c.winter?'#e6eef5':'#58a044'}"/><path d="M22 340L190 328L246 368L42 386zM106 334L142 377" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M22 350v-22h2l12 24M250 366v-24l-16-10v24" fill="none" stroke="#fff" stroke-width="3"/><circle cx="150" cy="352" r="4" fill="#fff"/>${mensch(120,362,'#c5362b','#2b2b2b',.8)}${mensch(172,358,'#2d6fa3','#c98b3c',.8)}`)}
${baum(38,326,.8,c)}${baum(290,322,.75,c)}${an(!f.billi,baum(1160,400,1,c))}
${haus(300,350,84,44,'#e9d7b4','#a9482f',c)}${an(s.e>=425,haus(208,336,70,40,'#d7e0e2','#8c3d2c',c))}${an(s.e>=450,haus(820,336,66,38,'#f0d2b8','#a9482f',c))}${an(s.e>=480,haus(128,326,64,38,'#f3e4a8','#8c3d2c',c))}
${an(g.club,`${haus(20,306,92,46,'#8f5b46','#5f3b30',c)}${schild(38,268,56,'Club','#f04e7a','#fff')}`)}
${an(g.museum,`${haus(784,352,82,42,'#c96f4a','#7d3a26',c,{fenster:3,tuer:1})}${schild(782,310,86,'Heimatstube')}`)}
<path d="M548 200h44v140h-44z" fill="#efe6d3"/><path d="M578 200h14v140h-14z" fill="#0001"/><path d="M542 202L570 118L598 202z" fill="#5d6b78"/><path d="M570 118L598 202H574z" fill="#0002"/><path d="M570 92v28M562 101h16" stroke="#e2a33a" stroke-width="3.500"/><circle cx="570" cy="226" r="12" fill="#fff"/><path d="M570 218v8l6 4" stroke="#17355a" stroke-width="2.500" fill="none"/>
${haus(588,342,92,62,'#efe6d3','#a9482f',c,{fenster:3})}
${haus(410,362,116,58,'#f5efe0','#a9482f',c,{fenster:3,tuer:1,tuerfarbe:'#c5362b',schornstein:1})}${schild(424,304,88,'Bäckerei','#c5362b','#fff')}
<path d="M416 338h32v-6h-32zM480 338h34v-6h-34z" fill="#e2a33a"/>
${!c.winter&&(s.wahlen.storch===0||s.phase==='ereignis'&&s.ev==='storch')?storch(499,248):''}
<g class="rauch" fill="#fff" opacity=".75">${s.wahlen.storch===0&&!c.winter?'':'<circle cx="502" cy="242" r="8"/><circle cx="511" cy="226" r="11"/><circle cx="523" cy="206" r="14"/>'}</g>
${an(s.ausbau.cafe,`<path d="M396 366l0-34M378 336q18-16 36 0z" stroke="#7a5334" stroke-width="2" fill="#c5362b"/><path d="M384 366h24M388 366v10M404 366v10" stroke="#fff" stroke-width="3"/>`)}
${haus(694,362,112,56,'#dbe3c9','#7d3a26',c,{fenster:3,tuer:1})}${schild(698,306,104,'Goldener Hecht','#e2a33a','#3a2415')}
${g.wache?`${haus(1000,404,122,54,'#f4f1e8','#c5362b',c,{fenster:0})}<path d="M1010 404v-36h46v36zM1064 404v-36h46v36z" fill="#c5362b"/><path d="M1010 378h46M1010 390h46M1064 378h46M1064 390h46" stroke="#8f231b" stroke-width="2"/>${schild(1026,350,70,'Feuerwehr')}`:`<path d="M1010 404v-40l50-16 50 16v40z" fill="#97775a"/><path d="M1010 364l50-16 50 16v6H1010z" fill="#6a4a35"/><path d="M1034 404v-30h50v30z" fill="#6d8fa8"/><path d="M1034 374l50 30" stroke="#54738a" stroke-width="2"/>`}
${s.wahlen.storch===1&&!c.winter?storch(1100,318):''}
<path d="M0 392Q300 372 600 384T1200 414V446Q900 410 600 416T0 426z" fill="${strasse}"/>
${g.strasse?'<path d="M0 409Q300 390 600 400T1200 430" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="22 18"/>':'<ellipse cx="350" cy="397" rx="24" ry="5" fill="#7d6d59"/><ellipse cx="350" cy="398" rx="17" ry="3" fill="#9fc3d6"/><ellipse cx="860" cy="410" rx="16" ry="4" fill="#7d6d59"/><ellipse cx="180" cy="402" rx="13" ry="3.500" fill="#7d6d59"/>'}
${an(g.rad,`<path d="M0 436Q300 422 600 428T1200 456" fill="none" stroke="#c4523f" stroke-width="9"/>${rad(g.rad==='baeckerei'?450:760,430,'#2d6fa3')}${rad(g.rad==='baeckerei'?510:820,432,'#e2a33a')}`)}
${an(f.billi,`<path d="M1122 372h78v-46h-78z" fill="#f4f1e8"/><path d="M1116 330h84v-16h-84z" fill="#f04e7a"/><text x="1126" y="327" font-size="13" font-weight="700" fill="#fff" font-family="Asap,sans-serif">Billi-Markt</text><path d="M1130 372v-26h60v26z" fill="#9fc3d6"/>`)}
${an(g.platz,platz(g.platz==='baeckerei'?486:632,g.platz==='baeckerei'?392:384,c))}
${an(s.ausbau.wagen,`<path d="M330 414v-30h50l16 14v16z" fill="#f3d9a0"/><path d="M330 394h40v-12h-40z" fill="#c5362b"/><path d="M382 388l10 10h-10z" fill="#9fc3d6"/><circle cx="342" cy="415" r="6" fill="#2b2b2b"/><circle cx="384" cy="415" r="6" fill="#2b2b2b"/>`)}
${orte.slice(0,viele).map((o,i)=>mensch(o[0],o[1],ff[i],['#5b3a29','#c98b3c','#2b2b2b','#a9a9a9'][i%4])).join('')}
${an(!f.umgehung&&s.q>8,`<path d="M212 402v-32h64v32zM280 402v-22h14l8 10v12z" fill="#2d6fa3"/><circle cx="226" cy="403" r="6.500" fill="#222"/><circle cx="262" cy="403" r="6.500" fill="#222"/><circle cx="290" cy="403" r="6.500" fill="#222"/>`)}
${c.winter?Array.from({length:46},(_,i)=>`<circle cx="${(i*197)%1200}" cy="${(i*89)%430}" r="${2+i%3}" fill="#fff" opacity=".85"/>`).join(''):''}
</svg>`;
  }
  const rad=(x,y,f)=>`<g transform="translate(${x} ${y})"><circle cx="-11" r="7" fill="none" stroke="#222" stroke-width="2"/><circle cx="11" r="7" fill="none" stroke="#222" stroke-width="2"/><path d="M-11 0l7-11h12l3 11M-4-11l5 11" fill="none" stroke="${f}" stroke-width="2.500"/><path d="M-6-13l4-13 7 3 3 9" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round"/><circle cx="2" cy="-32" r="5" fill="#f0c39d"/></g>`;
  const platz=(x,y,c)=>`<ellipse cx="${x}" cy="${y}" rx="56" ry="11" fill="#d9c9a8"/><ellipse cx="${x}" cy="${y-1}" rx="44" ry="8" fill="#e9dcc0"/>${baum(x,y,.8,c)}<path d="M${x-46} ${y}v-8h22v8M${x+24} ${y}v-8h22v8" fill="none" stroke="#7a5334" stroke-width="3"/>`;
  const storch=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-24 0h48l-7 10h-34z" fill="#7a5334"/><path d="M-3 0v-14M4 0v-14" stroke="#c5362b" stroke-width="2.500"/><path d="M-16-18Q-4-32 12-24L10-14Q-4-10-16-18z" fill="#fff"/><path d="M-20-16Q-8-24 4-18Q-6-10-20-16z" fill="#222"/><path d="M9-22q8-8 4-20" stroke="#fff" stroke-width="5" fill="none"/><circle cx="13" cy="-44" r="4.500" fill="#fff"/><path d="M16-46l18 5-18 1z" fill="#c5362b"/></g>`;

  // Gesichter, Mund und Brauen nach Vertrauen
  function kopf(id,v) {
    const m=v>=60?'M36 66Q48 78 60 66':v>=35?'M38 69Q48 71 58 69':'M37 73Q48 62 59 73', br=v>=35?'M30 44q6-4 12-1M54 43q6-3 12 1':'M30 41l12 4M54 45l12-4';
    const haut={wirtin:'#f2c4a0',wehr:'#e8b18b',sauer:'#f3d2ba',mandy:'#f6cdaf',radtke:'#dfa985'}[id], hg={wirtin:'#e2a33a',wehr:'#5e8fb5',sauer:'#b8a3c9',mandy:'#f04e7a',radtke:'#8fae7a'}[id];
    const hinten={wirtin:'<path d="M20 50C12 18 34 10 48 10S84 18 76 50Q82 62 70 66H26Q14 62 20 50z" fill="#9c3b22"/>',mandy:'<path d="M18 74C10 30 26 10 48 10S86 30 78 74L66 70H30z" fill="#2b2333"/>',sauer:'<circle cx="48" cy="12" r="10" fill="#cfd2d8"/><path d="M22 46C20 22 34 16 48 16S76 22 74 46z" fill="#cfd2d8"/>'}[id]||'';
    const vorn={
      wirtin:'<path d="M24 42C26 22 42 18 52 20C66 20 72 30 72 42C62 38 56 30 52 26C46 36 34 40 24 42z" fill="#b84a2b"/><circle cx="25" cy="62" r="3.500" fill="#fff"/><circle cx="71" cy="62" r="3.500" fill="#fff"/>',
      wehr:'<path d="M20 36C22 12 74 12 76 36z" fill="#c5362b"/><path d="M14 36H82V42H14z" fill="#8f231b"/><path d="M42 20h12v14H42z" fill="#e2a33a"/><path d="M34 62Q48 52 62 62Q48 68 34 62z" fill="#6a4a35"/>',
      sauer:'<path d="M23 40Q34 22 48 26Q62 22 73 40Q60 30 48 32Q36 30 23 40z" fill="#dfe2e7"/><g fill="none" stroke="#5a4a6b" stroke-width="2.500"><circle cx="37" cy="52" r="8.500"/><circle cx="59" cy="52" r="8.500"/><path d="M45.500 52h5"/></g>',
      mandy:'<path d="M22 46C22 22 40 16 50 18C66 18 74 30 74 46C68 40 64 34 62 28C54 40 36 42 22 46z" fill="#3a2f47"/><path d="M60 20q12 6 13 24" stroke="#f04e7a" stroke-width="5" fill="none"/>',
      radtke:'<path d="M20 34Q30 16 50 17Q74 18 78 32L84 38H22z" fill="#5b5f4a"/><path d="M22 34H80v5H22z" fill="#44483a"/><path d="M24 58v8M72 58v8" stroke="#8a8a8a" stroke-width="4"/>'}[id];
    const kleid={wirtin:'#3d7f6b',wehr:'#22344d',sauer:'#7b5d94',mandy:'#1f1f29',radtke:'#6a4a35'}[id];
    return `<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M0 0h96v96H0z" fill="${hg}"/>${hinten}<path d="M12 96C14 82 34 82 40 78H56C62 82 82 82 84 96z" fill="${kleid}"/><path d="M40 70h16v14q-8 6-16 0z" fill="${haut}"/><path d="M40 76q8 6 16 0v4q-8 6-16 0z" fill="#0002"/><path d="M24 46C24 22 72 22 72 46C72 68 62 80 48 80S24 68 24 46z" fill="${haut}"/><circle cx="37" cy="52" r="3.200" fill="#2a2024"/><circle cx="59" cy="52" r="3.200" fill="#2a2024"/><path d="M47 52q-4 9 2 9" stroke="#0004" stroke-width="2" fill="none"/>${vorn}<path d="${br}" stroke="#3a2a22" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="${m}" stroke="#7d2c25" stroke-width="3.200" fill="none" stroke-linecap="round"/></svg>`;
  }
  return { dorf, kopf };
})();
