// Spiellogik ohne Oberfläche, die Zeit läuft tageweise. g = Gemeindekasse in 10.000 €, p = Bäckerei in 1.000 €.
const Spiel = (() => {
  const node=typeof module!=='undefined', B = node ? require('./bauwerke.js') : Bauwerke, G = node ? require('./gemeinde.js') : Gemeinde, { gross:EREIGNISSE, post:POST } = node ? require('./ereignisse.js') : Ereignisse;
  const QUARTALE = ['Sommer 2026','Herbst 2026','Winter 2026/27','Frühjahr 2027','Sommer 2027','Herbst 2027','Winter 2027/28','Frühjahr 2028','Sommer 2028','Herbst 2028','Winter 2028/29','Frühjahr 2029'];
  // Ein Vierteljahr hat im Spiel 30 Tage, ein Monat 10. Nach 360 Tagen ist Wahl.
  const VJ = 30, ENDE = QUARTALE.length*VJ, MONATE = ['Juli','August','September','Oktober','November','Dezember','Januar','Februar','März','April','Mai','Juni'];
  const TRUPPS = 2, DAUER = { besuch:4, haushalt:5, backen:4, sprechen:5, antrag:4 }, EU_TAGE = 20, FRIST = 26;
  // Stellschrauben für die Schwierigkeit
  const SCHWER = { grund:3.85, jeQuartal:.35, neid:.6, neidAb:5, vergessenNach:3, vergessen:4, laden:2, stolz:.05, stolzMax:2.2, ignoriert:4, verpasst:8, besuch:1.7, zuweisung:5.2, firmen:.5, kreis:.032, rat:-.4, antragFx:.65, nachbarn:1, marge:.88, fix:6.2, sockel:12, vertrauen:.62, entw:.14 };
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
  const FUNDE = {
    huhn: { t:'Huhn eingefangen!', fx:{v:{radtke:1.5}} }, katze: { t:'Erikas Katze ist wieder da.', fx:{v:{sauer:1.5}} }, ball: { t:'Der Ball ist zurück im Spiel.', fx:{v:{mia:1.5}} },
    muell: { t:'Alles wieder sauber.', fx:{u:.6,v:{sauer:.6}} }, geld: { t:'Fünfhundert Euro im Laub gefunden!', fx:{p:.5} }, korb: { t:'Picknickkorb zurückgebracht.', fx:{t:.6,v:{wirtin:1}} } };

  const neu = (zuletzt=[]) => ({ v:5, zuletzt, wahlen:{}, offen:[], gelesen:[], tag:0, q:0, phase:'intro', g:20, p:12, w:18, k:16, t:9, u:14, e:412, zu:0, r:6,
    vertrauen:{ wirtin:46, wehr:46, sauer:36, mia:38, radtke:36 }, merk:je(()=>[]), beachtet:je(()=>0),
    gebaut:{}, ausbau:{}, bau:[], ich:null, eu:{}, euB:{}, euZahl:0, flags:{}, preis:'normal', getan:{}, fund:null, einmal:{},
    land:Object.fromEntries(G.land.map(l=>[l.id,{ von:l.von, nutzung:l.nutzung, bau:null, firma:null, steuer:0, miete:0 }])), geb:Object.fromEntries(Object.entries(G.gebaeude).map(([id,x])=>[id,{ z:x.z }])), rat:[], pbau:[], antraege:{}, steuer:Object.fromEntries(Object.entries(G.steuern).map(([id,x])=>[id,x.start])), miete:'normal', protokoll:[], politik:wuerfle() });

  const klemm = (x,a=0,b=100) => Math.max(a, Math.min(b, x)), wert = (x,s) => typeof x==='function' ? x(s) : x;
  // wendet Wirkungen an und gibt zurück, was sich wirklich geändert hat
  function wirke(s, fx) {
    const d = { v:{} };
    for (const [key,x] of Object.entries(fx||{})) {
      if (key==='v') { for (const [id,y] of Object.entries(x)) { const alt=s.vertrauen[id], z=y>0&&alt>50 ? y*Math.max(.25,1-(alt-50)/45) : y; s.vertrauen[id]=klemm(alt+z); if (y>=2) s.beachtet[id]=s.tag; d.v[id]=s.vertrauen[id]-alt; } continue; }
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

  const suche = o => (o.art==='gross'?EREIGNISSE:POST).find(x=>x.id===o.id);
  const passt = (s,e) => s.q>=(e.von??0) && s.q<=(e.bis??QUARTALE.length-1) && (!e.zeit||QUARTALE[s.q].startsWith(e.zeit)) && (!e.wenn||e.wenn(s));
  function lose(s,topf,gewicht) { const l=topf.map(e=>({ e, x:gewicht(e)*(s.zuletzt.includes(e.id)?.2:1) })); let z=Math.random()*l.reduce((n,x)=>n+x.x,0); return (l.find(x=>(z-=x.x)<0)||l[l.length-1]).e; }
  function melde(s,art) {
    const topf = art==='gross' ? EREIGNISSE.filter(e=>!(e.id in s.wahlen)&&passt(s,e)) : POST.filter(n=>!s.gelesen.includes(n.id)&&passt(s,n)&&!s.offen.some(o=>o.wer===n.wer));
    if (!topf.length) return null;
    const e=lose(s,topf,art==='gross' ? e=>e.wenn?5:e.zeit?2:1 : n=>n.wenn?3:1); if (art==='post') s.gelesen.push(e.id);
    const o={ art, id:e.id, wer:e.wer, bis:s.tag+FRIST }; s.offen.push(o); return o;
  }
  // Spielstände aus Version 2 laufen weiter
  function lade(s) {
    if (!s) return null;
    if (s.v>=4) s.politik??=wuerfle();
    if (s.v>=4) s.land={ ...neu().land, ...s.land };
    if (typeof s.steuer==='string') { const st={ niedrig:0, normal:1, hoch:2 }[s.steuer]??1; s.steuer={ ...neu().steuer, grundA:st, grundB:st, gewerbe:st }; s.rat=(s.rat||[]).filter(p=>p.art!=='steuer'); }
    if (s.v===5) return s;
    if (s.v===4) return ergaenze({ ...neu(s.zuletzt), ...s, v:5 });
    if (s.v!==3) return null;
    const n={ ...neu(s.zuletzt), ...s, v:5, tag:s.q*VJ, offen:[], bau:[], ich:null, getan:{}, zu:0, fund:null, einmal:{} };
    n.beachtet=je(id=>s.beachtet[id]*VJ); n.phase={ intro:'intro', wahl:'wahl', pleite:'pleite' }[s.phase]||'spiel'; if (n.flags.versprochenIn!=null) n.flags.versprochenIn*=VJ;
    for (const l of [n.eu,n.euB]) for (const id in l) if (l[id]==='offen') l[id]=n.tag+10;
    for (const x of ['ev','post','folge','bericht','abende']) delete n[x];
    return ergaenze(n);
  }
  // schon gebaute Dorfprojekte bekommen einen Zustand
  function ergaenze(s) { for (const id in G.betrieb) if (s.gebaut[id]) s.geb[id]??={ z:85 }; for (const id in G.gebaeude) if (s.gebaut[G.gebaeude[id].weg]) delete s.geb[id]; return s; }

  // Antworten auf große Geschichten und kleine Nachrichten. Gibt Text und Wirkung zurück.
  const kannWahl = (s,w) => zahlbar(s,wert(w.fx,s));
  function antworte(s,o,i) {
    const ev=suche(o), nr=s.offen.indexOf(o); if (s.phase!=='spiel' || nr<0) return null;
    if (o.art==='post') { const a=ev.a[i]; if (!a||!zahlbar(s,a[1])) return null; s.offen.splice(nr,1); return { wahl:a[0], text:a[2], d:wirke(s,a[1]) }; }
    const w=ev.wahl[i]; if (!w||!kannWahl(s,w)) return null;
    const text=wert(w.folge,s), fx=wert(w.fx,s), d=neid(s, fx, wirke(s,fx));
    if (w.flag && !(w.flag==='versprechen'&&s.gebaut.club)) s.flags[w.flag]=true; if (w.weg) s.flags[w.weg]=false; if (w.ausbau) { s.ausbau[w.ausbau]=true; s.bau=s.bau.filter(b=>!(b.back&&b.id===w.ausbau)); }
    if (w.flag==='versprechen') s.flags.versprochenIn=s.tag;
    merke(s,w.merk); s.wahlen[ev.id]=i; s.offen.splice(nr,1); return { wahl:w.t, text, d };
  }

  // Bauen: Voraussetzungen, Bautrupps, EU-Geld
  const fehlt = (s,p) => [...(p.braucht||[]).filter(id=>!s.gebaut[id]).map(id=>proj(id).name), ...(p.brauchtB||[]).filter(id=>!s.ausbau[id]).map(id=>aus(id).name)];
  const preis = (s,p,liste) => liste[p.id]==='ja' ? p.kosten*(1-p.eu/100) : p.kosten;
  // --- Landkreis und Land: wechselnde Schwerpunkte ---
  function wuerfle() { const misch=o=>{ const l=Object.keys(o); for (let i=l.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; }, land=misch(G.politik.themen); let kreis=misch(G.politik.themen); while (kreis[0]===land[0]) kreis=misch(G.politik.themen); return { land, kreis, kritisch:misch(G.politik.kritisch) }; }
  function politik(s) { const o={}; for (const e in G.politik.dauer) { const d=G.politik.dauer[e], l=s.politik[e], i=Math.floor(s.tag/d), q=e==='kritisch'?G.politik.kritisch:G.politik.themen; o[e]={ id:l[i%l.length], ...q[l[i%l.length]], bis:(i+1)*d, dann:(i+1)*d<ENDE?q[l[(i+1)%l.length]].n:null, anteil:G.politik.anteil[e] }; } return o; }
  // Zuschuss für ein Projekt oder für 'wohnen', 'sanieren', 'energie'
  function zuschuss(s,was) { const p=politik(s), l=['land','kreis'].filter(e=>p[e].ids.includes(was)||p[e][was]).map(e=>({ wer:e, anteil:p[e].anteil })); return { l, summe:l.reduce((n,x)=>n+x.anteil,0) }; }
  const bremst = (s,id) => politik(s).kritisch.ids.includes(id);
  const kostet = (s,p) => { const v=preis(s,p,s.eu), z=zuschuss(s,p.id).summe; return z?Math.round(Math.max(p.kosten*.1,v*(1-z))*10)/10:v; }, kostetB = (s,a) => preis(s,a,s.euB);
  const dauer = (p,back,s) => Math.round((back ? 3+p.kosten*.6 : 5+p.kosten*.8)*(s&&!back&&bremst(s,p.id)?1.5:1)), baut = (s,id,back) => s.bau.find(b=>b.id===id&&!b.art&&!!b.back===!!back);
  const frei = (s,back) => (back?1:TRUPPS)-s.bau.filter(b=>!!b.back===!!back).length;
  // null = geht, sonst der Grund
  function hindert(s,p,back) {
    if (fehlt(s,p).length) return 'fehlt'; if (frei(s,back)<1) return 'trupp'; if (typeof (back?s.euB:s.eu)[p.id]==='number') return 'eu';
    return (back?s.p-kostetB(s,p):s.g-kostet(s,p))<0 ? 'geld' : null;
  }
  function baue(s,id,ort,back) {
    const p=back?aus(id):proj(id); if (s.phase!=='spiel' || (back?s.ausbau:s.gebaut)[id] || baut(s,id,back) || hindert(s,p,back) || (p.orte&&!p.orte.some(o=>o.id===ort))) return false;
    if (back) s.p-=kostetB(s,p); else s.g-=kostet(s,p);
    s.bau.push({ id, back:!!back, ort:ort||null, von:s.tag, bis:s.tag+dauer(p,back,s) }); return true;
  }
  function fertig(s,b) {
    if (b.art==='sanieren') { const g=s.geb[b.id]; if (!g) return { art:'hinweis', t:'Das Gebäude gibt es nicht mehr.' }; if (b.spar) { g.spar=1; g.z=Math.min(100,g.z+15); return { art:'gebaut', t:`${gebName(b.id)} braucht jetzt weniger Energie.`, d:wirke(s,{u:3,v:{mia:2,radtke:1}}) }; } g.z=100; return { art:'gebaut', t:`${gebName(b.id)} ist saniert!`, d:wirke(s,{k:1,v:{sauer:2,wehr:b.id==='schuppen'?6:1}}) }; }
    if (b.art==='land') { const l=s.land[b.id], x=Object.values(G.selbst).find(x=>x.bau===b.bau); l.bau=b.bau; l.miete=x.miete; return { art:'gebaut', t:`${x.name}: fertig!`, d:wirke(s,x.fx) }; }
    if (b.back) { const a=aus(b.id); s.ausbau[b.id]=true; if (s.euB[b.id]==='ja') s.euZahl++; return { art:'ausbau', id:b.id, t:a.name+' ist fertig!', d:wirke(s,a.fx) }; }
    const p=proj(b.id), o=p.orte ? p.orte.find(x=>x.id===b.ort) : p; s.gebaut[b.id]=b.ort||true; if (G.betrieb[b.id]) s.geb[b.id]={ z:100 }; for (const id in G.gebaeude) if (G.gebaeude[id].weg===b.id) delete s.geb[id]; if (s.eu[b.id]==='ja') s.euZahl++;
    const d=neid(s,o.fx,wirke(s,o.fx)); if (o.flag) s.flags[o.flag]=true; merke(s,o.merk);
    if (b.id==='club' && s.flags.versprechen) { s.flags.versprechen=false; const x=wirke(s,{v:{mia:8}}); d.v.mia=(d.v.mia||0)+x.v.mia; merke(s,{mia:'Versprochen und gehalten. Kommt nicht oft vor.'}); }
    return { art:'gebaut', id:b.id, t:p.name+' ist fertig!', d };
  }

  // Was du selbst tust: immer nur eine Sache auf einmal, jede dauert ein paar Tage
  const AKTIONEN = { haushalt:{g:.9,v:{radtke:1}}, backen:{p:2.2}, sprechen:{r:-4,v:{wirtin:1,wehr:1,sauer:2,mia:1,radtke:1}}, spende:{p:-4,k:2,r:-7,v:{wehr:3,sauer:2,mia:2}} };
  const wieder = (s,was) => Math.max(0,(s.getan[was]??-99)+VJ-s.tag);
  const kannIch = (s,was) => s.phase==='spiel' && !s.ich && !wieder(s,was);
  function tue(s,was,x) {
    if (was==='spende') { if (s.phase!=='spiel'||wieder(s,was)||s.p<4) return false; s.getan.spende=s.tag; return wirke(s,AKTIONEN.spende); }
    const schl=was==='besuch'?'b_'+x:was; if (!kannIch(s,schl)||!(was in DAUER)||was==='antrag'||(was==='besuch'&&!LEUTE[x])) return false;
    s.getan[schl]=s.tag; s.ich={ was, x, von:s.tag, bis:s.tag+DAUER[was] }; return true;
  }
  function beantrage(s,id,back) {
    const p=back?aus(id):proj(id), l=back?s.euB:s.eu;
    if (s.phase!=='spiel' || !p.eu || l[id]!=null || s.ich || (back?s.ausbau:s.gebaut)[id] || baut(s,id,back) || s.tag+DAUER.antrag+EU_TAGE>=ENDE) return false;
    s.ich={ was:'antrag', x:id, back:!!back, von:s.tag, bis:s.tag+DAUER.antrag }; return true;
  }
  function getan(s,i) {
    if (i.was==='antrag') { (i.back?s.euB:s.eu)[i.x]=s.tag+EU_TAGE; return { art:'ich', was:i.was, t:'Antrag ist abgeschickt. 48 Seiten!', d:i.back?wirke(s,{r:4}):{v:{}} }; }
    if (i.was==='besuch') return { art:'ich', was:i.was, wer:i.x, t:`Schöner Abend bei ${LEUTE[i.x].name.split(' ')[0]}.`, d:wirke(s,{ r:i.x==='sauer'?-4:-1, v:{ [i.x]:SCHWER.besuch } }) };
    return { art:'ich', was:i.was, t:{ haushalt:'Drei Faxverträge gekündigt.', sprechen:'Es ging vor allem um Hecken.', backen:'Lange Nacht, volle Kasse.' }[i.was], d:wirke(s,AKTIONEN[i.was]) };
  }
  function hebeAuf(s) { if (!s.fund) return null; const f=FUNDE[s.fund.id]; s.fund=null; return { t:f.t, d:wirke(s,f.fx) }; }

  // Bäckerei: Posten einzeln, damit man sieht, woher das Geld kommt
  function backbilanz(s) {
    const f=s.flags, da=AUSBAU.filter(a=>s.ausbau[a.id]), kunden=[ ['Stammkunden',s.e*.2], ['Ausflügler',s.t*.5],
      ...da.filter(a=>a.kd).map(a=>[a.name,wert(a.kd,s)]), ...PROJEKTE.filter(p=>p.bk&&s.gebaut[p.id]).map(p=>[p.name,p.bk]),
      f.platzBaeckerei&&['Dorfplatz vor der Tür',12], f.radBaeckerei&&['Radler',14], f.kruste&&['Mürbower Kruste',9], f.billi&&['Billi-Markt',-20], f.umgehung&&['Weniger Durchgangsverkehr',-9], f.kruemel&&['Krümelmann um die Ecke',-16], s.land.seewiese.bau==='ferien'&&['Ferienhausgäste',6] ].filter(Boolean);
    const [zul,m] = { billig:[1.12,.062], normal:[1,.08], teuer:[.86,.1] }[s.preis];
    const zahl=Math.max(0, kunden.reduce((n,x)=>n+x[1],0)*zul), jeKunde=m*SCHWER.marge+da.reduce((n,a)=>n+(a.mg||0),0);
    const extra=[ ...da.filter(a=>a.ex).map(a=>[a.name,a.ex]), f.schule&&['Schulfrühstück',2.2], f.hotel&&['Hotelbrötchen',2.6], f.halle&&['Große Backhalle',1.8], f.backfix&&['Backfix',1.4], f.bahnhof&&['Bahnhofscafé',1.4], f.mittag&&['Mittagstisch',1] ].filter(Boolean);
    const verkauf=zahl*jeKunde, fix=SCHWER.fix+da.length*.12+da.reduce((n,a)=>n+(a.fix||0),0);
    // Der normale Satz steckt schon in der Marge, hier zählt nur die Abweichung davon
    const vor=verkauf+extra.reduce((n,x)=>n+x[1],0)-fix, steuer=Math.max(0,vor)*.11*(gewFaktor(s)-1);
    return { kunden, zahl, verkauf, extra, fix, gewinn: vor-steuer };
  }

  // --- Haushalt der Gemeinde, je Vierteljahr ---
  const gebName = id => G.gebaeude[id]?.name || proj(id).name, gebFix = (s,id) => { const g=s.geb[id], b=G.gebaeude[id]; return (b?b.fix:G.betrieb[id])*(g.z<30?1.5:g.z<55?1.15:1)*(g.spar?.6:1); };
  const landDaten = Object.fromEntries(G.land.map(l=>[l.id,l]));
  // Je mehr Bauland es schon gibt, desto weniger bringt neues
  const landFaktor = (s,id) => { const n=s.land[id].nutzung, f=G.nutzung[n].f; if (n!=='wohnen'&&n!=='gewerbe') return f; let zahl=0; for (const k in s.land) if (k!==id&&k!=='lpg'&&s.land[k].nutzung===n) zahl++; return Math.max(1.1,f-zahl*(n==='wohnen'?.3:.15)); };
  const landWert = (s,id) => landDaten[id].wert*landFaktor(s,id);
  const MIETE = { billig:.7, normal:1, teuer:1.35 }, satz = (s,id,st=s.steuer[id]) => G.steuern[id].stufen[st][1], gewFaktor = s => satz(s,'gewerbe')/320;
  // Was eine Steuer im Vierteljahr bringt, auf Wunsch mit einem anderen Satz
  const ertrag = (s,id,st) => { const x=satz(s,id,st); return { grundA:()=>.35*x/300, grundB:()=>(1.2+Math.max(0,s.e-390)*.01)*x/400, gewerbe:()=>(s.w*.035+Object.values(s.land).reduce((n,l)=>n+(l.steuer||0),0)*SCHWER.firmen)*x/320, hund:()=>.075*x/50, zweit:()=>.018*x, gast:()=>s.t*.004*x }[id](); };
  function haushalt(s) {
    const mi=MIETE[s.miete], land=Object.values(s.land), alle=ids2=>ids2.reduce((n,x)=>n+x,0);
    const wohnen=alle(Object.keys(s.geb).map(id=>(G.gebaeude[id]?.miete||0)*(s.geb[id].z<30?.6:1)))+alle(land.filter(l=>l.von==='gemeinde'&&l.bau==='gemeindehaus').map(l=>l.miete)), hallen=alle(land.filter(l=>l.von==='gemeinde'&&l.bau==='miethalle').map(l=>l.miete));
    const pacht=alle(G.land.filter(l=>s.land[l.id].von==='gemeinde'&&!s.land[l.id].bau&&['acker','wiese'].includes(s.land[l.id].nutzung)).map(l=>l.natur?l.wert*.03:.1));
    const ein=[ ['Zuweisungen vom Land',SCHWER.zuweisung*.5], ['Anteil an der Einkommensteuer',SCHWER.zuweisung*.5*(.8+.2*s.e/412)], ...Object.entries(G.steuern).map(([id,x])=>[x.n,ertrag(s,id),id]), ['Gäste und Parkplätze',s.t*.025], ['Mieten',wohnen*mi+hallen], ['Pacht für Felder',pacht], ['Anlagen und Märkte',alle(PROJEKTE.map(p=>s.gebaut[p.id]?p.ein||0:0))] ];
    const gebaeude=alle(Object.keys(s.geb).map(id=>gebFix(s,id)))+land.filter(l=>l.von==='gemeinde'&&l.bau).length*.12, rest=PROJEKTE.filter(p=>s.gebaut[p.id]&&!G.betrieb[p.id]).length*.08;
    const aus=[ ['Leute im Rathaus',2.1], ['Abgabe an den Landkreis',1.45+s.w*SCHWER.kreis], ['Straßen und Winterdienst',s.gebaut.strasse?.5:.8], ['Gebäude der Gemeinde',gebaeude], ['Pflege der Anlagen',rest] ];
    const se=alle(ein.map(x=>x[1])), sa=alle(aus.map(x=>x[1])); return { ein:ein.filter(x=>x[1]>.004), aus:aus.filter(x=>x[1]>.004), se, sa, rest:se-sa };
  }
  const einnahmen = s => haushalt(s).rest;
  const sanierKosten = (s,id,spar) => { const w=G.gebaeude[id]?.wert||proj(id).kosten; return Math.max(.3,Math.round((spar?w*.16:w*.32*(100-s.geb[id].z)/100)*(1-zuschuss(s,spar?'energie':'sanieren').summe)*10)/10); };
  function saniere(s,id,spar) {
    const k=sanierKosten(s,id,spar); if (s.phase!=='spiel'||!s.geb[id]||(spar?s.geb[id].spar:s.geb[id].z>85)||frei(s)<1||s.g<k||s.bau.some(b=>b.art==='sanieren'&&b.id===id)) return false;
    s.g-=k; s.bau.push({ id, art:'sanieren', spar:!!spar, von:s.tag, bis:s.tag+(spar?6:8) }); return true;
  }
  const selbst = (s,id) => { const l=s.land[id]; return l.von==='gemeinde'&&!l.bau&&!landDaten[id].klein&&!belegt(s,id)&&!angefragt(s,id)?selbstBau(s,l.nutzung):null; };
  const selbstBau = (s,n) => { const x=G.selbst[n]; if (!x) return null; const z=n==='wohnen'?zuschuss(s,'wohnen').summe:0; return { ...x, kosten:Math.round(x.kosten*(1-z)*10)/10, zuschuss:z }; };
  const angefragt = (s,id) => s.offen.some(o=>o.art==='antrag'&&o.land===id);
  const belegt = (s,id) => s.bau.some(b=>b.art==='land'&&b.id===id)||s.pbau.some(b=>b.land===id)||s.rat.some(p=>p.land===id);
  function bebaue(s,id) { const x=selbst(s,id); if (s.phase!=='spiel'||!x||frei(s)<1||s.g<x.kosten) return false; s.g-=x.kosten; s.bau.push({ id, art:'land', bau:x.bau, von:s.tag, bis:s.tag+13 }); return true; }

  // --- Gemeinderat: fünf Stimmen, drei reichen. Er tagt alle zehn Tage ---
  const LAUNE = { wohnen:{wirtin:1,wehr:1,sauer:-1,radtke:-1}, gewerbe:{radtke:2,mia:.5,sauer:-2,wirtin:-.5}, erholung:{wirtin:1.5,mia:1,sauer:1,radtke:-1.5}, acker:{radtke:1.5,sauer:.5}, wiese:{sauer:1,mia:.5}, kauf:{sauer:-1,wehr:.5,mia:.5,radtke:0}, verkauf:{radtke:1,sauer:-1,wehr:-.5,mia:-.5}, hausverkauf:{radtke:1,sauer:-.5,wehr:-1.5,mia:-2,wirtin:-.5} };
  const antrag = id => G.antraege.find(a=>a.id===id);
  function laune(s,p,id) {
    if (p.art==='antrag') { const a=antrag(p.id); let x=a.laune[id]||0; if (p.auflagen) x=x<0?x*.45:x*.9; if (id==='radtke'&&s.land[p.land].von==='radtke') x+=2.5; return x; }
    if (p.art==='steuer') { const d=p.zu-s.steuer[p.id], x=(G.steuern[p.id].mehr[id]||0)*Math.sign(d); return x*(Math.abs(d)>1?1.4:1); }
    let x=LAUNE[p.art==='umwidmen'?p.zu:p.art][id]||0; if (id==='radtke'&&p.land&&s.land[p.land].von==='radtke'&&p.art==='umwidmen') x+=['wohnen','gewerbe'].includes(p.zu)?4:0; return x;
  }
  // Wofür und wogegen ein Mitglied ist, aus denselben Zahlen wie die Abstimmung
  const haltung = id => { const l=[...(id==='radtke'?[['Bauland auf seinem Acker',4]]:[]), ...Object.entries(G.themen).map(([k,n])=>[n,LAUNE[k][id]||0]), ...Object.values(G.steuern).map(x=>[`Höhere ${x.n}`.replace('Höhere Gästebeitrag','Höherer Gästebeitrag'),x.mehr[id]||0])]; return { fuer:l.filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(x=>x[0]), gegen:l.filter(x=>x[1]<=-1).sort((a,b)=>a[1]-b[1]).map(x=>x[0]) }; };
  const neigung = (s,p,id) => laune(s,p,id)*.85+(s.vertrauen[id]-42)/11-Math.max(0,s.r-12)/14+SCHWER.rat;
  const prognose = (s,p) => Object.fromEntries(ids.map(id=>[id,neigung(s,p,id)]));
  const naechsteSitzung = s => { const t=(Math.floor((s.tag-6)/10)+1)*10+6; return Math.min(t<=s.tag?t+10:t,ENDE); };
  function titel(s,p) { const l=p.land&&G.land.find(l=>l.id===p.land).name; return { antrag:()=>`${antrag(p.id).was} (${l})`, umwidmen:()=>`${l}: ${G.nutzung[p.zu].n}`, kauf:()=>`${l} kaufen`, verkauf:()=>`${l} verkaufen`, hausverkauf:()=>`${gebName(p.id)} verkaufen`, steuer:()=>`${G.steuern[p.id].n}: ${G.steuern[p.id].stufen[p.zu][0]}` }[p.art](); }
  const kaufpreis = (s,id) => Math.round(landWert(s,id)*1.15*10)/10, verkaufspreis = (s,id) => Math.round(landWert(s,id)*10)/10, hauspreis = (s,id) => Math.round((2.4+s.geb[id].z/100*4)*10)/10;
  const verkauftNicht = (s,id) => s.land[id].von==='landesforst'||s.land[id].von==='radtke'&&s.vertrauen.radtke<40;
  function kannPunkt(s,p) {
    if (s.phase!=='spiel'||s.rat.length>=4) return false; if (p.land&&(belegt(s,p.land)||s.land[p.land].bau||p.art!=='antrag'&&angefragt(s,p.land))) return false; const l=p.land&&s.land[p.land];
    return { umwidmen:()=>p.zu in G.nutzung&&!G.nutzung[p.zu].fest&&!G.nutzung[l.nutzung].fest&&!landDaten[p.land].klein&&l.nutzung!==p.zu, kauf:()=>l.von!=='gemeinde'&&!verkauftNicht(s,p.land)&&s.g>=kaufpreis(s,p.land), verkauf:()=>l.von==='gemeinde', hausverkauf:()=>!!s.geb[p.id]&&!!G.gebaeude[p.id]?.miete&&!s.rat.some(q=>q.art==='hausverkauf'&&q.id===p.id)&&!s.bau.some(b=>b.art==='sanieren'&&b.id===p.id), steuer:()=>s.steuer[p.id]!==p.zu&&!!G.steuern[p.id]?.stufen[p.zu]&&s.t>=(G.steuern[p.id].ab||0)&&!s.rat.some(q=>q.art==='steuer'&&q.id===p.id), antrag:()=>true }[p.art]?.()||false;
  }
  function insRat(s,p) { if (!kannPunkt(s,p)) return false; s.rat.push(p); return true; }
  function meldeAntrag(s) {
    if (s.offen.some(o=>o.art==='antrag')) return null; const da=G.antraege.filter(a=>!(a.id in s.antraege)&&(!a.wenn||a.wenn(s))).map(a=>({ id:a.id, l:a.land.filter(l=>!s.land[l].bau&&!belegt(s,l)) })).filter(a=>a.l.length); if (!da.length) return null;
    const a=lose(s,da,()=>1), o={ art:'antrag', id:a.id, land:a.l[Math.floor(Math.random()*a.l.length)], wer:'rathaus', bis:s.tag+FRIST }; s.antraege[a.id]='offen'; s.offen.push(o); return o;
  }
  // was: rat, auflagen oder nein
  function entscheide(s,o,was) {
    const nr=s.offen.indexOf(o), a=antrag(o.id); if (nr<0||s.phase!=='spiel') return null;
    if (was!=='nein') { const p={ art:'antrag', id:o.id, land:o.land }; if (was==='auflagen'&&Math.random()<.25) { s.offen.splice(nr,1); s.antraege[o.id]='weg'; return { wahl:'Zu viele Auflagen', text:`${a.firma} winkt ab und sucht ein anderes Dorf.`, d:wirke(s,{w:-1}) }; } if (was==='auflagen') p.auflagen=1; if (!insRat(s,p)) return null; s.offen.splice(nr,1); s.antraege[o.id]='rat'; return { wahl:was==='auflagen'?'Nur mit Auflagen':'Ab in den Rat', text:`Der Gemeinderat stimmt in ${(n=>n===1?'einem Tag':n+' Tagen')(naechsteSitzung(s)-s.tag)} ab. Bis dahin kannst du noch mit den Leuten reden.`, d:null }; }
    s.offen.splice(nr,1); s.antraege[o.id]='nein'; const v={}; for (const id of ids) { const x=a.laune[id]||0; if (x>=2) v[id]=-2.5; else if (x<=-2) v[id]=2.5; }
    return { wahl:'Abgelehnt', text:a.eigen?'Im Dorf heißt es: „Komisch. Ausgerechnet ein Bäcker will keine zweite Bäckerei.“':`${a.firma} packt die Pläne wieder ein.`, d:wirke(s,{ w:-1, r:a.eigen?9:0, v }) };
  }
  // Was ein Bauantrag wirklich bringt; die Karte zeigt genau diese Zahlen
  function antragWert(s,p) {
    const a=antrag(p.id), fx={ ...a.fx }; for (const k in fx) if (k!=='r') fx[k]=Math.round(fx[k]*(fx[k]<0?(p.auflagen?.45:1):SCHWER.antragFx)*10)/10;
    return { fx, steuer:a.steuer*(p.auflagen?.85:1), g:s.land[p.land].von==='gemeinde'?verkaufspreis(s,p.land)+(a.bonus||0):0 };
  }
  function fuehreAus(s,p) {
    const l=p.land&&s.land[p.land];
    if (p.art==='steuer') { const v={}, runter=p.zu<s.steuer[p.id]; for (const id of ids) { const x=laune(s,p,id); if (Math.abs(x)>=.8) v[id]=x*(x<0?1.3:.6); } s.steuer[p.id]=p.zu; return wirke(s,{ v, r:p.id==='gewerbe'&&runter?5:0 }); }
    if (p.art==='hausverkauf') { const g=hauspreis(s,p.id); delete s.geb[p.id]; return wirke(s,{ g, v:{mia:-3,wehr:-2} }); }
    if (p.art==='umwidmen') { const alt=landWert(s,p.land), wem=l.von; l.nutzung=p.zu; const mehr=landWert(s,p.land)-alt; return wirke(s,wem==='radtke'&&mehr>1?{ r:4, v:{radtke:9/(1+(s.einmal.umw=(s.einmal.umw||0)+1)*.6),sauer:-3,mia:-1} }:wem==='kirche'&&mehr>1?{ v:{sauer:2} }:{}); }
    if (p.art==='kauf') { const k=kaufpreis(s,p.land), wer=l.von; if (s.g<k) return null; l.von='gemeinde'; return wirke(s,{ g:-k, u:l.nutzung==='wald'?1:0, v:wer==='radtke'?{radtke:3}:{} }); }
    if (p.art==='verkauf') { const g=verkaufspreis(s,p.land); l.von='privat'; if (l.nutzung==='wald') return wirke(s,{ g, u:-2, v:{mia:-2} }); if (l.nutzung==='wohnen') s.pbau.push({ land:p.land, bau:'haeuser', firma:'Neue Nachbarn', steuer:.45, fx:{e:11,k:2,u:-3}, von:s.tag, bis:s.tag+18 }); return wirke(s,{ g }); }
    const a=antrag(p.id), { fx, steuer, g }=antragWert(s,p); fx.v={}; for (const id of ids) { const x=laune(s,p,id); if (Math.abs(x)>=.8) fx.v[id]=x*SCHWER.nachbarn*(x<0?1.5:.8); }
    const wem=l.von; l.von='privat'; l.nutzung=a.nutzung; s.pbau.push({ land:p.land, bau:a.bau, id:a.id, firma:a.firma, steuer, fx, von:s.tag, bis:s.tag+14 }); s.antraege[a.id]='ja'; return wirke(s,{ g, v:wem==='radtke'?{radtke:5}:{} });
  }
  function sitzung(s) {
    const erg=[]; for (const p of s.rat.splice(0)) { const n=titel(s,p), st=Object.fromEntries(ids.map(id=>[id,neigung(s,p,id)+(Math.random()-.5)*1.4>0])), ja=ids.filter(id=>st[id]).length; let ok=ja>=3, d=null, grund='';
      if (ok) { d=fuehreAus(s,p); if (!d) { ok=false; grund='Dafür fehlt jetzt das Geld.'; } } else if (p.art==='antrag') s.antraege[p.id]='rat-nein'; erg.push({ n, st, ja, ok, d, grund }); s.protokoll.unshift({ t:s.tag, n, ja, ok, st }); }
    s.protokoll.length=Math.min(8,s.protokoll.length); return erg;
  }
  const betriebswert = s => s.p + AUSBAU.reduce((n,a)=>n+(s.ausbau[a.id]?a.kosten*.6:0),0);
  const zuzug = s => klemm((s.w-34)/8+(s.k-26)/14+(s.t-15)/30+(s.u-20)/30,-5,8);

  // Ein Tag vergeht. Gibt zurück, was passiert ist.
  function tag(s) {
    if (s.phase!=='spiel') return [];
    const m=[], f=1/VJ, plus=(id,x)=>{ s.vertrauen[id]=klemm(s.vertrauen[id]+x); }, alle=x=>ids.forEach(id=>plus(id,x)), einmal=(k,t)=>{ if (!s.einmal[k]) { s.einmal[k]=1; m.push({ art:'hinweis', t }); } };
    s.tag++; s.q=Math.min(QUARTALE.length-1,Math.floor(s.tag/VJ));
    s.p+=backbilanz(s).gewinn*f; s.g+=einnahmen(s)*f;
    for (const b of s.bau.filter(b=>s.tag>=b.bis)) { s.bau.splice(s.bau.indexOf(b),1); m.push(fertig(s,b)); }
    if (s.ich && s.tag>=s.ich.bis) { const i=s.ich; s.ich=null; m.push(getan(s,i)); }
    for (const [l,z,back] of [[s.eu,proj],[s.euB,aus,true]]) for (const id in l) if (typeof l[id]==='number' && s.tag>=l[id]) { l[id]='ja'; m.push({ art:'eu', id, back:!!back, t:`Die EU zahlt ${z(id).eu} % für „${z(id).name}“!`, d:{v:{}} }); }
    for (const b of s.pbau.filter(b=>s.tag>=b.bis)) { s.pbau.splice(s.pbau.indexOf(b),1); const l=s.land[b.land], a=b.id&&antrag(b.id); l.bau=b.bau; l.firma=b.firma; l.steuer=b.steuer; l.antrag=b.id||null; if (a?.flag) s.flags[a.flag]=true; if (a) merke(s,a.merk); m.push({ art:'gebaut', land:b.land, t:a?`${a.firma} ist eingezogen.`:'Neue Nachbarn sind eingezogen.', d:wirke(s,b.fx) }); }
    for (const id in s.geb) { const g=s.geb[id], alt=g.z; g.z=Math.max(5,g.z-f*(G.gebaeude[id]?4:3)); if (alt>=20&&g.z<20) m.push({ art:'hinweis', t:`${gebName(id)} verfällt. Jemand sollte sanieren.` }); if (g.z<20) alle(-.35*f); }
    for (const [e,wer] of [['land','Das Land fördert jetzt'],['kreis','Der Landkreis fördert jetzt'],['kritisch','Der Landkreis schaut jetzt genau hin']]) if (s.tag%G.politik.dauer[e]===0&&s.tag<ENDE) m.push({ art:'hinweis', t:`${wer}: ${politik(s)[e].n}.` });
    if (s.g<0) { alle(-2.5*f); einmal('leer','Die Gemeindekasse ist leer. Das Dorf ist besorgt.'); } else if (s.g>1) delete s.einmal.leer;
    for (const id in G.steuern) { const x=G.steuern[id], d=s.steuer[id]-x.start, q=(d<0?.5:1)*d*f; if (!d) continue; for (const w in x.lauf) plus(w,x.lauf[w]*q); for (const k in x.wert||{}) s[k]=klemm(s[k]+x.wert[k]*q); }
    if (s.miete==='teuer') { plus('mia',-1.6*f); plus('wehr',-1*f); } if (s.miete==='billig') { plus('mia',1*f); plus('wehr',.6*f); }
    s.zu+=zuzug(s)*f; const z=Math.trunc(s.zu); if (z) { s.zu-=z; s.e+=z; }
    for (const id of ids) { const v=s.vertrauen[id]; plus(id,-f*(s.r/22*(id==='sauer'?1.4:1)+SCHWER.grund+s.tag/VJ*SCHWER.jeQuartal+Math.max(0,v-55)*.05)); }
    for (const k of ['w','k','t','u']) s[k]=klemm(s[k]-f*(.8+Math.max(0,s[k]-50)*.02));
    for (const id of ids) { const lang=s.tag-s.beachtet[id]; if (lang>=SCHWER.vergessenNach*VJ) { plus(id,-SCHWER.vergessen*f); if (lang===SCHWER.vergessenNach*VJ) m.push({ art:'traurig', wer:id, t:`${LEUTE[id].name.split(' ')[0]} fühlt sich vergessen.` }); } }
    if (s.p<3) { alle(-SCHWER.laden*f); einmal('mehl','Dir fehlt Geld für Mehl. Back eine Nacht durch!'); } else if (s.p>6) delete s.einmal.mehl;
    if (s.r<20) { const stolz=klemm((betriebswert(s)-24)*SCHWER.stolz,0,SCHWER.stolzMax); alle(stolz*f); if (stolz>=1) einmal('stolz','Das Dorf ist stolz auf deine Bäckerei.'); }
    if (s.r>=30) einmal('gerede','Alle reden über deine Geschäfte. Das kostet Vertrauen.'); else if (s.r<22) delete s.einmal.gerede;
    if (s.preis==='billig') { plus('sauer',1.6*f); plus('mia',.8*f); plus('wehr',.8*f); } if (s.preis==='teuer') { s.r=klemm(s.r+f); plus('sauer',-2.5*f); plus('mia',-1.2*f); plus('wehr',-f); }
    s.r=klemm(s.r-2*f);
    if (s.flags.versprechen && s.tag-s.flags.versprochenIn>=3*VJ) { s.flags.versprechen=false; wirke(s,{r:5,v:{mia:-22,sauer:-3}}); merke(s,{mia:'Du hast einen Jugendclub versprochen. Ich habe den Screenshot noch.'}); m.push({ art:'traurig', wer:'mia', t:'Der versprochene Jugendclub fehlt. Mia ist enttäuscht.' }); }
    for (const o of s.offen.filter(o=>s.tag>=o.bis)) { s.offen.splice(s.offen.indexOf(o),1); if (o.art==='antrag') { s.antraege[o.id]='weg'; m.push({ art:'hinweis', t:`${antrag(o.id).firma} hat keine Antwort bekommen und baut woanders.` }); s.w=klemm(s.w-1.5); continue; } if (o.art==='gross') s.wahlen[o.id]=-1; plus(o.wer,-(o.art==='gross'?SCHWER.verpasst:SCHWER.ignoriert)); m.push({ art:'traurig', wer:o.wer, t:`${LEUTE[o.wer].name.split(' ')[0]} hat umsonst auf dich gewartet.` }); }
    const t=s.tag%VJ, art={ 2:'gross', 11:'post', 20:'post' }[t];
    if (art && s.tag<ENDE-6) { const o=melde(s,art); if (o) m.push({ art:'anliegen', o }); }
    if (t===15 && s.tag<ENDE-25) { const o=meldeAntrag(s); if (o) m.push({ art:'anliegen', o }); }
    if (s.tag%10===6 && s.rat.length) m.push({ art:'rat', erg:sitzung(s) });
    if (s.fund && s.tag>=s.fund.bis) s.fund=null;
    if (!s.fund && s.tag>4 && Math.random()<.1) { const l=Object.keys(FUNDE); s.fund={ id:l[Math.floor(Math.random()*l.length)], ort:Math.floor(Math.random()*12), bis:s.tag+9 }; }
    if (s.tag===ENDE-VJ) m.push({ art:'hinweis', t:'In drei Monaten ist Wahl!' });
    if (s.p<-6) { s.phase='pleite'; m.push({ art:'ende' }); } else if (s.tag>=ENDE) { s.phase='wahl'; m.push({ art:'ende' }); }
    return m;
  }
  const datum = s => { const t=Math.min(s.tag,ENDE-1), m=Math.floor(t/10); return { monat:MONATE[m%12], jahr:2026+Math.floor((m+6)/12), zeit:QUARTALE[Math.floor(t/VJ)].split(' ')[0] }; };

  const mittel = s => ids.reduce((n,id)=>n+s.vertrauen[id],0)/5, entwicklung = s => (s.w+s.k+s.t+s.u)/4;
  function wahl(s) {
    const anteil=klemm(SCHWER.sockel+mittel(s)*SCHWER.vertrauen+entwicklung(s)*SCHWER.entw-Math.max(0,s.r-15)*0.18, 4, 94);
    const freund=s.vertrauen.radtke>=60, sieg=anteil>50, reich=betriebswert(s)>=85, blueht=entwicklung(s)>=57;
    const gegner=freund?'Dr. Volker Brandes, Unternehmensberater aus Berlin':'Horst Radtke';
    const titel = sieg ? (reich&&blueht?'Der goldene Bäcker von Mürbow':blueht?'Der Bürgermeister, der sein Dorf geweckt hat':reich?'Bürgermeister mit gut gefüllter Brotdose':'Noch einmal fünf Jahre')
      : (reich&&s.r>=30?'Reich geworden, abgewählt':blueht?'Das Dorf blüht, dein Stuhl ist weg':reich?'Dann eben nur noch Bäcker':'Zurück an den Ofen');
    return { anteil, sieg, gegner, freund, reich, blueht, titel };
  }
  return { SCHWER, QUARTALE, VJ, ENDE, TRUPPS, DAUER, LEUTE, PROJEKTE, AUSBAU, GRUPPEN:B.gruppen, EREIGNISSE, POST, AKTIONEN, FUNDE, neu, lade, wert, zahlbar, suche, kannWahl, antworte, fehlt, kostet, kostetB, dauer, baut, frei, hindert, baue, tue, kannIch, wieder, beantrage, hebeAuf, backbilanz, einnahmen, betriebswert, zuzug, haushalt, gebName, gebFix, sanierKosten, saniere, landWert, selbst, belegt, angefragt, antragWert, firmenSteuer:(s,x)=>x*SCHWER.firmen*gewFaktor(s), STEUERN:G.steuern, ertrag, bebaue, hausMiete:(s,id)=>G.gebaeude[id].miete*(s.geb[id].z<30?.6:1)*MIETE[s.miete], antrag, prognose, naechsteSitzung, titel, kaufpreis, verkaufspreis, hauspreis, verkauftNicht, kannPunkt, insRat, entscheide, LAND:G.land, politik, zuschuss, bremst, landDaten, haltung, RAT:G.rat, NUTZUNG:G.nutzung, BESITZER:G.besitzer, tag, datum, mittel, entwicklung, wahl, proj, aus };
})();
if (typeof module!=='undefined') module.exports=Spiel;
