// Musik und Geräusche, alles im Browser erzeugt, keine Tondateien
const Ton = (() => {
  // Eigene Melodie im Dreivierteltakt. Je Takt: Akkord und Töne als [Note, Schläge], 60 = C
  const A=[['C',[64,1],[67,1],[72,1]],['F',[69,2],[72,1]],['C',[67,2],[64,1]],['G',[62,3]],['C',[64,1],[67,1],[72,1]],['F',[74,1],[72,1],[69,1]],['G',[67,1],[71,1],[74,1]],['C',[72,3]]];
  const B=[['a',[76,2],[74,1]],['F',[72,1],[69,1],[65,1]],['C',[67,2],[64,1]],['G',[62,1],[64,1],[67,1]],['a',[69,2],[72,1]],['F',[69,1],[72,1],[77,1]],['G',[76,1],[74,1],[71,1]],['C',[72,3]]];
  const Z=[['F',[69,3]],['C',[67,3]],['G',[62,2],[67,1]],['C',[64,3]],['F'],['C'],['G'],['C']]; // ruhiges Zwischenspiel
  const LIED=[...A,...A,...B,...A,...Z];
  const AKKORD={ C:[48,64,67], F:[53,65,69], G:[43,62,67], a:[45,64,69] };
  const ZEIT={ Sommer:{bpm:126,um:0,art:'akkordeon'}, Herbst:{bpm:106,um:-3,moll:true,art:'akkordeon'}, Winter:{bpm:96,um:5,art:'spieluhr'}, Frühjahr:{bpm:134,um:2,art:'zupf'} };
  const hz=n=>440*2**((n-69)/12), moll=n=>({4:n-1,9:n-1,11:n-1}[n%12]??n);

  function note(c,ziel,t,f,dauer,laut,art) {
    const g=c.createGain(); g.connect(ziel); g.gain.setValueAtTime(0,t);
    const osz=(typ,freq,anteil=1,ende)=>{ const o=c.createOscillator(), a=c.createGain(); o.type=typ; o.frequency.value=freq; a.gain.value=anteil; o.connect(a); a.connect(g); o.start(t); o.stop(ende); return o; };
    if (art==='akkordeon') {
      const tp=c.createBiquadFilter(); tp.type='lowpass'; tp.frequency.value=1500; g.disconnect(); g.connect(tp); tp.connect(ziel);
      g.gain.linearRampToValueAtTime(laut*.55,t+.05); g.gain.setValueAtTime(laut*.5,t+Math.max(.06,dauer-.08)); g.gain.linearRampToValueAtTime(0,t+dauer+.06);
      osz('sawtooth',f*.997,.5,t+dauer+.1); osz('sawtooth',f*1.003,.5,t+dauer+.1);
    } else {
      const aus=art==='spieluhr'?1.8:art==='bass'?.5:.7;
      g.gain.linearRampToValueAtTime(laut,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+aus);
      osz(art==='spieluhr'?'sine':'triangle',f,1,t+aus); if (art==='spieluhr') osz('sine',f*4,.18,t+aus);
    }
  }
  // spielt einen Takt und gibt seine Länge zurück
  function takt(c,ziel,t,i,z) {
    const s=ZEIT[z], schlag=60/s.bpm, [akk,...mel]=LIED[i%LIED.length], ton=n=>hz((s.moll?moll(n):n)+s.um), [b,...rest]=AKKORD[akk];
    note(c,ziel,t,ton(b),1,.34,'bass');
    for (const k of [1,2]) for (const n of rest) note(c,ziel,t+k*schlag,ton(n),1,.09,'zupf');
    let p=0; for (const [n,d] of mel) { note(c,ziel,t+p*schlag,ton(n+(s.art==='spieluhr'?12:0)),d*schlag*.92,s.art==='spieluhr'?.22:.3,s.art); p+=d; }
    return 3*schlag;
  }

  function schlagton(c,z,t,f,laut,aus,typ='sine',nach) { const o=c.createOscillator(), g=c.createGain(); o.type=typ; o.frequency.setValueAtTime(f,t); if(nach) o.frequency.exponentialRampToValueAtTime(nach,t+aus); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(laut,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+aus); o.connect(g); g.connect(z); o.start(t); o.stop(t+aus); }
  function rauschen(c,z,t,f,laut,aus,q=1) { const n=Math.ceil(c.sampleRate*aus), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n)**2; const s=c.createBufferSource(), fi=c.createBiquadFilter(), g=c.createGain(); s.buffer=b; fi.type='bandpass'; fi.frequency.value=f; fi.Q.value=q; g.gain.value=laut; s.connect(fi); fi.connect(g); g.connect(z); s.start(t); }
  const glocke=(c,z,t,f,l,aus)=>[[.5,.5],[1,1],[1.2,.55],[1.5,.4],[2,.45],[2.7,.2]].forEach(([m,a])=>schlagton(c,z,t,f*m,l*a,aus/(.6+m*.5)));
  const KLANG={
    klick:(c,z,t)=>schlagton(c,z,t,620,.4,.07,'triangle',420),
    wahl:(c,z,t)=>{ schlagton(c,z,t,392,.2,.25,'triangle'); schlagton(c,z,t+.09,523,.2,.35,'triangle'); },
    bauen:(c,z,t)=>[0,.17,.34].forEach((d,i)=>{ rauschen(c,z,t+d,1700,.9,.07,1.5); schlagton(c,z,t+d,i===2?250:210,.4,.12,'triangle',110); }),
    kasse:(c,z,t)=>{ rauschen(c,z,t,3200,.4,.06,2); glocke(c,z,t+.07,1568,.12,.9); [.16,.23,.29].forEach((d,i)=>schlagton(c,z,t+d,2600+i*420,.09,.13)); },
    tuer:(c,z,t)=>[0,.11,.2].forEach((d,i)=>glocke(c,z,t+d,[1865,2217,1865][i],.09,.8)),
    ofen:(c,z,t)=>{ rauschen(c,z,t,420,1.1,.7,.6); schlagton(c,z,t+.5,130,.5,.22,'sine',70); },
    papier:(c,z,t)=>{ rauschen(c,z,t,4200,.35,.16,.7); rauschen(c,z,t+.2,3400,.3,.12,.7); schlagton(c,z,t+.42,170,.45,.12,'sine',90); },
    turm:(c,z,t)=>[0,1.1].forEach(d=>glocke(c,z,t+d,294,.2,2.6)),
    storch:(c,z,t)=>{ for(let i=0;i<14;i++) rauschen(c,z,t+i*.055+i*i*.0012,1500,.9,.03,4); },
    sieg:(c,z,t)=>{ [[60,0],[64,.16],[67,.32],[72,.48],[67,.8],[72,.96]].forEach(([n,d],i)=>note(c,z,t+d,hz(n+7),i===5?1.3:.17,.34,'akkordeon')); [64,67].forEach(n=>note(c,z,t+.96,hz(n+7),1.3,.2,'akkordeon')); [.96,1.9].forEach(d=>glocke(c,z,t+d,392,.13,2.4)); },
    niederlage:(c,z,t)=>[[67,0,.4],[65,.45,.4],[63,.9,.4],[60,1.35,1.4]].forEach(([n,d,l])=>note(c,z,t+d,hz(n-5),l,.36,'akkordeon')),
  };

  let c=null, gM, gG, uhr=null, naechst=0, i=0, zeit='Sommer', laut={ musik:false, klang:false }; // beides ist aus, bis man es einschaltet
  try { Object.assign(laut,JSON.parse(localStorage.getItem('muerbow-ton3')||'{}')); } catch {}
  const PEGEL={ musik:.42, klang:.75 };
  function kette(k) { const m=k.createDynamicsCompressor(); m.threshold.value=-14; m.ratio.value=6; m.connect(k.destination); const g=p=>{ const x=k.createGain(); x.gain.value=p; x.connect(m); return x; }; return [g(PEGEL.musik),g(PEGEL.klang)]; }
  function plane() { if(!c||c.state!=='running'||!laut.musik) return; if(naechst<c.currentTime) naechst=c.currentTime+.1; while(naechst<c.currentTime+.8) naechst+=takt(c,gM,naechst,i++,zeit); }
  // nur aus einem Klick heraus aufrufen, vorher erlaubt der Browser keinen Ton
  function wecke() {
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    if(!c){ try { c=new AC(); } catch { return; } [gM,gG]=kette(c); gM.gain.value=laut.musik?PEGEL.musik:0; gG.gain.value=laut.klang?PEGEL.klang:0; uhr=setInterval(plane,150);
      document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():c.resume().catch(()=>{})); }
    if(c.state!=='running') c.resume().catch(()=>{});
  }
  function schalte(k) { laut[k]=!laut[k]; try{ localStorage.setItem('muerbow-ton3',JSON.stringify(laut)); }catch{} if(c) (k==='musik'?gM:gG).gain.setTargetAtTime(laut[k]?PEGEL[k]:0,c.currentTime,.08); }
  return { wecke, schalte, laut, stelle:z=>{ if(ZEIT[z]&&z!==zeit){ zeit=z; i=0; } }, spiele:n=>{ if(c&&laut.klang) KLANG[n]?.(c,gG,c.currentTime+.02); },
    // zum Messen ohne Lautsprecher: Ton.probe('Winter') oder Ton.probe('kasse')
    async probe(n){ const lied=ZEIT[n]; const o=new OfflineAudioContext(1,44100*(lied?20:4),44100), [m,g]=kette(o); if(lied){ let t=0,k=0; while(t<20) t+=takt(o,m,t,k++,n); } else KLANG[n](o,g,.02);
      const d=(await o.startRendering()).getChannelData(0); let sp=0,q=0,ende=0; for(let j=0;j<d.length;j++){ const x=Math.abs(d[j]); if(x>sp) sp=x; q+=x*x; if(x>.003) ende=j; } return { spitze:+sp.toFixed(2), mittel:+Math.sqrt(q/Math.max(1,ende)).toFixed(3), sekunden:+(ende/44100).toFixed(1) }; },
    namen:[...Object.keys(ZEIT),...Object.keys(KLANG)], zustand:()=>({ laeuft:c?.state, takt:i, zeit, ...laut }) };
})();
