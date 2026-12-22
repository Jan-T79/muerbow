// Spiellogik ohne Oberfläche. Geld immer in Tausend DM.
const Spiel = (() => {
  const MEHR = typeof MehrEreignisse!=='undefined' ? MehrEreignisse : require('./ereignisse.js');
  const QUARTALE = ['Sommer 1990','Herbst 1990','Winter 1990/91','Frühjahr 1991','Sommer 1991','Herbst 1991','Winter 1991/92','Frühjahr 1992','Sommer 1992','Herbst 1992','Winter 1992/93','Frühjahr 1993','Sommer 1993','Herbst 1993'];
  const ABENDE = 2;
  // Stellschrauben für die Schwierigkeit
  const SCHWER = { grund:1.1, jeQuartal:.12, neid:.5, neidAb:5, vergessenNach:3, vergessen:4, laden:2, stolz:.07, stolzMax:2.4 };
  // Wer grummelt, wenn jemand anderes viel bekommt
  const NEID = { wirtin:'radtke', radtke:'sauer', sauer:'mandy', mandy:'sauer', wehr:'wirtin' };
  const EIFER = { wirtin:'Wird eifersüchtig, wenn die Feuerwehr zu viel bekommt.', wehr:'Gönnt jedem alles, will aber nicht vergessen werden.', sauer:'Passt genau auf, was Mandy und Horst bekommen.', mandy:'Findet, dass Erika immer ihren Willen kriegt.', radtke:'Ärgert sich, wenn Hannelore bevorzugt wird.' };

  const LEUTE = {
    wirtin: { name:'Hannelore Pietsch', rolle:'Wirtin vom „Goldenen Hecht“', will:'Gäste, Feste und Leben im Dorf',
      gut:'Für dich ist bei mir immer ein Tisch frei, Bürgermeister.', mittel:'Na, mal sehen, was du aus dem Dorf machst.', schlecht:'Wir haben geschlossen. Für dich jedenfalls.' },
    wehr: { name:'Manfred Kulicke', rolle:'Chef der Freiwilligen Feuerwehr', will:'eine ordentliche Wache und Zusammenhalt',
      gut:'Auf dich kann man sich verlassen. Die Kameraden sehen das auch so.', mittel:'Reden können viele. Ich gucke, was gemacht wird.', schlecht:'Wenn es bei dir brennt, komme ich. Aber nur dann.' },
    sauer: { name:'Erika Sauerbier', rolle:'Rentnerin am Küchenfenster', will:'billige Schrippen, Ruhe und saubere Kassen',
      gut:'Ich sage ja selten was Gutes. Aber über dich sage ich gerade nichts Schlechtes.', mittel:'Ich habe dich im Blick. Dich und deine Bäckerei.', schlecht:'Das habe ich gleich gesagt, dass das mit dir nichts wird!' },
    mandy: { name:'Mandy Krause', rolle:'19, halb schon in Berlin', will:'Arbeit und irgendetwas, das abends offen hat',
      gut:'Vielleicht ist Mürbow doch nicht das Ende der Welt.', mittel:'Hier passiert ja nichts. Also, noch weniger als nichts.', schlecht:'Sobald ich ein Zimmer in Berlin habe, bin ich weg.' },
    radtke: { name:'Horst Radtke', rolle:'letzter Vorsitzender der LPG', will:'Arbeitsplätze und ein wenig Respekt',
      gut:'Du machst das besser, als ich gedacht habe. Sag es keinem.', mittel:'Ich habe hier 200 Leute geführt. Du backst Brötchen.', schlecht:'Bei der nächsten Wahl steht mein Name auf dem Zettel.' },
  };

  const PROJEKTE = [
    { id:'platz', name:'Dorfplatz mit Linde', kosten:14, text:'Bänke, Pflaster, ein Baum. Die Frage ist nur, wo.', orte:[
      { id:'baeckerei', name:'Vor deiner Bäckerei', hinweis:'Gut für deinen Laden. Das fällt auf.', fx:{k:7,t:4,r:12,v:{wirtin:-4,sauer:-5,mandy:3}}, flag:'platzBaeckerei', merk:{sauer:'Der Dorfplatz liegt ganz zufällig vor deiner Ladentür.'} },
      { id:'kirche', name:'Vor der Kirche', hinweis:'Die Mitte des Dorfes. Bringt dir selbst nichts.', fx:{k:10,t:6,v:{wirtin:6,sauer:6,wehr:3,radtke:3}}, merk:{wirtin:'Der Platz an der Kirche ist schön geworden.'} } ] },
    { id:'wache', name:'Neue Feuerwache', kosten:20, text:'Der alte Schuppen hat kein Tor mehr, nur noch eine Plane.', fx:{k:3,w:3,v:{wehr:18,sauer:4,radtke:3}}, merk:{wehr:'Du hast uns die Wache gebaut. Das vergisst hier keiner.'} },
    { id:'strasse', name:'Dorfstraße ausbessern', kosten:16, text:'Das tiefste Schlagloch hat inzwischen einen Namen: Baikal.', fx:{w:9,t:4,v:{sauer:8,wehr:5,radtke:5}}, merk:{sauer:'Die Straße ist glatt. Jetzt rasen sie natürlich.'} },
    { id:'club', name:'Jugendclub im Speicher', kosten:10, text:'Ein Raum, ein Tischkicker, eine Musikanlage.', fx:{k:10,e:4,v:{mandy:16,sauer:-6,wehr:2}}, merk:{mandy:'Der Jugendclub ist das Beste, was hier seit Jahren passiert ist.', sauer:'Der Jugendclub ist laut. Bis elf!'} },
    { id:'sport', name:'Fußballplatz und Vereinsheim', kosten:15, text:'Aus der Wiese mit zwei Stangen wird ein richtiger Platz.', fx:{k:12,e:3,v:{wehr:8,mandy:7,wirtin:3,radtke:4}}, merk:{wehr:'SV Mürbow hat endlich Netze in den Toren.'} },
    { id:'steg', name:'Badestelle am See', kosten:13, text:'Steg, Liegewiese und ein Schild mit einem Ausrufezeichen.', fx:{t:14,k:3,v:{wirtin:9,mandy:7}}, merk:{wirtin:'Seit der Steg da ist, sind bei mir im Sommer alle Tische voll.'} },
    { id:'rad', name:'Radweg nach Berlin', kosten:18, text:'Die Berliner kommen. Es fragt sich nur, woran sie vorbeifahren.', orte:[
      { id:'baeckerei', name:'An deiner Bäckerei vorbei', hinweis:'Hungrige Radler, direkt vor deiner Theke.', fx:{t:14,w:3,r:10,v:{wirtin:-9,mandy:4}}, flag:'radBaeckerei', merk:{wirtin:'Der Radweg macht einen Bogen um mein Gasthaus. Und keinen um deinen Laden.'} },
      { id:'gasthaus', name:'Am „Goldenen Hecht“ vorbei', hinweis:'Hannelore wird es dir danken.', fx:{t:16,w:4,v:{wirtin:13,mandy:4,sauer:2}}, merk:{wirtin:'Du hast den Radweg zu mir gelegt, obwohl du ihn selbst hättest haben können.'} } ] },
    { id:'gewerbe', name:'Gewerbegebiet an der B-Straße', kosten:26, text:'Strom, Wasser, Zufahrt. Jetzt müssen nur noch Firmen kommen.', fx:{w:22,k:-3,e:8,v:{radtke:14,mandy:8,sauer:-4}}, merk:{radtke:'Mit dem Gewerbegebiet hast du Arbeit ins Dorf geholt.'} },
    { id:'museum', name:'Heimatstube', kosten:11, text:'Dreschflegel, Fotos und eine Vitrine, um die schon gestritten wird.', fx:{k:12,t:7,v:{sauer:9,radtke:8,mandy:-2}}, merk:{sauer:'In der Heimatstube hängt mein Hochzeitsfoto. Geschmack hast du.', radtke:'In der Heimatstube steht die LPG nicht als Schande. Danke.'} },
  ];

  const AUSBAU = [
    { id:'ofen', name:'Neuer Etagenofen', kosten:12, text:'Weniger Kohle, mehr Schrippen. Du verdienst an jedem Kunden mehr.' },
    { id:'wagen', name:'Verkaufswagen', kosten:10, text:'Ein Barkas mit Klappe. Du verkaufst jetzt auch in den Nachbardörfern.' },
    { id:'cafe', name:'Café-Ecke', kosten:14, text:'Vier Tische und Filterkaffee. Lohnt sich, sobald Touristen kommen.' },
  ];

  const FRUEHER = ['dmark','kuchen','lpg','billi','schule','mandy','brief','hotel','fest','zeitung','schnee','laster','storch','wahlkampf']; // feste Reihenfolge der ersten Version
  const EREIGNISSE = [
    { id:'dmark', von:0, bis:0, titel:'Die D-Mark ist da', wer:'sauer', text:'Seit dem 1. Juli gilt das neue Geld. Früher kostete die Schrippe fünf Pfennig, jetzt musst du neu rechnen. Erika Sauerbier steht als Erste im Laden und zählt mit.', wahl:[
      { t:'Kleiner Aufschlag, mehr nicht', fx:{p:-2,v:{sauer:8,radtke:3,wehr:3}}, folge:'Du verdienst erst einmal kaum etwas. Erika nimmt drei Schrippen und sagt nichts. Das ist ein Lob.', merk:{sauer:'Beim neuen Geld hast du uns nicht über den Tisch gezogen.'} },
      { t:'Westgeld, Westpreise', fx:{p:5,r:6,v:{sauer:-10,mandy:-3,wehr:-3}}, folge:'Die Kasse klingelt. Am Abend kennt das ganze Dorf deine Preise.', merk:{sauer:'Kaum war die D-Mark da, hast du zugelangt.'} },
      { t:'Wer knapp ist, darf anschreiben', fx:{p:-4,v:{wehr:6,mandy:6,wirtin:5,radtke:5,sauer:2}}, folge:'Das Heft unter der Theke wird schnell voll. Manche zahlen es sogar zurück.', merk:{radtke:'Du hast anschreiben lassen, als keiner wusste, wie es weitergeht.'}, flag:'anschreiben' } ] },
    { id:'kuchen', von:1, bis:1, titel:'Kuchen für die Einheit', wer:'wirtin', text:'Am 3. Oktober feiert das Dorf. Es fehlen 40 Bleche Kuchen. Eine Bäckerei gibt es im Ort genau eine, und der Bürgermeister kennt den Inhaber gut.', wahl:[
      { t:'Die Gemeinde bestellt bei dir', fx:{g:-4,p:4,k:4,r:12,v:{wirtin:-5,sauer:-5}}, folge:'Der Kuchen ist hervorragend. Die Rechnung hast du dir selbst geschrieben und selbst genehmigt.', merk:{wirtin:'Den Kuchen zur Einheit hast du bei dir selbst bestellt.'} },
      { t:'Du spendierst den Kuchen', fx:{p:-3,k:5,v:{wirtin:4,wehr:5,sauer:4,mandy:3,radtke:2}}, folge:'Um Mitternacht läuten die Glocken. Du hast Mehl in den Haaren und viele neue Freunde.', merk:{wehr:'Zur Einheit hast du für alle gebacken. Umsonst.'} },
      { t:'Hannelore soll das Fest ausrichten', fx:{g:-3,k:6,v:{wirtin:11,mandy:2}}, folge:'Es gibt Soljanka statt Kuchen. Bis vier Uhr früh beschwert sich niemand.', merk:{wirtin:'Das Einheitsfest durfte ich machen. War ein guter Abend.'} } ] },
    { id:'lpg', von:2, bis:5, titel:'Was wird aus der LPG?', wer:'radtke', text:'Die Genossenschaft löst sich auf. Zurück bleiben eine große Halle und 40 Leute ohne Arbeit. Horst Radtke möchte die Halle für eine Mark übernehmen und Landmaschinen reparieren.', wahl:[
      { t:'Horst bekommt die Halle', fx:{w:9,e:3,v:{radtke:15,sauer:-6,mandy:3}}, folge:'Zwölf Leute haben wieder Arbeit. Erika fragt laut, warum immer dieselben etwas bekommen.', merk:{radtke:'Du hast mir die Halle gegeben, als mich alle abgeschrieben hatten.', sauer:'Der alte Vorsitzende kriegt eine Halle für eine Mark!'} },
      { t:'Öffentlich verkaufen', fx:{g:12,w:4,v:{radtke:-12,sauer:7}}, folge:'Ein Händler aus Hannover zahlt gut und lagert dort Gartenmöbel. Arbeit gibt es für drei Leute.', merk:{radtke:'Du hast die Halle an einen Gartenmöbelhändler verkauft.'} },
      { t:'Du pachtest sie als Backstube', fx:{g:3,w:4,p:-3,r:15,v:{radtke:-10,sauer:-6,mandy:3}}, flag:'halle', folge:'Endlich Platz zum Backen. Der Pachtvertrag trägt zweimal dieselbe Unterschrift: deine.', merk:{radtke:'Die Halle hast du dir selbst unter den Nagel gerissen.'} } ] },
    { id:'billi', von:3, bis:7, titel:'Billi-Markt klopft an', wer:'mandy', text:'Eine Supermarktkette will auf die Wiese am Ortseingang. Zwanzig Arbeitsplätze, Gewerbesteuer, Joghurt in elf Sorten. Und eine Backtheke mit Schrippen für neun Pfennig.', wahl:[
      { t:'Genehmigen', fx:{g:14,w:13,e:5,v:{mandy:9,sauer:6,radtke:5,wirtin:-3}}, flag:'billi', folge:'Das Dorf steht Schlange. Leider nicht mehr bei dir.', merk:{mandy:'Den Markt hast du durchgelassen, obwohl er deiner Bäckerei schadet. Respekt.'} },
      { t:'Genehmigen, aber ohne Backtheke', fx:{g:8,w:9,e:3,r:11,v:{mandy:5,sauer:-6,radtke:2}}, folge:'Die Kette stimmt zu. Im Dorf fragt man sich, wer sich diese Bedingung wohl ausgedacht hat.', merk:{sauer:'Im Billi-Markt gibt es alles. Nur keine Schrippen. Komisch, nicht?'} },
      { t:'Ablehnen', fx:{k:3,r:7,v:{mandy:-10,radtke:-6,wirtin:5,sauer:-3}}, folge:'Der Markt baut im Nachbardorf. Dort gibt es jetzt elf Sorten Joghurt.', merk:{mandy:'Für einen Joghurt muss ich ins Nachbardorf. Wegen dir.'} } ] },
    { id:'schule', von:3, bis:8, titel:'Frühstück für die Schule', wer:'sauer', text:'Die Schule sucht jemanden, der jeden Morgen 120 Schrippen liefert. Der Auftrag läuft über Jahre. Du sitzt auf beiden Seiten des Tisches.', wahl:[
      { t:'Du übernimmst den Auftrag', fx:{r:16,v:{sauer:-8,wirtin:-4}}, flag:'schule', folge:'Ein sicheres Geschäft, jedes Quartal. Der Gemeinderat hat dabei auffällig aus dem Fenster geschaut.', merk:{sauer:'Der Schulauftrag ging an dich. Beschlossen von dir.'} },
      { t:'Du lieferst zum Selbstkostenpreis', fx:{p:-1,k:3,r:3,v:{sauer:5,mandy:4,wehr:5}}, folge:'Du verdienst nichts daran. Dafür grüßen dich jetzt 120 Kinder.', merk:{wehr:'Meine Enkel essen jeden Morgen deine Schrippen. Zum Selbstkostenpreis.'} },
      { t:'Ausschreiben und dich heraushalten', fx:{g:3,r:-6,v:{sauer:9,radtke:4}}, folge:'Der Bäcker aus dem Nachbardorf gewinnt. Seine Schrippen sind blass, aber das Verfahren war sauber.', merk:{sauer:'Beim Schulauftrag hast du dich herausgehalten. Das gehört sich so.'} } ] },
    { id:'mandy', von:3, bis:8, titel:'Mandy packt', wer:'mandy', text:'Mandy Krause hat ein Zimmer in Friedrichshain in Aussicht. „Gib mir einen Grund zu bleiben“, sagt sie. Es klingt halb nach Scherz.', wahl:[
      { t:'Lehrstelle in deiner Bäckerei', fx:{p:-2,e:1,v:{mandy:15,wirtin:3}}, flag:'lehrling', folge:'Um vier Uhr früh steht sie in der Backstube und hört Depeche Mode. Die Schrippen werden besser.', merk:{mandy:'Du hast mir die Lehrstelle gegeben.'} },
      { t:'Du versprichst einen Jugendclub', fx:{v:{mandy:8}}, flag:'versprechen', folge:'„Ich nehme dich beim Wort“, sagt sie. Sie hat es sich aufgeschrieben. Ein Jahr hast du Zeit.', merk:{mandy:'Du hast einen Jugendclub versprochen.'} },
      { t:'„Geh und guck dir die Welt an“', fx:{e:-7,k:-2,v:{mandy:3,wirtin:-3}}, folge:'Sie geht, und sechs Freunde gehen mit. Am Wochenende kommt sie zum Wäschewaschen zurück.', merk:{mandy:'Du hast mich ziehen lassen. War vielleicht richtig.'} } ] },
    { id:'brief', von:6, bis:9, titel:'Ein Brief ohne Absender', wer:'wehr', text:'Seit Januar 1992 darf man seine Stasi-Akte lesen. In deinem Briefkasten liegt ein Zettel: Manfred Kulicke soll berichtet haben. Keine Unterschrift, kein Beweis.', wahl:[
      { t:'Allein mit Manfred reden', fx:{v:{wehr:13,sauer:-3}}, folge:'Er schweigt lange. Mit neunzehn habe er unterschrieben, sagt er, und nach einem Jahr nichts mehr geliefert. Er will es den Betroffenen selbst sagen. Eine Woche später tut er das.', merk:{wehr:'Du bist erst zu mir gekommen, nicht zum Dorf.'} },
      { t:'Offiziell prüfen lassen', fx:{r:-4,v:{wehr:-6,sauer:6,radtke:-4}}, folge:'Die Antwort dauert Monate. Es ist der korrekte Weg und ein langer.', merk:{wehr:'Du hast mich überprüfen lassen, ohne vorher zu fragen.'} },
      { t:'In der Versammlung vorlesen', fx:{k:-9,r:6,v:{wehr:-22,sauer:2,wirtin:-9,radtke:-9}}, folge:'Danach ist es sehr still im Saal. Zwei Familien reden bis heute nicht miteinander.', merk:{wehr:'Du hast einen Zettel ohne Namen vorgelesen. Vor allen.', wirtin:'Die Versammlung mit dem Brief hättest du uns ersparen sollen.'} } ] },
    { id:'hotel', von:4, bis:10, titel:'Das Hotel am See', wer:'wirtin', text:'Ein Investor aus West-Berlin möchte ein Hotel ans Ufer bauen. Beim Kaffee sagt er beiläufig: „Unsere Frühstücksbrötchen könnten natürlich von Ihnen kommen.“', wahl:[
      { t:'Zusagen und die Brötchen liefern', fx:{g:18,w:7,t:12,k:-6,r:18,v:{wirtin:-12,wehr:-6,mandy:-4,radtke:3}}, flag:'hotel', folge:'Das Hotel steht, das Ufer ist eingezäunt. Jeden Morgen holt ein Wagen deine Brötchen ab.', merk:{wirtin:'Das Seeufer gehört jetzt dem Hotel. Und du lieferst die Brötchen.', wehr:'Zum Angeln am See brauche ich jetzt einen Zimmerschlüssel.'} },
      { t:'Nur verpachten, das Ufer bleibt offen', fx:{g:7,w:5,t:12,v:{wirtin:3,wehr:6,mandy:5,sauer:3}}, folge:'Der Investor stöhnt, baut kleiner und bleibt. Alle dürfen weiter baden.', merk:{wehr:'Das Ufer ist offen geblieben. Gut verhandelt.'} },
      { t:'Ablehnen', fx:{k:5,t:2,v:{wirtin:9,radtke:-6,mandy:-3,sauer:4}}, folge:'Die Frösche haben gewonnen. Hannelore gibt eine Runde aus.', merk:{wirtin:'Du hast das Hotel verhindert. Sonst wäre ich pleite.'} } ] },
    { id:'fest', von:4, bis:12, zeit:'Sommer', titel:'650 Jahre Mürbow', wer:'wirtin', text:'Das Dorf hat Geburtstag. Jedenfalls ungefähr, die Urkunde ist fleckig. Wie wird gefeiert?', wahl:[
      { t:'Ganz groß, mit Umzug und Feuerwerk', fx:{g:-11,k:12,t:9,v:{wirtin:9,wehr:5,mandy:8,sauer:-5}}, folge:'2.000 Gäste, drei Kapellen, ein brennender Heuwagen. Manfred war begeistert.', merk:{mandy:'Das Dorffest war der beste Abend in Mürbow. Gut, die Auswahl ist klein.'} },
      { t:'Klein, und jeder bringt etwas mit', fx:{k:9,v:{wirtin:3,wehr:7,sauer:7,radtke:5}}, folge:'Eine lange Tafel auf der Dorfstraße. Erika hat 60 Klöße gemacht und erwähnt es bis heute.', merk:{sauer:'Beim Dorffest haben alle meine Klöße gelobt.'} },
      { t:'Mit deinem Stand als einzigem Bäcker', fx:{g:-6,p:7,k:7,t:6,r:9,v:{wirtin:-9,sauer:-4}}, folge:'Um drei Uhr bist du ausverkauft. Hannelore durfte nur Getränke verkaufen.', merk:{wirtin:'Auf dem Dorffest gab es Essen nur bei dir.'} } ] },
    { id:'zeitung', von:7, bis:12, titel:'Die Zeitung fragt nach', wer:'sauer', text:s=>s.r>=28?'Eine Reporterin vom „Märkischen Tagblatt“ hat viele Fragen zu Aufträgen, Pachten und Wegen, die zu deiner Ladentür führen. Offenbar hat ihr jemand am Küchenfenster einiges erzählt.':'Eine Reporterin vom „Märkischen Tagblatt“ schreibt über Bürgermeister mit Nebenberuf. Bisher hat sie über dich nichts Schlimmes gefunden. Das macht sie misstrauisch.', wahl:[
      { t:'Alle Bücher offenlegen', fx:s=>s.r>=28?{p:-4,r:-18,v:{sauer:5,wirtin:3,wehr:-2}}:{r:-12,t:3,v:{sauer:7,wirtin:4,wehr:4,radtke:3}}, folge:s=>s.r>=28?'Der Artikel tut weh, und 4.000 DM zahlst du freiwillig zurück. Aber jetzt ist es heraus.':'Die Überschrift lautet: „Dieser Bäcker backt keine Extrawurst“. Du hängst sie in den Laden.', merk:{sauer:'Du hast der Zeitung deine Bücher gezeigt. Alle.'} },
      { t:'„Kein Kommentar“', fx:s=>({r:s.r>=28?14:6,v:{sauer:-7,mandy:-4,radtke:-3}}), folge:'Sie druckt genau das, mit einem Foto deiner Bäckerei. Es ist kein schönes Foto.', merk:{sauer:'„Kein Kommentar“ stand in der Zeitung. Da weiß man ja Bescheid.'} },
      { t:'Ihr erst einmal ein Stück Bienenstich geben', fx:s=>s.r>=28?{r:10,v:{sauer:-5,wirtin:2}}:{r:2,t:4,v:{wirtin:3}}, folge:s=>s.r>=28?'Sie isst ihn auf. Dann schreibt sie über den Bestechungsversuch mit Bienenstich.':'Es wird ein Artikel über Bienenstich. Am Sonntag kommen 30 Berliner und wollen welchen.', merk:{} } ] },
    { id:'schnee', von:2, bis:10, zeit:'Winter', titel:'Schnee und kein Strom', wer:'wehr', text:'Seit zwei Tagen ist das Dorf eingeschneit, der Strom ist weg. Dein alter Kohleofen läuft. Manfred steht mit dem Schlitten vor der Tür: „Die Alten brauchen Brot.“', wahl:[
      { t:'Backen und verschenken', fx:{p:-3,k:4,v:{wehr:9,sauer:8,wirtin:3,radtke:4,mandy:4}}, folge:'Ihr fahrt bis in die Nacht. Erika bekommt ihr Brot und du bekommst zum ersten Mal ein Danke.', merk:{sauer:'Im Schneewinter hast du mir Brot gebracht. Mit dem Schlitten.', wehr:'Im Schnee warst du die ganze Nacht dabei.'} },
      { t:'Backen, die Gemeinde zahlt', fx:{g:-3,p:1,r:4,v:{wehr:4,sauer:3}}, folge:'Alle werden satt. Die Quittung liegt im Ordner, ordentlich abgeheftet.', merk:{wehr:'Im Schnee hast du geholfen und eine Quittung geschrieben.'} },
      { t:'Normal verkaufen, wer kommt, der kommt', fx:{p:3,r:6,v:{wehr:-12,sauer:-9,wirtin:-3}}, folge:'Es kommen die, die laufen können.', merk:{wehr:'Im Schnee hast du Brot verkauft, statt es zu bringen.'} } ] },
    { id:'laster', von:6, bis:12, titel:'Laster im Minutentakt', wer:'sauer', text:'Der Verkehr rollt mitten durch Mürbow. Das Land würde eine Umgehungsstraße bezahlen, wenn die Gemeinde etwas dazugibt. Allerdings frühstücken die Fahrer bei dir.', wahl:[
      { t:'Umgehungsstraße bauen', fx:{g:-12,t:7,w:4,v:{sauer:13,wirtin:4,mandy:3,wehr:4}}, flag:'umgehung', folge:'Man hört wieder die Vögel. Und in deinem Laden die Uhr.', merk:{sauer:'Seit der Umgehungsstraße schlafe ich durch. Das war gegen dein Geschäft, das weiß ich.'} },
      { t:'Alles lassen, wie es ist', fx:{t:-5,r:7,v:{sauer:-13,wirtin:-5,mandy:-3}}, folge:'Die Gläser im Schrank klirren weiter. Deine Kasse auch.', merk:{sauer:'Die Laster fahren weiter. Halten ja auch alle bei dir.'} },
      { t:'Tempo 30 und ein Blitzer', fx:{g:7,t:1,v:{sauer:5,radtke:-6,wehr:-3}}, folge:'Der Blitzer verdient gut. Als Ersten erwischt er Horst Radtke, als Zweiten dich.', merk:{radtke:'Der Blitzer. Ich sage nur: der Blitzer.'} } ] },
    { id:'storch', von:3, bis:11, zeit:'Frühjahr', titel:'Der Storch auf dem Schornstein', wer:'mandy', text:'Ein Storchenpaar baut sein Nest. Ausgerechnet auf dem Schornstein deiner Bäckerei. Wenn du heizt, sind sie weg. Auf der Straße stehen die ersten Leute mit Fotoapparaten.', wahl:[
      { t:'Ofen aus bis August', fx:{p:-5,t:10,k:4,v:{sauer:6,mandy:6,wirtin:5}}, folge:'Drei Jungvögel und zwei Reisebusse. Du verkaufst Postkarten statt Schrippen.', merk:{mandy:'Du hast den Ofen ausgemacht, für die Störche. Ganz schön cool.'} },
      { t:'Ein neuer Nistplatz bei der Feuerwehr', fx:{g:-2,t:6,v:{wehr:7,mandy:3}}, folge:'Manfred trägt das Nest persönlich die Leiter hinunter. Die Störche schauen skeptisch, ziehen aber um.', merk:{wehr:'Wir sind jetzt die Wache mit dem Storch.'} },
      { t:'Nachts heimlich vertreiben', fx:{r:14,t:-3,v:{sauer:-10,mandy:-9,wehr:-4}}, folge:'Leider schläft Erika schlecht. Sie hat alles gesehen.', merk:{sauer:'Du hast den Storch verjagt. Um halb drei. In Unterhosen.'} } ] },
    { id:'wahlkampf', von:13, bis:13, titel:'Wahlkampf', wer:'radtke', text:'Am 5. Dezember wird gewählt. Überall hängen Plakate, auf deinem hat dir schon jemand einen Schnurrbart gemalt. Womit gehst du auf die letzten Meter?', wahl:[
      { t:'Ehrlich Bilanz ziehen', fx:s=>s.r<25?{r:-5,v:{sauer:6,wehr:5,radtke:5,wirtin:4,mandy:3}}:{r:-4,v:{sauer:-3,wehr:1,mandy:1}}, folge:s=>s.r<25?'Du sagst, was gelungen ist und was nicht. Der Saal klatscht. Nicht wild, aber lange.':'Bei der Frage nach deinen eigenen Geschäften wird es im Saal unruhig.', merk:{} },
      { t:'Freibrot für alle', fx:{p:-4,r:8,v:{mandy:5,wirtin:2,wehr:3,radtke:-2,sauer:3}}, folge:'Alle nehmen das Brot. Ob sie auch dich nehmen, sagt dir keiner.', merk:{sauer:'Freibrot vor der Wahl. Ich habe zwei genommen und mir mein Teil gedacht.'} },
      { t:'Über den Gegner herziehen', fx:{r:5,v:{radtke:-14,wehr:-4,wirtin:-4,sauer:5}}, folge:'Es ist ein lustiger Abend. Am nächsten Morgen fühlt es sich nicht mehr so an.', merk:{radtke:'Was du im Wahlkampf gesagt hast, habe ich mir gemerkt.'} } ] },
    ...MEHR ];

  // zuletzt: Entscheidungen der vorigen Partie, sie kommen seltener wieder
  const neu = (zuletzt=[]) => ({ v:2, zuletzt, ev:null, wahlen:{}, q:0, phase:'intro', abende:ABENDE, g:24, p:9, w:18, k:16, t:9, e:412, r:6,
    vertrauen:{ wirtin:46, wehr:46, sauer:36, mandy:40, radtke:34 }, merk:{ wirtin:[],wehr:[],sauer:[],mandy:[],radtke:[] },
    beachtet:{ wirtin:0,wehr:0,sauer:0,mandy:0,radtke:0 }, gebaut:{}, ausbau:{}, flags:{}, preis:'normal', getan:{}, folge:null, bericht:null });

  const klemm = (x,a=0,b=100) => Math.max(a, Math.min(b, x));
  // wendet Wirkungen an und gibt zurück, was sich wirklich geändert hat
  function wirke(s, fx) {
    const d = { v:{} };
    for (const [key,x] of Object.entries(fx||{})) {
      if (key==='v') { for (const [id,y] of Object.entries(x)) { const alt=s.vertrauen[id], z=y>0&&alt>50 ? y*Math.max(.25,1-(alt-50)/45) : y; s.vertrauen[id]=klemm(alt+z); if (y>=3) s.beachtet[id]=s.q; d.v[id]=s.vertrauen[id]-alt; } continue; }
      const alt=s[key]; s[key] = key==='g'||key==='p' ? alt+x : key==='e' ? Math.max(0,alt+x) : klemm(alt+x); d[key]=s[key]-alt;
    }
    return d;
  }
  function neid(s,fx,d) {
    const v=fx.v||{};
    for (const id in v) { const r=NEID[id]; if (v[id]>=SCHWER.neidAb && (v[r]||0)<v[id]/2) { const x=wirke(s,{v:{[r]:-v[id]*SCHWER.neid}}); d.v[r]=(d.v[r]||0)+x.v[r]; } }
    return d;
  }
  const merke = (s,m) => { for (const [id,t] of Object.entries(m||{})) s.merk[id].unshift({ q:s.q, t }); };
  const wert = (x,s) => typeof x==='function' ? x(s) : x;

  const ereignis = s => EREIGNISSE.find(e=>e.id===s.ev);
  const moeglich = s => EREIGNISSE.filter(e=>!(e.id in s.wahlen) && s.q>=e.von && s.q<=e.bis && (!e.zeit||QUARTALE[s.q].startsWith(e.zeit)) && (!e.wenn||e.wenn(s)));
  function ziehe(s) {
    const topf=moeglich(s).map(e=>({ id:e.id, x:(e.wenn?7:e.zeit||e.von===e.bis?2:1)*(s.zuletzt.includes(e.id)?.2:1) }));
    let z=Math.random()*topf.reduce((n,e)=>n+e.x,0);
    s.ev=(topf.find(e=>(z-=e.x)<0)||topf[topf.length-1]).id;
  }
  // macht Spielstände der ersten Version passend
  function lade(s) {
    if (s && s.v===1) { s.v=2; s.zuletzt=[]; s.wahlen=Object.fromEntries((s.verlauf||[]).map((x,i)=>[FRUEHER[i],x])); s.ev=s.phase==='ereignis'?FRUEHER[s.q]:null; if (s.wahlen.dmark===2) s.flags.anschreiben=true; delete s.verlauf; }
    if (s && !s.beachtet) s.beachtet=Object.fromEntries(Object.keys(LEUTE).map(id=>[id,s.q]));
    return s && s.v===2 ? s : null;
  }
  const kannWahl = (s,w) => (wert(w.fx,s).g||0) >= 0 || s.g + wert(w.fx,s).g >= 0;

  function waehle(s,i) {
    const ev=ereignis(s), w=ev.wahl[i];
    if (s.phase!=='ereignis' || !w || !kannWahl(s,w)) return false;
    const text=wert(w.folge,s), fx=wert(w.fx,s), d=neid(s, fx, wirke(s,fx));
    if (w.flag) s.flags[w.flag]=true;
    if (w.weg) s.flags[w.weg]=false;
    if (w.flag==='versprechen') s.flags.versprochenIn=s.q;
    merke(s,w.merk); s.wahlen[ev.id]=i;
    s.folge={ titel:ev.titel, wahl:w.t, text, d }; s.phase='planen';
    return true;
  }

  function baue(s,id,ort) {
    const p=PROJEKTE.find(x=>x.id===id), o=p.orte ? p.orte.find(x=>x.id===ort) : p;
    if (s.phase!=='planen' || !o || s.gebaut[id] || s.abende<1 || s.g<p.kosten) return null;
    s.abende--; s.gebaut[id]=ort||true; s.g-=p.kosten;
    const d=neid(s,o.fx,wirke(s,o.fx)); d.g=-p.kosten; if (o.flag) s.flags[o.flag]=true; merke(s,o.merk);
    if (id==='club' && s.flags.versprechen) { s.flags.versprechen=false; const x=wirke(s,{v:{mandy:8}}); d.v.mandy=(d.v.mandy||0)+x.v.mandy; merke(s,{mandy:'Versprochen und gehalten. Kommt nicht oft vor.'}); }
    return d;
  }
  const AKTIONEN = {
    antrag: s => { const n=s.flags.antraege||0; s.flags.antraege=n+1; return { g:Math.max(4,9-n) }; },
    backen: s => { s.flags.backen=(s.getan.backen||0)+1; return { p:2 }; },
    spende: s => ({ p:-5, g:5, r:-6, v:{ sauer:2, wehr:2 } }),
  };
  const antragHoehe = s => Math.max(4, 9-(s.flags.antraege||0));
  function aktion(s,id) {
    if (s.phase!=='planen' || s.getan[id]) return null;
    if (id==='spende') { if (s.p<5) return null; } else { if (s.abende<1) return null; s.abende--; }
    s.getan[id]=1; return wirke(s, AKTIONEN[id](s));
  }
  function besuche(s,id) {
    if (s.phase!=='planen' || s.abende<1 || s.getan['b_'+id]) return null;
    s.abende--; s.getan['b_'+id]=1;
    return wirke(s, { r: id==='sauer' ? -4 : -1, v:{ [id]: s.vertrauen[id]>=70 ? 3 : 6 } });
  }
  function baueAus(s,id) {
    const a=AUSBAU.find(x=>x.id===id);
    if (s.phase!=='planen' || s.ausbau[id] || s.p<a.kosten) return null;
    s.ausbau[id]=true; return wirke(s,{ p:-a.kosten });
  }

  // Bäckerei: Posten einzeln, damit man sieht, woher das Geld kommt
  function backbilanz(s) {
    const f=s.flags, a=s.ausbau, kunden=[
      ['Stammkunden aus dem Dorf', s.e*0.24], ['Ausflügler', s.t*0.8],
      f.platzBaeckerei&&['Dorfplatz vor der Tür',18], f.radBaeckerei&&['Radler',20], a.wagen&&['Verkaufswagen',26], a.cafe&&['Café-Ecke',6+s.t*0.6], f.kruste&&['Mürbower Kruste',12], f.bahnhof&&['Bahnhofscafé',12],
      f.billi&&['Billi-Markt',-24], f.umgehung&&['Umgehungsstraße',-14] ].filter(Boolean);
    const [zul,marge] = { billig:[1.12,.034], normal:[1,.044], teuer:[.86,.056] }[s.preis];
    const zahl=Math.max(0, kunden.reduce((n,x)=>n+x[1],0)*zul), jeKunde=marge+(a.ofen?.01:0)+(f.lehrling?.003:0);
    const extra=[ f.schule&&['Schulauftrag',2], f.hotel&&['Hotelbrötchen',2.2], f.halle&&['Große Backhalle',1.2], f.backfix&&['Backfix',1], f.mittag&&['Mittagstisch',.8], f.gross&&['Großbäckerei',2] ].filter(Boolean);
    const verkauf=zahl*jeKunde, fix=4.5;
    return { kunden, zahl, verkauf, extra, fix, gewinn: verkauf+extra.reduce((n,x)=>n+x[1],0)-fix };
  }
  const einnahmen = s => 2 + s.w*0.09 + s.t*0.04 + Math.max(0,s.e-380)*0.01 - Object.keys(s.gebaut).length*0.35;
  const betriebswert = s => s.p + AUSBAU.reduce((n,a)=>n+(s.ausbau[a.id]?a.kosten*.6:0),0);

  function beende(s) {
    if (s.phase!=='planen') return false;
    const vor={ g:s.g,p:s.p,e:s.e,r:s.r, v:{...s.vertrauen} }, b=backbilanz(s), ein=einnahmen(s), noten=[];
    s.p+=b.gewinn; s.g+=ein;
    const zuzug=Math.round(klemm((s.w-34)/7+(s.k-24)/14+(s.t-15)/25,-5,8)); s.e+=zuzug;
    if (zuzug<0) noten.push(`${-zuzug} Leute sind weggezogen. Es fehlt vor allem an Arbeit.`); else if (zuzug>0) noten.push(`${zuzug} Leute sind nach Mürbow gezogen.`);
    const reden=s.r/22; for (const id in s.vertrauen) s.vertrauen[id]=klemm(s.vertrauen[id]-reden*(id==='sauer'?1.4:1)-SCHWER.grund-s.q*SCHWER.jeQuartal-Math.max(0,s.vertrauen[id]-55)*.05);
    for (const k of ['w','k','t']) s[k]=klemm(s[k]-1-Math.max(0,s[k]-50)*.02);
    if (s.q===4) noten.push('Der Anfangsbonus ist aufgebraucht. Die Leute erwarten jetzt mehr von dir.');
    for (const id in s.vertrauen) if (s.q-s.beachtet[id]>=SCHWER.vergessenNach) { s.vertrauen[id]=klemm(s.vertrauen[id]-SCHWER.vergessen); noten.push(`${LEUTE[id].name} fühlt sich von dir vergessen.`); }
    if (s.p<4) { for (const id in s.vertrauen) s.vertrauen[id]=klemm(s.vertrauen[id]-SCHWER.laden); noten.push('In deiner Bäckerei fehlt das Geld für Mehl, um neun ist alles ausverkauft. Das Dorf fragt sich, ob du auch die Gemeinde so führst.'); }
    const stolz=s.r<20 ? klemm((betriebswert(s)-20)*SCHWER.stolz,0,SCHWER.stolzMax) : 0;
    if (stolz) { for (const id in s.vertrauen) s.vertrauen[id]=klemm(s.vertrauen[id]+stolz); if (stolz>=.8) noten.push('Deine Bäckerei läuft gut, und keiner redet schlecht darüber. Darauf ist das Dorf auch ein wenig stolz.'); }
    if (s.r>=30) noten.push('Im Dorf wird über deine Geschäfte geredet. Das kostet dich bei allen Vertrauen.');
    if (s.preis==='billig') { wirke(s,{v:{sauer:2,mandy:1,wehr:1}}); } if (s.preis==='teuer') { wirke(s,{r:1,v:{sauer:-2.5,mandy:-1,wehr:-1}}); noten.push('Erika erzählt jedem, was deine Schrippen kosten.'); }
    s.r=klemm(s.r-2);
    if (s.flags.versprechen && s.q-s.flags.versprochenIn>=4) { s.flags.versprechen=false; wirke(s,{r:5,v:{mandy:-22,sauer:-3}}); merke(s,{mandy:'Du hast einen Jugendclub versprochen. Ich habe es aufgeschrieben.'}); noten.push('Mandy hat ein Jahr auf den Jugendclub gewartet. Jetzt wartet sie nicht mehr.'); }
    s.bericht={ quartal:QUARTALE[s.q], backen:b.gewinn, gemeinde:ein, zuzug, noten, vertrauen:Object.fromEntries(Object.keys(s.vertrauen).map(id=>[id,s.vertrauen[id]-vor.v[id]])) };
    s.folge=null;
    if (s.p<-6) { s.phase='pleite'; return true; }
    s.q++; s.phase = s.q>=QUARTALE.length ? 'wahl' : 'bericht';
    return true;
  }
  function weiter(s) { if (s.phase==='intro'||s.phase==='bericht') { s.phase='ereignis'; ziehe(s); s.abende=ABENDE; s.getan={}; s.bericht=null; return true; } return false; }

  const mittel = s => Object.values(s.vertrauen).reduce((a,b)=>a+b,0)/5;
  const entwicklung = s => (s.w+s.k+s.t)/3;
  function wahl(s) {
    const anteil=klemm(14+mittel(s)*0.62+entwicklung(s)*0.12-Math.max(0,s.r-15)*0.18, 4, 94);
    const freund=s.vertrauen.radtke>=60, sieg=anteil>50, reich=betriebswert(s)>=55, blueht=entwicklung(s)>=50;
    const gegner=freund?'Dr. Volker Brandes, Berater aus Bielefeld':'Horst Radtke';
    const titel = sieg ? (reich&&blueht?'Der goldene Bäcker von Mürbow':blueht?'Der Bürgermeister, der sein Dorf geweckt hat':reich?'Bürgermeister mit gut gefüllter Brotdose':'Noch einmal vier Jahre')
      : (reich&&s.r>=30?'Reich geworden, abgewählt':blueht?'Das Dorf blüht, dein Stuhl ist weg':reich?'Dann eben nur noch Bäcker':'Zurück an den Ofen');
    return { anteil, sieg, gegner, freund, reich, blueht, titel };
  }
  return { SCHWER, EIFER, QUARTALE, ABENDE, LEUTE, PROJEKTE, AUSBAU, EREIGNISSE, neu, lade, moeglich, wert, ereignis, kannWahl, waehle, baue, aktion, antragHoehe, besuche, baueAus, backbilanz, einnahmen, betriebswert, beende, weiter, mittel, entwicklung, wahl };
})();
if (typeof module!=='undefined') module.exports=Spiel;
