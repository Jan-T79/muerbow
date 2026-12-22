// Land, Bauanträge und Gebäude der Gemeinde. Geld in 10.000 €, laufende Beträge je Vierteljahr.
const Gemeinde = {
  besitzer: { gemeinde:'Gemeinde', radtke:'Agrarbetrieb Radtke', kirche:'Kirche', privat:'Privat', landesforst:'Landesforst Brandenburg', du:'Du' },
  // f: Faktor auf den Grundwert. Aus Ackerland Bauland zu machen, macht den Boden teuer
  nutzung: { acker:{ n:'Ackerland', f:1 }, wiese:{ n:'Wiese', f:1 }, erholung:{ n:'Park und Erholung', f:.9 }, gewerbe:{ n:'Gewerbe', f:2 }, wohnen:{ n:'Bauland für Wohnungen', f:2.8 }, wald:{ n:'Wald', f:1, fest:1 } },
  // Was Landkreis und Land gerade wollen. Das wechselt im Lauf der Partie; ids: Projekte, die dann Zuschuss bekommen
  politik: {
    anteil:{ land:.25, kreis:.15 }, dauer:{ land:130, kreis:80, kritisch:100 },
    themen:{
      klima:{ n:'Klima und Energie', t:'Weg vom Öl, hin zu Sonne und Wind.', ids:['solar','waerme','wind','lade','rad'], energie:1 },
      familie:{ n:'Familien und Jugend', t:'Dörfer brauchen Kinder, und Kinder brauchen Platz.', ids:['kita','spielplatz','club','skate','sport'] },
      sicher:{ n:'Sicherheit und Gesundheit', t:'Hilfe muss auch auf dem Dorf schnell da sein.', ids:['wache','arzt','laternen','flutlicht'] },
      gaeste:{ n:'Tourismus', t:'Brandenburg hat 3.000 Seen. Das soll sich herumsprechen.', ids:['steg','boote','camping','rast','museum','turm'] },
      arbeit:{ n:'Arbeit und schnelles Netz', t:'Wer hier wohnt, soll auch hier arbeiten können.', ids:['gewerbe','cowork','gruender','glasfaser','hofladen'] },
      wege:{ n:'Straßen und Bus', t:'Ohne gute Straßen und Busse bleibt das Dorf abgehängt.', ids:['strasse','bus','laternen','rad'] },
      kern:{ n:'Lebendige Ortskerne', t:'Leere Häuser in der Mitte sind schlechte Werbung.', ids:['platz','markt','buehne','museum'], sanieren:1 },
      wohnen:{ n:'Bezahlbares Wohnen', t:'Gemeinden sollen wieder selbst Wohnungen bauen.', ids:[], wohnen:1, sanieren:1 },
    },
    kritisch:{
      natur:{ n:'Naturschutz', t:'Am Wasser und im Wald prüft der Kreis jetzt ganz genau.', ids:['wind','steg','boote','camping'] },
      laerm:{ n:'Lärmschutz', t:'Was laut ist, braucht jetzt ein Gutachten.', ids:['skate','sport','flutlicht','buehne','club'] },
      flaeche:{ n:'Flächen sparen', t:'Der Kreis will nicht, dass jede Wiese zugebaut wird.', ids:['gewerbe','gruender','camping','lade'] },
      denkmal:{ n:'Denkmalschutz', t:'Der Kreis entdeckt sein Herz für alte Mauern.', ids:['cowork','solar','platz','wache'] },
    } },
  // Der Gemeinderat. ziel und sorge stehen auf der Seite des Mitglieds, die Haltungen kommen aus den echten Abstimmungsregeln
  rat: {
    wirtin:{ liste:'Wählergruppe Gastlichkeit', kurz:'Gäste und volle Tische', ziel:'Mürbow soll ein Ort sein, an dem man anhält. Jeder Gast isst irgendwann bei mir.', sorge:'Hohe Steuern und Fabriken, die man bis zur Terrasse riecht.' },
    wehr:{ liste:'Freie Wähler Feuerwehr', kurz:'Familien und Zusammenhalt', ziel:'Wir brauchen junge Familien, sonst fährt das Löschfahrzeug bald keiner mehr.', sorge:'Dass die Gemeinde ihre Häuser verkauft und am Ende nichts mehr hat.' },
    sauer:{ liste:'Bürgerliste Ruhe und Ordnung', kurz:'Ruhe und sparsame Kasse', ziel:'Es soll ruhig bleiben, grün und bezahlbar. Und die Hunde gehören an die Leine.', sorge:'Lieferwagen, Baulärm und Steuern auf mein Häuschen.' },
    mia:{ liste:'Stimme der Jugend', kurz:'Umwelt und etwas los', ziel:'Bezahlbare Wohnungen, saubere Energie und ein Grund, abends rauszugehen.', sorge:'Zäune am See und Gemeindehäuser, die an Investoren gehen.' },
    radtke:{ liste:'Bauernbund', kurz:'Betriebe und sein Land', ziel:'Betriebe müssen arbeiten können. Und wenn mein Acker Bauland wird, sage ich nicht Nein.', sorge:'Grundsteuer A. Und Parks, wo man Weizen anbauen könnte.' },
  },
  themen: { wohnen:'Neues Bauland', gewerbe:'Neue Gewerbeflächen', erholung:'Parks statt Äcker', acker:'Ackerland erhalten', kauf:'Gemeinde kauft Land', verkauf:'Gemeinde verkauft Land', hausverkauf:'Gemeindehäuser verkaufen' },
  // x, y, w, d: Lage auf der Karte. frucht: was auf dem Acker wächst
  dorfland: [
    { id:'ostfeld', name:'Ostfeld', x:23.4,y:16,w:7.5,d:5, ha:'2,4', wert:3, von:'radtke', nutzung:'acker', frucht:'korn' },
    { id:'suedfeld', name:'Südfeld', x:23.4,y:21.8,w:7.5,d:5, ha:'2,4', wert:2.6, von:'gemeinde', nutzung:'acker', frucht:'acker' },
    { id:'seewiese', name:'Seewiese', x:23.3,y:.9,w:3.6,d:3.4, ha:'0,8', wert:3.4, von:'gemeinde', nutzung:'wiese' },
    { id:'rapsfeld', name:'Rapsfeld', x:27.7,y:1,w:7,d:5.6, ha:'2,5', wert:2.4, von:'radtke', nutzung:'acker', frucht:'raps' },
    { id:'westacker', name:'Westacker', x:-12.5,y:1.5,w:7.8,d:5.4, ha:'2,7', wert:2.2, von:'radtke', nutzung:'acker', frucht:'acker' },
    { id:'koppel', name:'Hofkoppel', x:-9,y:16.6,w:7.6,d:5, ha:'2,4', wert:2.4, von:'radtke', nutzung:'acker', frucht:'raps' },
    { id:'garten', name:'Gärtnerei Süd', x:16.5,y:24,w:6,d:4.6, ha:'1,7', wert:2.6, von:'privat', nutzung:'acker', frucht:'gemuese' },
    { id:'lpg', name:'Alte LPG', x:.2,y:20.2,w:4.8,d:2.6, ha:'0,8', wert:1.6, von:'gemeinde', nutzung:'gewerbe', ruine:1 },
    { id:'pfarrland', name:'Pfarrwiese', x:5.2,y:1.9,w:4,d:3.2, ha:'0,8', wert:2, von:'kirche', nutzung:'wiese' },
  ],
  // Was die Gemeinde selbst auf ihr Land bauen kann
  selbst: {
    wohnen:{ bau:'gemeindehaus', name:'Gemeindewohnungen', kosten:9, miete:.75, fx:{e:10,k:2,v:{mia:4,wehr:3,wirtin:2}} },
    gewerbe:{ bau:'miethalle', name:'Halle zum Vermieten', kosten:8, miete:.8, fx:{w:7,v:{radtke:4,wehr:1}} },
    erholung:{ bau:'park', name:'Dorfpark', kosten:4, miete:0, fx:{k:6,u:5,t:3,v:{sauer:4,mia:3,wirtin:2}} } },
  // Bauanträge. nutzung: was dort erlaubt sein muss. steuer: Gewerbe- und Grundsteuer je Vierteljahr. laune: wie der Rat dazu steht (-3 bis 3)
  antraege: [
    { id:'siedlung', firma:'Haus & Hof Wohnbau', was:'Acht Einfamilienhäuser', text:'Junge Familien suchen Platz. Sie bringen Kinder, Hunde und Trampoline mit.', nutzung:'wohnen', bau:'haeuser', land:['ostfeld','suedfeld','garten'], steuer:.5, fx:{e:14,k:3,u:-4}, laune:{wehr:2,wirtin:1,sauer:-2}, merk:{wehr:'Aus der neuen Siedlung kommen vier Kinder zur Jugendfeuerwehr.'} },
    { id:'betongold', firma:'Betongold Berlin AG', was:'Luxuswohnungen am See', text:'Mit Tiefgarage und Zaun bis ans Wasser. „Sehr exklusiv“, sagt der Herr im Anzug.', nutzung:'wohnen', bau:'luxus', land:['seewiese'], bonus:4, steuer:.7, fx:{e:5,w:2,t:-6,u:-6,r:4}, laune:{radtke:1,sauer:-2,mia:-3,wirtin:-2,wehr:-1}, merk:{mia:'Am Ostufer steht jetzt ein Zaun. Danke auch.'} },
    { id:'ferien', firma:'Seeluft Ferienpark', was:'Sechs Ferienhäuser', text:'Holzhäuser mit Kamin und Blick ins Grüne. Die Gäste brauchen morgens Brötchen.', nutzung:'erholung', bau:'ferien', land:['seewiese','pfarrland'], steuer:.6, fx:{t:10,w:4,u:-2}, laune:{wirtin:3,sauer:-1,mia:1}, merk:{wirtin:'Die Ferienhausgäste sitzen jeden Abend bei mir.'} },
    { id:'paket', firma:'Paketblitz', was:'Paketzentrum', text:'60 Arbeitsplätze und 200 Lieferwagen am Tag. Beides stimmt.', nutzung:'gewerbe', bau:'halle', schild:'Paketblitz', farbe:'#e0a24a', land:['ostfeld','suedfeld'], steuer:1.5, fx:{w:13,u:-9,k:-3}, laune:{radtke:2,sauer:-3,mia:-1,wehr:1}, merk:{sauer:'Lieferwagen! Alle vier Minuten! Ich habe gezählt.'} },
    { id:'solarpark', firma:'Sonnenkraft Nord', was:'Solarpark', text:'Strom für 900 Haushalte. Unter den Platten dürfen Schafe wohnen.', nutzung:'gewerbe', bau:'solarfeld', land:['westacker','rapsfeld','suedfeld'], steuer:.7, fx:{u:12,t:-2,w:1}, laune:{mia:3,wehr:1,sauer:-1,radtke:-1}, merk:{mia:'Schafe unter Solarplatten. Mein bestes Video.'} },
    { id:'stall', firma:'Happy Ei GmbH', was:'Stall für 40.000 Hühner', text:'Glücklich sind sie laut Prospekt alle. Der Wind kommt meistens von dort.', nutzung:'gewerbe', bau:'stall', land:['koppel','westacker'], steuer:.9, fx:{w:6,u:-11,t:-6}, laune:{radtke:3,sauer:-3,mia:-3,wirtin:-2,wehr:0}, merk:{wirtin:'Bei Westwind isst auf meiner Terrasse keiner mehr.'} },
    { id:'senioren', firma:'Haus Abendrot', was:'Seniorenresidenz', text:'Vierzig Zimmer, ein Garten und Tanztee am Donnerstag.', nutzung:'wohnen', bau:'heim', land:['pfarrland','garten','ostfeld'], steuer:.5, fx:{w:7,e:9,k:3}, laune:{sauer:3,wehr:1,wirtin:1,mia:-1}, merk:{sauer:'Tanztee, jeden Donnerstag. Mehr sage ich nicht.'} },
    { id:'brauerei', firma:'Mürbräu', was:'Kleine Brauerei', text:'Zwei Freunde, ein Kessel und ein Bier namens „Schlagloch“.', nutzung:'gewerbe', bau:'halle', schild:'Mürbräu', farbe:'#b5674e', land:['lpg','garten'], steuer:.6, fx:{w:6,t:6,k:3}, laune:{wehr:3,mia:2,wirtin:1,radtke:1}, merk:{wehr:'Das „Schlagloch“ schmeckt. Die Kameraden sind zufrieden.'} },
    { id:'golf', firma:'Grüne Kugel', was:'Golfplatz', text:'Neun Löcher, viel Wasser und Gäste mit karierten Hosen.', nutzung:'erholung', bau:'golf', land:['rapsfeld','westacker'], steuer:.7, fx:{t:9,w:3,u:-6}, laune:{wirtin:3,sauer:-1,mia:-2,radtke:-1}, merk:{wirtin:'Golfspieler trinken Wein. Den teuren!'} },
    { id:'tischler', firma:'Holz & Hobel', was:'Tischlerei', text:'Eine Meisterin mit fünf Leuten sucht eine Halle. Und einen Azubi.', nutzung:'gewerbe', bau:'halle', schild:'Holz & Hobel', farbe:'#c98f55', land:['lpg','ostfeld'], steuer:.5, fx:{w:8,k:1}, laune:{radtke:2,wehr:2,mia:1,sauer:1,wirtin:1}, merk:{wehr:'Die Tischlerei hat uns neue Bänke gebaut.'} },
    { id:'server', firma:'Serverland', was:'Rechenzentrum', text:'Ein großer Kasten voller Computer. Er zahlt gut und brummt leise.', nutzung:'gewerbe', bau:'halle', schild:'Serverland', farbe:'#6f8797', land:['suedfeld','lpg'], steuer:2.4, wenn:s=>!!s.gebaut.glasfaser, fx:{w:4,u:-8}, laune:{radtke:1,mia:1,sauer:-2,wehr:1}, merk:{sauer:'Es brummt. Ein F. Ganz leise. Immer.'} },
    { id:'tiny', firma:'Klein & Fein', was:'Tiny-House-Siedlung', text:'Winzige Häuser, große Pflanzen. Die Bewohner machen Yoga vor der Tür.', nutzung:'wohnen', bau:'ferien', land:['pfarrland','seewiese'], steuer:.4, fx:{e:8,k:4,u:3}, laune:{mia:3,wirtin:1,sauer:-2,radtke:-1}, merk:{mia:'Die Tiny-House-Leute sind lustig. Endlich neue Gesichter.'} },
    { id:'genossen', firma:'Wohnglück eG', was:'Bezahlbare Mietwohnungen', text:'Eine Genossenschaft will Wohnungen bauen, die sich auch Mia später leisten kann.', nutzung:'wohnen', bau:'mietshaus', land:['garten','suedfeld','ostfeld'], steuer:.4, fx:{e:12,k:4,u:-2}, laune:{mia:2,wehr:2,wirtin:1,radtke:-1}, merk:{mia:'Vielleicht bleibe ich doch hier. Die Wohnungen sind okay.'} },
    { id:'kruemel', firma:'Großbäckerei Krümelmann', was:'Backfabrik mit Werksverkauf', text:'45 Arbeitsplätze. Und Schrippen für 19 Cent, 600 Meter von deinem Laden.', nutzung:'gewerbe', bau:'halle', schild:'Krümelmann', farbe:'#d8523e', land:['lpg','ostfeld'], steuer:1.3, flag:'kruemel', eigen:1, fx:{w:11,u:-3}, laune:{sauer:3,radtke:2,mia:1,wehr:1,wirtin:0}, merk:{sauer:'19 Cent. Ich sage nichts. Ich kaufe nur.'} },
  ],
  // Steuern, die eine Gemeinde selbst festlegt. stufen: [Anzeige, Zahl], start: Stufe am Anfang. mehr: Laune im Rat, wenn es teurer wird. lauf: was eine hohe Stufe je Vierteljahr kostet
  steuern: {
    grundB:{ n:'Grundsteuer B', kurz:'Häuser und Wohnungen', text:'Zahlen alle, die ein Haus oder eine Wohnung haben. Mieter zahlen sie mit den Nebenkosten.', stufen:[['300 %',300],['400 %',400],['500 %',500]], start:1, mehr:{sauer:-2.5,wehr:-1.5,wirtin:-1,mia:-.5,radtke:-1}, lauf:{sauer:-1,wehr:-.6,wirtin:-.4,mia:-.3,radtke:-.4} },
    grundA:{ n:'Grundsteuer A', kurz:'Äcker und Höfe', text:'Zahlt die Landwirtschaft für ihre Flächen. In Mürbow heißt das vor allem: Radtke.', stufen:[['200 %',200],['300 %',300],['400 %',400]], start:1, mehr:{radtke:-4.5,sauer:.5,mia:1,wehr:-.5,wirtin:-.3}, lauf:{radtke:-1.4} },
    gewerbe:{ n:'Gewerbesteuer', kurz:'Betriebe, auch deiner', text:'Zahlen die Betriebe von ihrem Gewinn, auch deine Bäckerei. Niedrige Sätze locken Firmen an. Senkst du sie, redet das Dorf über den Bäcker im Rathaus.', stufen:[['250 %',250],['320 %',320],['400 %',400]], start:1, mehr:{radtke:-2,wirtin:-3,sauer:1,mia:.6,wehr:.3}, lauf:{radtke:-.6,wirtin:-1.2}, wert:{w:-1.2} },
    hund:{ n:'Hundesteuer', kurz:'60 Hunde', text:'Bringt kaum Geld, aber viel Gesprächsstoff.', stufen:[['30 € im Jahr',30],['50 € im Jahr',50],['90 € im Jahr',90]], start:1, mehr:{sauer:2,wehr:-2,radtke:-1.5,mia:-.6,wirtin:.3}, lauf:{wehr:-.4,radtke:-.3} },
    zweit:{ n:'Zweitwohnungsteuer', kurz:'Wochenendhäuser', text:'Zahlen Leute, die hier nur ein Wochenendhaus haben. Sie wählen nicht in Mürbow, kaufen aber Kuchen.', stufen:[['keine',0],['10 % der Miete',10],['15 % der Miete',15]], start:0, mehr:{sauer:2,wehr:1.3,mia:1,radtke:-.4,wirtin:-2}, lauf:{wirtin:-.5}, wert:{t:-.6} },
    gast:{ n:'Gästebeitrag', kurz:'Übernachtungen', text:'Zahlen Gäste für jede Nacht. Das Geld ist für Wege, Badestelle und Feste gedacht.', stufen:[['keiner',0],['1 € je Nacht',1],['2 € je Nacht',2]], start:0, ab:30, mehr:{wirtin:-2.5,sauer:1.5,wehr:.8,mia:.6,radtke:.6}, lauf:{wirtin:-.6}, wert:{t:-.7} },
  },
  // Gebäude, die der Gemeinde von Anfang an gehören. fix: laufende Kosten, wert: Grundlage für die Sanierung
  gebaeude: {
    rathaus:{ text:'Dein Büro, das Archiv und eine Kaffeemaschine von 1998. Durchs Dach zieht es ein bisschen.', name:'Rathaus', ort:'gemeinde', z:46, fix:.42, wert:12 }, schuppen:{ text:'Hier steht das Löschfahrzeug. Es passt gerade so hinein, wenn alle den Bauch einziehen.', name:'Feuerwehrschuppen', ort:'schuppen', z:28, fix:.22, wert:5, weg:'wache' }, speicher:{ text:'Früher lag hier Getreide, heute wohnen Tauben drin. Die dicken Mauern sind noch gut.', name:'Alter Speicher', ort:'speicher', z:20, fix:.2, wert:8, weg:'cowork' },
    wohnA:{ text:'Zwei Wohnungen, beide vermietet. Die Mieter mögen den Garten und das Haus fast genauso.', name:'Gemeindehaus Nr. 7', ort:'h1', z:52, fix:.1, wert:6, miete:.34 }, wohnB:{ text:'Zwei Wohnungen, beide vermietet. Die Heizung klopft nachts, manchmal im Takt.', name:'Gemeindehaus Nr. 21', ort:'h3', z:34, fix:.12, wert:6, miete:.34 } },
  // Diese Dorfprojekte sind Gebäude mit Unterhalt und Zustand; alles andere kostet pauschal
  betrieb: { wache:.3, kita:.42, club:.2, sport:.18, museum:.2, arzt:.12, cowork:.2, gewerbe:.16, gruender:.24, waerme:.2, buehne:.1 },
};
// Zu den neun Grundstücken mit eigener Geschichte kommt das übrige freie Land aus dem Flurplan
Gemeinde.land = [...Gemeinde.dorfland, ...(typeof module!=='undefined'&&typeof require!=='undefined' ? (()=>{ try { return require('./flur.js'); } catch { return { land:[] }; } })() : Flur).land];
if (typeof module!=='undefined') module.exports=Gemeinde;
