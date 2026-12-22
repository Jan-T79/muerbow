// Spiellogik ohne Oberfläche. g = Gemeindekasse in 10.000 €, p = Bäckerei in 1.000 €.
const Spiel = (() => {
  const node=typeof module!=='undefined', B = node ? require('./bauwerke.js') : Bauwerke, { gross:EREIGNISSE, post:POST } = node ? require('./ereignisse.js') : Ereignisse;
  const QUARTALE = ['Sommer 2026','Herbst 2026','Winter 2026/27','Frühjahr 2027','Sommer 2027','Herbst 2027','Winter 2027/28','Frühjahr 2028','Sommer 2028','Herbst 2028','Winter 2028/29','Frühjahr 2029'];
  const ABENDE = 4, NACHRICHTEN = 2;
  // Stellschrauben für die Schwierigkeit
  const SCHWER = { grund:3.1, jeQuartal:.35, neid:.6, neidAb:5, vergessenNach:3, vergessen:4, laden:2, stolz:.05, stolzMax:2.2, ignoriert:4, ein:2.6, einW:.035, marge:.88, fix:6.2, sockel:12, vertrauen:.62, entw:.14 };
  // Wer grummelt, wenn jemand anderes viel bekommt
  const NEID = { wirtin:'radtke', radtke:'sauer', sauer:'mia', mia:'sauer', wehr:'wirtin' };
  const LEUTE = {
    wirtin: { name:'Hannelore Pietsch', rolle:'Wirtin vom „Goldenen Hecht“', will:'Gäste, Feste und Leben im Dorf', eifer:'Wird eifersüchtig, wenn die Feuerwehr zu viel bekommt.',
      gut:'Für dich ist bei mir immer ein Tisch frei.', mittel:'Na, mal sehen, was du aus dem Dorf machst.', schlecht:'Wir haben geschlossen. Für dich jedenfalls.' },
    wehr: { name:'Manfred Kulicke', rolle:'Chef der Freiwilligen Feuerwehr', will:'eine ordentliche Wache und Zusammenhalt', eifer:'Gönnt jedem alles, will aber nicht vergessen werden.',
      gut:'Auf dich kann man sich verlassen. Die Kameraden sehen das auch so.', mittel:'Reden können viele. Ich gucke, was gemacht wird.', schlecht:'Wenn es bei dir brennt, komme ich. Aber nur dann.' },
    sauer: { name:'Erika Sauerbier', rolle:'Rentnerin und Admin der Dorfgruppe', will:'billige Schrippen, Ruhe und saubere Kassen', eifer:'Passt genau auf, was Mia und Horst bekommen.',
      gut:'Ich sage ja selten was Gutes. Aber über dich schreibe ich gerade nichts Schlechtes.', mittel:'Ich habe dich im Blick. Dich und deine Bäckerei.', schlecht:'Das habe ich gleich geschrieben, dass das mit dir nichts wird!' },
    mia: { name:'Mia Krause', rolle:'17, macht Videos übers Dorfleben', will:'schnelles Netz und irgendetwas, das abends offen hat', eifer:'Findet, dass Erika immer ihren Willen kriegt.',
      gut:'Okay, Mürbow ist gerade ziemlich cool. Sag keinem, dass ich das gesagt habe.', mittel:'Hier passiert nichts. Also, noch weniger als nichts.', schlecht:'Sobald ich 18 bin, bin ich in Berlin.' },
    radtke: { name:'Horst Radtke', rolle:'Chef vom Agrarbetrieb', will:'Arbeitsplätze und ein wenig Respekt', eifer:'Ärgert sich, wenn Hannelore bevorzugt wird.',
      gut:'Du machst das besser, als ich gedacht habe. Sag es keinem.', mittel:'Ich melke 200 Kühe. Du backst Brötchen.', schlecht:'Bei der nächsten Wahl steht mein Name auf dem Zettel.' },
  };
  const ids=Object.keys(LEUTE), PROJEKTE=B.dorf, AUSBAU=B.baeckerei, proj=id=>PROJEKTE.find(x=>x.id===id), aus=id=>AUSBAU.find(x=>x.id===id);
  const je=f=>Object.fromEntries(ids.map(id=>[id,f(id)]));

  const neu = (zuletzt=[]) => ({ v:3, zuletzt, ev:null, wahlen:{}, post:[], gelesen:[], q:0, phase:'intro', abende:ABENDE, g:20, p:12, w:18, k:16, t:9, u:14, e:412, r:6,
    vertrauen:{ wirtin:46, wehr:46, sauer:36, mia:38, radtke:36 }, merk:je(()=>[]), beachtet:je(()=>0),
    gebaut:{}, ausbau:{}, eu:{}, euB:{}, euZahl:0, flags:{}, preis:'normal', getan:{}, folge:null, bericht:null });

  const klemm = (x,a=0,b=100) => Math.max(a, Math.min(b, x)), wert = (x,s) => typeof x==='function' ? x(s) : x;
  // wendet Wirkungen an und gibt zurück, was sich wirklich geändert hat
  function wirke(s, fx) {
    const d = { v:{} };
    for (const [key,x] of Object.entries(fx||{})) {
      if (key==='v') { for (const [id,y] of Object.entries(x)) { const alt=s.vertrauen[id], z=y>0&&alt>50 ? y*Math.max(.25,1-(alt-50)/45) : y; s.vertrauen[id]=klemm(alt+z); if (y>=2) s.beachtet[id]=s.q; d.v[id]=s.vertrauen[id]-alt; } continue; }
      const alt=s[key], z='wktu'.includes(key)&&x>0&&alt>45 ? x*Math.max(.35,1-(alt-45)/70) : x;
      s[key] = key==='g'||key==='p' ? alt+x : key==='e' ? Math.max(0,alt+x) : klemm(alt+z); d[key]=s[key]-alt;
    }
    return d;
  }
  function neid(s,fx,d) {
    const v=fx.v||{};
    for (const id in v) { const r=NEID[id]; if (v[id]>=SCHWER.neidAb && (v[r]||0)<v[id]/2) { const x=wirke(s,{v:{[r]:-v[id]*SCHWER.neid}}); d.v[r]=(d.v[r]||0)+x.v[r]; } }
    return d;
  }
  const merke = (s,m) => { for (const [id,t] of Object.entries(m||{})) s.merk[id].unshift({ q:s.q, t }); };
  const zahlbar = (s,fx) => (fx.g||0)>=0 || s.g+fx.g>=0;

  const ereignis = s => EREIGNISSE.find(e=>e.id===s.ev), nachricht = id => POST.find(x=>x.id===id);
  const passt = (s,e) => s.q>=(e.von??0) && s.q<=(e.bis??QUARTALE.length-1) && (!e.zeit||QUARTALE[s.q].startsWith(e.zeit)) && (!e.wenn||e.wenn(s));
  const moeglich = s => EREIGNISSE.filter(e=>!(e.id in s.wahlen) && passt(s,e));
  function lose(s,topf,gewicht) { const l=topf.map(e=>({ e, x:gewicht(e)*(s.zuletzt.includes(e.id)?.2:1) })); let z=Math.random()*l.reduce((n,x)=>n+x.x,0); return (l.find(x=>(z-=x.x)<0)||l[l.length-1]).e; }
  function ziehe(s) {
    s.ev=lose(s, moeglich(s), e=>e.wenn?5:e.zeit?2:1).id; s.post=[];
    while (s.post.length<NACHRICHTEN) { const topf=POST.filter(n=>!s.gelesen.includes(n.id)&&passt(s,n)&&!s.post.some(x=>nachricht(x.id).wer===n.wer)); if (!topf.length) break; const n=lose(s,topf,n=>n.wenn?3:1); s.post.push({ id:n.id, antwort:null }); s.gelesen.push(n.id); }
  }
  const lade = s => s && s.v===3 ? s : null;

  const kannWahl = (s,w) => zahlbar(s,wert(w.fx,s));
  function waehle(s,i) {
    const ev=ereignis(s), w=ev.wahl[i];
    if (s.phase!=='ereignis' || !w || !kannWahl(s,w)) return false;
    const text=wert(w.folge,s), fx=wert(w.fx,s), d=neid(s, fx, wirke(s,fx));
    if (w.flag && !(w.flag==='versprechen'&&s.gebaut.club)) s.flags[w.flag]=true; if (w.weg) s.flags[w.weg]=false; if (w.ausbau) s.ausbau[w.ausbau]=true;
    if (w.flag==='versprechen') s.flags.versprochenIn=s.q;
    merke(s,w.merk); s.wahlen[ev.id]=i; s.folge={ titel:ev.titel, wahl:w.t, text, d }; s.phase='planen';
    return true;
  }
  function antworte(s,nr,i) {
    const x=s.post[nr], n=x&&nachricht(x.id), a=n&&n.a[i];
    if (s.phase!=='planen' || !a || x.antwort!==null || !zahlbar(s,a[1])) return null;
    x.antwort=i; const d=wirke(s,a[1]); x.d=d; return d;
  }

  // Bauen: Voraussetzungen und EU-Geld
  const fehlt = (s,p) => [...(p.braucht||[]).filter(id=>!s.gebaut[id]).map(id=>proj(id).name), ...(p.brauchtB||[]).filter(id=>!s.ausbau[id]).map(id=>aus(id).name)];
  const preis = (s,p,liste) => liste[p.id]==='ja' ? p.kosten*(1-p.eu/100) : p.kosten;
  const kostet = (s,p) => preis(s,p,s.eu), kostetB = (s,a) => preis(s,a,s.euB);
  function baue(s,id,ort) {
    const p=proj(id), o=p.orte ? p.orte.find(x=>x.id===ort) : p, k=kostet(s,p);
    if (s.phase!=='planen' || !o || s.gebaut[id] || s.abende<1 || s.g<k || fehlt(s,p).length) return null;
    s.abende--; s.gebaut[id]=ort||true; s.g-=k; if (s.eu[id]==='ja') s.euZahl++;
    const d=neid(s,o.fx,wirke(s,o.fx)); d.g=-k; if (o.flag) s.flags[o.flag]=true; merke(s,o.merk);
    if (id==='club' && s.flags.versprechen) { s.flags.versprechen=false; const x=wirke(s,{v:{mia:8}}); d.v.mia=(d.v.mia||0)+x.v.mia; merke(s,{mia:'Versprochen und gehalten. Kommt nicht oft vor.'}); }
    return d;
  }
  function baueAus(s,id) {
    const a=aus(id), k=kostetB(s,a);
    if (s.phase!=='planen' || s.ausbau[id] || s.p<k || fehlt(s,a).length) return null;
    s.ausbau[id]=true; if (s.euB[id]==='ja') s.euZahl++; const d=wirke(s,a.fx); d.p=-k; s.p-=k; return d;
  }
  // Antrag kostet einen Abend, die Zusage kommt im nächsten Quartal
  function beantrage(s,id,baeckerei) {
    const p=baeckerei?aus(id):proj(id), l=baeckerei?s.euB:s.eu;
    if (s.phase!=='planen' || !p.eu || l[id] || s.abende<1 || (baeckerei?s.ausbau:s.gebaut)[id] || s.q>=QUARTALE.length-1) return null;
    s.abende--; l[id]='offen'; return baeckerei ? wirke(s,{r:5}) : { v:{} };
  }

  const AKTIONEN = { haushalt:{g:1,v:{radtke:1}}, backen:{p:2.5}, sprechen:{r:-4,v:{wirtin:1,wehr:1,sauer:2,mia:1,radtke:1}}, spende:{p:-4,k:2,r:-7,v:{wehr:3,sauer:2,mia:2}} };
  function aktion(s,id) {
    if (s.phase!=='planen' || s.getan[id] || (id==='spende'&&s.p<4)) return null;
    if (id!=='spende') { if (s.abende<1) return null; s.abende--; }
    s.getan[id]=1; return wirke(s, AKTIONEN[id]);
  }
  function besuche(s,id) {
    if (s.phase!=='planen' || s.abende<1 || s.getan['b_'+id]) return null;
    s.abende--; s.getan['b_'+id]=1; return wirke(s, { r: id==='sauer' ? -4 : -1, v:{ [id]:9 } });
  }

  // Bäckerei: Posten einzeln, damit man sieht, woher das Geld kommt
  function backbilanz(s) {
    const f=s.flags, da=AUSBAU.filter(a=>s.ausbau[a.id]), kunden=[ ['Stammkunden',s.e*.2], ['Ausflügler',s.t*.5],
      ...da.filter(a=>a.kd).map(a=>[a.name,wert(a.kd,s)]), ...PROJEKTE.filter(p=>p.bk&&s.gebaut[p.id]).map(p=>[p.name,p.bk]),
      f.platzBaeckerei&&['Dorfplatz vor der Tür',12], f.radBaeckerei&&['Radler',14], f.kruste&&['Mürbower Kruste',9], f.billi&&['Billi-Markt',-20], f.umgehung&&['Weniger Durchgangsverkehr',-9] ].filter(Boolean);
    const [zul,m] = { billig:[1.12,.062], normal:[1,.08], teuer:[.86,.1] }[s.preis];
    const zahl=Math.max(0, kunden.reduce((n,x)=>n+x[1],0)*zul), jeKunde=m*SCHWER.marge+da.reduce((n,a)=>n+(a.mg||0),0);
    const extra=[ ...da.filter(a=>a.ex).map(a=>[a.name,a.ex]), f.schule&&['Schulfrühstück',2.2], f.hotel&&['Hotelbrötchen',2.6], f.halle&&['Große Backhalle',1.8], f.backfix&&['Backfix',1.4], f.bahnhof&&['Bahnhofscafé',1.4], f.mittag&&['Mittagstisch',1] ].filter(Boolean);
    const verkauf=zahl*jeKunde, fix=SCHWER.fix+da.length*.12+da.reduce((n,a)=>n+(a.fix||0),0);
    return { kunden, zahl, verkauf, extra, fix, gewinn: verkauf+extra.reduce((n,x)=>n+x[1],0)-fix };
  }
  const einnahmen = s => SCHWER.ein + s.w*SCHWER.einW + s.t*.025 + Math.max(0,s.e-390)*.012 + PROJEKTE.reduce((n,p)=>n+(s.gebaut[p.id]?(p.ein||0)-.12:0),0);
  const betriebswert = s => s.p + AUSBAU.reduce((n,a)=>n+(s.ausbau[a.id]?a.kosten*.6:0),0);

  function beende(s) {
    if (s.phase!=='planen') return false;
    const vor={ ...s.vertrauen }, b=backbilanz(s), ein=einnahmen(s), noten=[], alle=x=>{ for (const id of ids) s.vertrauen[id]=klemm(s.vertrauen[id]+x); };
    s.p+=b.gewinn; s.g+=ein;
    for (const x of s.post) if (x.antwort===null) { const id=nachricht(x.id).wer; s.vertrauen[id]=klemm(s.vertrauen[id]-SCHWER.ignoriert); noten.push(`${LEUTE[id].name} sieht zwei blaue Haken und keine Antwort von dir.`); }
    for (const [l,z] of [[s.eu,proj],[s.euB,aus]]) for (const id in l) if (l[id]==='offen') { l[id]='ja'; noten.push(`Post aus Brüssel: Die EU zahlt ${z(id).eu} % für „${z(id).name}“.`); }
    const zuzug=Math.round(klemm((s.w-34)/8+(s.k-26)/14+(s.t-15)/30+(s.u-20)/30,-5,8)); s.e+=zuzug;
    if (zuzug<0) noten.push(`${-zuzug} Leute sind weggezogen. Es fehlt vor allem an Arbeit.`); else if (zuzug>0) noten.push(`${zuzug} Leute sind nach Mürbow gezogen.`);
    for (const id of ids) { const v=s.vertrauen[id]; s.vertrauen[id]=klemm(v-s.r/22*(id==='sauer'?1.4:1)-SCHWER.grund-s.q*SCHWER.jeQuartal-Math.max(0,v-55)*.05); }
    for (const k of ['w','k','t','u']) s[k]=klemm(s[k]-.8-Math.max(0,s[k]-50)*.02);
    if (s.q===3) noten.push('Der Anfangsbonus ist aufgebraucht. Die Leute erwarten jetzt mehr von dir.');
    for (const id of ids) if (s.q-s.beachtet[id]>=SCHWER.vergessenNach) { s.vertrauen[id]=klemm(s.vertrauen[id]-SCHWER.vergessen); noten.push(`${LEUTE[id].name} fühlt sich von dir vergessen.`); }
    if (s.p<3) { alle(-SCHWER.laden); noten.push('In deiner Bäckerei fehlt das Geld für Mehl, um neun ist alles ausverkauft. Das Dorf fragt sich, ob du auch die Gemeinde so führst.'); }
    const stolz=s.r<20 ? klemm((betriebswert(s)-24)*SCHWER.stolz,0,SCHWER.stolzMax) : 0;
    if (stolz) { alle(stolz); if (stolz>=1) noten.push('Deine Bäckerei läuft gut, und keiner redet schlecht darüber. Darauf ist das Dorf auch ein wenig stolz.'); }
    if (s.r>=30) noten.push('Im Dorf wird über deine Geschäfte geredet. Das kostet dich bei allen Vertrauen.');
    if (s.preis==='billig') wirke(s,{v:{sauer:1.9,mia:1,wehr:1}}); if (s.preis==='teuer') { wirke(s,{r:1,v:{sauer:-2.5,mia:-1.2,wehr:-1}}); noten.push('Erika hat deine Preise in die Dorfgruppe gestellt. Mit Foto.'); }
    s.r=klemm(s.r-2);
    if (s.flags.versprechen && s.q-s.flags.versprochenIn>=3) { s.flags.versprechen=false; wirke(s,{r:5,v:{mia:-22,sauer:-3}}); merke(s,{mia:'Du hast einen Jugendclub versprochen. Ich habe den Screenshot noch.'}); noten.push('Mia hat lange auf den Jugendclub gewartet. Jetzt wartet sie nicht mehr.'); }
    s.bericht={ quartal:QUARTALE[s.q], backen:b.gewinn, gemeinde:ein, zuzug, noten, vertrauen:je(id=>s.vertrauen[id]-vor[id]) };
    s.folge=null;
    if (s.p<-6) { s.phase='pleite'; return true; }
    s.q++; s.phase = s.q>=QUARTALE.length ? 'wahl' : 'bericht';
    return true;
  }
  function weiter(s) { if (s.phase==='intro'||s.phase==='bericht') { s.phase='ereignis'; ziehe(s); s.abende=ABENDE; s.getan={}; s.bericht=null; return true; } return false; }

  const mittel = s => ids.reduce((n,id)=>n+s.vertrauen[id],0)/5, entwicklung = s => (s.w+s.k+s.t+s.u)/4;
  function wahl(s) {
    const anteil=klemm(SCHWER.sockel+mittel(s)*SCHWER.vertrauen+entwicklung(s)*SCHWER.entw-Math.max(0,s.r-15)*0.18, 4, 94);
    const freund=s.vertrauen.radtke>=60, sieg=anteil>50, reich=betriebswert(s)>=85, blueht=entwicklung(s)>=57;
    const gegner=freund?'Dr. Volker Brandes, Unternehmensberater aus Berlin':'Horst Radtke';
    const titel = sieg ? (reich&&blueht?'Der goldene Bäcker von Mürbow':blueht?'Der Bürgermeister, der sein Dorf geweckt hat':reich?'Bürgermeister mit gut gefüllter Brotdose':'Noch einmal fünf Jahre')
      : (reich&&s.r>=30?'Reich geworden, abgewählt':blueht?'Das Dorf blüht, dein Stuhl ist weg':reich?'Dann eben nur noch Bäcker':'Zurück an den Ofen');
    return { anteil, sieg, gegner, freund, reich, blueht, titel };
  }
  return { SCHWER, QUARTALE, ABENDE, LEUTE, PROJEKTE, AUSBAU, GRUPPEN:B.gruppen, EREIGNISSE, POST, AKTIONEN, neu, lade, wert, zahlbar, ereignis, nachricht, kannWahl, waehle, antworte, fehlt, kostet, kostetB, baue, baueAus, beantrage, aktion, besuche, backbilanz, einnahmen, betriebswert, beende, weiter, mittel, entwicklung, wahl };
})();
if (typeof module!=='undefined') module.exports=Spiel;
