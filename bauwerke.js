// Alles, was man bauen kann. Dorf: kosten in 10.000 €, Bäckerei: kosten in 1.000 €.
// braucht: Dorfprojekte, die vorher stehen müssen. brauchtB: Ausbauten der Bäckerei. eu: Prozent, die die EU zahlt.
// bk: zusätzliche Kundschaft für die Bäckerei. ein: laufende Einnahmen (Dorf) je Quartal
const Bauwerke = {
  gruppen: { infra:'Straßen und Energie', leben:'Leben im Dorf', reise:'Ausflug und Urlaub', arbeit:'Arbeit und Handel' },
  dorf: [
    { id:'strasse', g:'infra', name:'Dorfstraße ausbessern', kosten:8, text:'Das tiefste Schlagloch hat inzwischen einen Eintrag bei Google Maps. 4,8 Sterne.', fx:{w:6,t:2,v:{sauer:5,wehr:4,radtke:5}}, merk:{sauer:'Die Straße ist glatt. Jetzt rasen sie natürlich.'} },
    { id:'laternen', g:'infra', name:'LED-Laternen', kosten:4, eu:50, braucht:['strasse'], text:'Hell, sparsam, und sie dimmen sich, wenn niemand kommt. Also meistens.', fx:{u:5,k:2,v:{sauer:6,mia:3,wehr:2}}, merk:{sauer:'Mit den neuen Laternen sehe ich endlich, wer nachts heimkommt.'} },
    { id:'glasfaser', g:'infra', name:'Glasfaser für alle', kosten:10, eu:60, braucht:['strasse'], text:'Bisher lädt ein Foto so lange, dass man es schneller malen könnte.', fx:{w:10,e:4,v:{mia:11,wirtin:4,radtke:3,sauer:-2}}, merk:{mia:'Glasfaser! Ich kann streamen, ohne vorher Kaffee kochen zu müssen.'} },
    { id:'bus', g:'infra', name:'Rufbus mit Haltestelle', kosten:5, braucht:['strasse'], text:'Per App bestellen, eine Viertelstunde später ist er da.', fx:{u:4,w:2,e:2,v:{sauer:6,mia:6,wirtin:2}}, merk:{mia:'Mit dem Rufbus muss mich keiner mehr von Partys abholen.'}, bk:3 },
    { id:'solar', g:'infra', name:'Solardach aufs Gemeindehaus', kosten:8, eu:50, ein:.5, text:'Die Sonne schickt keine Rechnung. Der Dachdecker schon.', fx:{u:10,v:{mia:5,wehr:3,radtke:2}}, merk:{mia:'Das Solardach war richtig gut. Weitermachen.'} },
    { id:'lade', g:'infra', name:'Ladesäulen', kosten:5, eu:50, ein:.2, braucht:['laternen'], text:'Wer lädt, wartet. Wer wartet, bekommt Hunger.', fx:{u:6,t:4,v:{mia:3,wirtin:3}}, merk:{wirtin:'Die Leute laden ihr Auto und essen bei mir. Gute Erfindung.'}, bk:7 },
    { id:'waerme', g:'infra', name:'Nahwärme fürs Dorf', kosten:15, eu:60, ein:.7, braucht:['solar','strasse'], text:'Eine Heizzentrale für alle. Die Straße muss dafür noch einmal auf.', fx:{u:15,w:3,v:{sauer:7,radtke:9,wehr:3}}, merk:{radtke:'Die Nahwärme läuft mit meinen Holzschnitzeln. Feine Sache.'} },
    { id:'wind', g:'infra', name:'Bürgerwindrad', kosten:18, eu:40, ein:1.8, braucht:['solar','glasfaser'], text:'Gehört dem ganzen Dorf und verdient jedes Quartal Geld. Man sieht es allerdings.', fx:{u:16,t:-2,v:{mia:8,radtke:4,sauer:-9}}, merk:{sauer:'Ich gucke jetzt auf ein Windrad. Es dreht sich. Immer.'} },

    { id:'spielplatz', g:'leben', name:'Spielplatz', kosten:4, text:'Zurzeit gibt es eine Schaukel. Ohne Sitz.', fx:{k:6,e:3,v:{mia:2,wehr:4,wirtin:3,sauer:2}}, merk:{wehr:'Meine Enkel wollen vom Spielplatz nicht mehr weg.'}, bk:4 },
    { id:'kita', g:'leben', name:'Kita ausbauen', kosten:9, braucht:['spielplatz'], text:'Zwölf Plätze mehr und ein Dach, das keine Eimer braucht.', fx:{k:6,w:4,e:9,v:{wehr:5,mia:3,radtke:4}}, merk:{wehr:'Seit die Kita größer ist, ziehen wieder junge Familien her.'}, bk:3 },
    { id:'club', g:'leben', name:'Jugendclub', kosten:6, text:'Sofas, Konsole, Tischkicker. Und eine Tür, die man zumachen kann.', fx:{k:8,e:2,v:{mia:13,sauer:-5,wehr:2}}, merk:{mia:'Der Jugendclub ist das Beste, was hier je passiert ist.',sauer:'Der Jugendclub ist laut. Bis elf!'} },
    { id:'skate', g:'leben', name:'Skatepark', kosten:6, braucht:['club'], text:'Rampe, Halfpipe und ein Schild mit 14 Regeln, die niemand liest.', fx:{k:7,t:3,v:{mia:11,sauer:-4}}, merk:{mia:'Zum Skatepark kommen sogar Leute aus Berlin. Zu uns!'} },
    { id:'sport', g:'leben', name:'Fußballplatz und Vereinsheim', kosten:8, text:'Aus der Wiese mit zwei Stangen wird ein richtiger Platz.', fx:{k:9,e:2,v:{wehr:7,mia:6,wirtin:2,radtke:4}}, merk:{wehr:'Der SV Mürbow hat endlich Netze in den Toren.'}, bk:4 },
    { id:'flutlicht', g:'leben', name:'Flutlicht', kosten:4, eu:40, braucht:['sport','laternen'], text:'Training auch im November. Der Ball ist jetzt sogar zu sehen.', fx:{k:6,v:{wehr:7,mia:6,sauer:-3}}, merk:{wehr:'Unter Flutlicht verlieren wir viel schöner.'} },
    { id:'wache', g:'leben', name:'Neue Feuerwache', kosten:13, eu:30, braucht:['strasse'], text:'Der alte Schuppen hat kein Tor mehr, nur noch eine Plane.', fx:{k:4,w:2,v:{wehr:18,sauer:4,radtke:3}}, merk:{wehr:'Du hast uns die Wache gebaut. Das vergisst hier keiner.'} },
    { id:'platz', g:'leben', name:'Dorfplatz mit Linde', kosten:6, eu:40, braucht:['strasse'], text:'Bänke, Pflaster, ein Baum. Die Frage ist nur, wo.', orte:[
      { id:'baeckerei', name:'Vor deiner Bäckerei', hinweis:'Gut für deinen Laden. Das fällt auf.', fx:{k:5,t:3,r:12,v:{wirtin:-4,sauer:-5,mia:2}}, flag:'platzBaeckerei', merk:{sauer:'Der Dorfplatz liegt ganz zufällig vor deiner Ladentür.'} },
      { id:'kirche', name:'Vor der Kirche', hinweis:'Die Mitte des Dorfes. Bringt dir selbst wenig.', fx:{k:8,t:4,v:{wirtin:5,sauer:5,wehr:3,radtke:3}}, merk:{wirtin:'Der Platz an der Kirche ist schön geworden.'} } ] },
    { id:'markt', g:'leben', name:'Wochenmarkt', kosten:3, ein:.2, braucht:['platz'], text:'Käse, Honig, Gerüchte. Jeden Samstag frisch.', fx:{k:4,w:5,t:3,v:{radtke:7,sauer:5,wirtin:-2}}, merk:{radtke:'Mein Marktstand läuft. Die Berliner zahlen für krumme Möhren mehr.'}, bk:7 },
    { id:'buehne', g:'leben', name:'Open-Air-Bühne', kosten:7, eu:50, braucht:['platz','laternen'], text:'Für Konzerte, Theater und den Männerchor, der sich schon angemeldet hat.', fx:{k:11,t:6,v:{mia:7,wirtin:8,sauer:-3}}, merk:{wirtin:'Nach jedem Konzert ist bei mir voll bis zum letzten Hocker.'}, bk:4 },
    { id:'arzt', g:'leben', name:'Arztpraxis mit Videosprechstunde', kosten:9, eu:40, braucht:['glasfaser'], text:'Zwei Tage kommt eine Ärztin, sonst hilft sie über den Bildschirm.', fx:{k:4,w:3,e:5,v:{sauer:14,wehr:5,radtke:4}}, merk:{sauer:'Die Ärztin sagt, ich habe Ohren wie ein Luchs. Das wusste das Dorf schon.'}, bk:3 },

    { id:'steg', g:'reise', name:'Badestelle am See', kosten:6, eu:40, text:'Steg, Liegewiese und ein Schild mit Ausrufezeichen.', fx:{t:9,k:3,v:{wirtin:6,mia:6}}, merk:{wirtin:'Seit der Steg da ist, sind bei mir im Sommer alle Tische voll.'} },
    { id:'boote', g:'reise', name:'Bootsverleih', kosten:4, ein:.4, braucht:['steg'], text:'Kanus, Stand-up-Paddel und zwei Tretboote in Schwanenform.', fx:{t:7,w:3,v:{mia:5,wehr:3,wirtin:2}}, merk:{wehr:'Zu den Schwänen auf dem See sage ich nichts.'} },
    { id:'camping', g:'reise', name:'Campingplatz', kosten:9, eu:30, ein:.8, braucht:['steg','strasse'], text:'Vierzig Plätze unter Kiefern, mit Dusche und Froschkonzert.', fx:{t:11,w:4,u:-3,v:{wirtin:7,radtke:3,sauer:-4}}, merk:{sauer:'Die Camper grüßen jetzt alle. Auch um sieben Uhr früh.'}, bk:12 },
    { id:'rad', g:'reise', name:'Radweg nach Berlin', kosten:10, eu:60, text:'Die Berliner kommen. Es fragt sich nur, woran sie vorbeifahren.', orte:[
      { id:'baeckerei', name:'An deiner Bäckerei vorbei', hinweis:'Hungrige Radler, direkt vor deiner Theke.', fx:{t:9,u:5,r:10,v:{wirtin:-8,mia:4}}, flag:'radBaeckerei', merk:{wirtin:'Der Radweg macht einen Bogen um mein Gasthaus. Und keinen um deinen Laden.'} },
      { id:'gasthaus', name:'Am „Goldenen Hecht“ vorbei', hinweis:'Hannelore wird es dir danken.', fx:{t:11,u:5,v:{wirtin:11,mia:4,sauer:2}}, merk:{wirtin:'Du hast den Radweg zu mir gelegt, obwohl du ihn selbst hättest haben können.'} } ] },
    { id:'rast', g:'reise', name:'Radstation mit Werkstatt', kosten:3, eu:50, braucht:['rad'], text:'Luftpumpe, Ersatzschläuche und Akkus für müde E-Bikes.', fx:{t:5,w:2,v:{mia:3,radtke:2,wehr:2}}, merk:{wehr:'Die Radstation war eine gute Idee. Ich habe da neulich selbst geschoben.'}, bk:6 },
    { id:'museum', g:'reise', name:'Heimatmuseum mit VR-Brille', kosten:6, eu:50, text:'Einmal durch das Mürbow von 1900 laufen. Riecht zum Glück nach nichts.', fx:{k:8,t:5,v:{sauer:8,radtke:5,mia:3}}, merk:{sauer:'Im Museum läuft mein Hochzeitsfoto in 3D. Geschmack hast du.'} },
    { id:'turm', g:'reise', name:'Aussichtsturm', kosten:8, eu:50, braucht:['rad'], text:'142 Stufen. Oben sieht man den Berliner Fernsehturm, unten ein Pflaster-Set.', fx:{t:11,k:2,v:{wehr:4,mia:6,wirtin:3}}, merk:{mia:'Mein Video vom Turm hat 80.000 Aufrufe.'} },

    { id:'hofladen', g:'arbeit', name:'Hofladen rund um die Uhr', kosten:3, braucht:['strasse'], text:'Eier, Wurst und Milch aus dem Automaten. Horst nennt ihn „den Robi“.', fx:{w:6,v:{radtke:9,sauer:2,wirtin:-2}}, merk:{radtke:'Mein Automat verkauft nachts um drei Grillwürste. Fragen Sie nicht, an wen.'} },
    { id:'gewerbe', g:'arbeit', name:'Gewerbehof', kosten:11, ein:.6, braucht:['strasse'], text:'Hallen, Strom, Zufahrt. Jetzt müssen nur noch Firmen kommen.', fx:{w:15,u:-3,e:5,v:{radtke:9,mia:4,sauer:-3}}, merk:{radtke:'Mit dem Gewerbehof hast du Arbeit ins Dorf geholt.'}, bk:6 },
    { id:'cowork', g:'arbeit', name:'Coworking im alten Speicher', kosten:7, eu:50, ein:.3, braucht:['glasfaser'], text:'Berliner arbeiten hier mit Blick aufs Feld und reden mit ihren Laptops.', fx:{w:10,e:6,k:2,v:{mia:7,wirtin:5,radtke:-3}}, merk:{wirtin:'Die Laptop-Leute bestellen jeden Mittag. Und geben Trinkgeld!'}, bk:9 },
    { id:'gruender', g:'arbeit', name:'Gründerhaus', kosten:13, eu:50, ein:.8, braucht:['gewerbe','cowork'], text:'Für junge Firmen mit großen Ideen. Eine baut Roboter, die Spargel stechen.', fx:{w:17,e:8,v:{mia:10,radtke:6}}, merk:{radtke:'Der Spargelroboter ist langsamer als ich. Aber er meckert weniger.'}, bk:7 },
  ],
  baeckerei: [
    { id:'ofen', name:'Neuer Steinofen', kosten:8, text:'Knusprigere Schrippen, weniger Strom. Du verdienst an jedem Kunden mehr.', mg:.012 },
    { id:'knet', name:'Knetmaschine', kosten:5, text:'Sie heißt Gisela und hat noch nie Rückenschmerzen gehabt.', fix:-.6 },
    { id:'karte', name:'Kartenzahlung und Bestell-App', kosten:3, text:'„Nur Bares ist Wahres“ war gestern.', kd:7 },
    { id:'theke', name:'Tortentheke', kosten:5, brauchtB:['ofen'], text:'Drei Stockwerke Sahne. Geburtstage im ganzen Landkreis.', kd:7, mg:.004 },
    { id:'vegan', name:'Vegan und glutenfrei', kosten:4, brauchtB:['knet'], text:'Schmeckt besser, als Horst zugeben will.', kd:8 },
    { id:'cafe', name:'Café-Ecke', kosten:8, text:'Sechs Tische und Hafermilch. Lohnt sich, sobald Ausflügler kommen.', kd:s=>5+s.t*.35 },
    { id:'terrasse', name:'Sonnenterrasse', kosten:6, brauchtB:['cafe'], text:'Kaffee mit Blick auf das ganze Dorf. Erika hat schon einen Stammplatz.', kd:s=>4+s.t*.25 },
    { id:'eis', name:'Eisdiele', kosten:8, brauchtB:['cafe'], text:'Zwölf Sorten, darunter „Schrippe-Karamell“.', kd:s=>6+s.t*.2+(s.gebaut.steg?6:0) },
    { id:'rad', name:'Lastenrad-Lieferung', kosten:4, brauchtB:['karte'], text:'Frische Schrippen bis an die Haustür. Bergab sogar pünktlich.', kd:9 },
    { id:'wagen', name:'Elektrischer Verkaufswagen', kosten:12, brauchtB:['rad'], braucht:['strasse'], text:'Du verkaufst jetzt auch in den Nachbardörfern.', kd:22 },
    { id:'azubi', name:'Ausbildungsplatz', kosten:4, brauchtB:['ofen'], text:'Um vier Uhr früh zu zweit ist halb so früh.', kd:5, mg:.004, fx:{v:{mia:5,wehr:2}} },
    { id:'automat', name:'Schrippen-Automat', kosten:5, braucht:['laternen'], text:'Warme Schrippen um Mitternacht. Die Jugend ist begeistert.', kd:9 },
    { id:'dach', name:'Solardach auf der Backstube', kosten:9, eu:40, brauchtB:['ofen'], text:'Schrippen aus Sonnenschein. Fast.', fix:-1.3, fx:{u:3} },
    { id:'shop', name:'Online-Shop für Stollen', kosten:7, eu:40, brauchtB:['karte','theke'], braucht:['glasfaser'], text:'Mürbower Stollen, verschickt in die ganze Welt. Also bis Österreich.', ex:2.4 },
    { id:'glas', name:'Gläserne Backstube', kosten:10, eu:40, brauchtB:['ofen','knet'], text:'Besucher sehen beim Backen zu. Du darfst nicht mehr in der Nase bohren.', kd:s=>6+s.t*.35, fx:{t:5,k:2} },
    { id:'filiale', name:'Filiale am See', kosten:14, brauchtB:['cafe','eis'], braucht:['steg'], text:'Eis, Kaffee, Kuchen direkt am Wasser. Hannelore schaut kritisch.', kd:s=>14+s.t*.4, fx:{t:3,v:{wirtin:-5}} },
  ],
};
if (typeof module!=='undefined') module.exports=Bauwerke;
