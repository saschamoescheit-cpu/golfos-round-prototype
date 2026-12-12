import { tr } from './i18n';
import { isNative } from './native';

// Help in the profile (Sascha 23.10.2026: "an introduction video – a kind of tutorial – and an FAQ, anchored in the
// profile"): the tutorial in chapters plus the whole tour (made in GolfOS/tutorial: recorded in the app, subtitles and
// a computer voice), and the frequent questions by topic – every answer with the chapter that shows it.
// The videos are files of the app (public/help/<id>.mp4, poster <id>.jpg) – loaded only when played, not kept offline.

export interface HelpVideo {
  id: string;
  title: () => string;
  about: () => string;
  /** length as shown, e.g. "0:58" */
  length: string;
}

export const HELP_VIDEOS: HelpVideo[] = [
  { id: 'start', title: () => tr('Start a round', 'Runde starten'), about: () => tr('Course, loops, your tee, playing handicap, birdie book', 'Platz, Schleifen, dein Tee, Vorgabe, Birdiebook'), length: '0:59' },
  { id: 'flight', title: () => tr('Flight & format', 'Flight & Spielform'), about: () => tr('Players, their tees, kind of round, mode, scoring', 'Spieler, ihre Tees, Rundenart, Modus, Scoring'), length: '1:48' },
  { id: 'map', title: () => tr('On the round', 'Auf der Runde'), about: () => tr('Distances, weather, tools, your spread, all holes', 'Entfernungen, Wetter, Werkzeuge, Streuung, alle Löcher'), length: '0:56' },
  { id: 'caddie', title: () => tr('The caddie', 'Der Caddie'), about: () => tr('Club, plays like, ask, rules, hole notes', 'Schläger, spielt wie, Fragen, Regeln, Lochnotizen'), length: '1:05' },
  { id: 'score', title: () => tr('Shots & score', 'Schläge & Score'), about: () => tr('"Shot here", score and putts, next hole, finish', '„Schlag hier“, Score und Putts, nächstes Loch, beenden'), length: '0:36' },
  { id: 'review', title: () => tr('Check & sign', 'Prüfen & signieren'), about: () => tr('Shots on the map, club, strike and flight, "hole fits", summary', 'Schläge auf der Karte, Schläger, Treffer und Flugbahn, „Loch passt“, Fazit'), length: '1:57' },
  { id: 'stats', title: () => tr('Statistics & My golf', 'Statistik & Mein Golf'), about: () => tr('Strokes gained, clubs and spread, progress', 'Strokes Gained, Schläger und Streuung, Verlauf'), length: '0:59' },
  { id: 'profile', title: () => tr('Profile & account', 'Profil & Konto'), about: () => tr('My bag, all devices, notifications, help', 'Mein Bag, alle Geräte, Mitteilungen, Hilfe'), length: '0:49' },
  // the launch monitor (night run 27./28.10.2026): a session into the bag, its own page, the range in the stats
  { id: 'launch', title: () => tr('Launch monitor', 'Launch-Monitor'), about: () => tr('Import a session, the range page, range shots in the stats', 'Sitzung importieren, die Range-Seite, Range-Schläge in der Statistik'), length: '1:10' },
  // the Games module (night 25./26.10.2026 – Sascha tests Games next); not part of the Rounds tour
  { id: 'games', title: () => tr('Playing games', 'Games spielen'), about: () => tr('Format and favourites, players, scores on the map, settling up, balance, swipe to delete', 'Spielform und Favoriten, Mitspieler, Scores auf der Karte, Abrechnung, Bilanz, Löschen per Wischen'), length: '1:27' },
  // bets and tournaments in Games (night run 01./02.11.2026) – their own videos, not part of the Rounds tour
  { id: 'wagers', title: () => tr('Bets', 'Wetten'), about: () => tr('A pool over the trip, the library, own bets, inviting right at a player, start the round, the standing, the settlement', 'Ein Pool über die Reise, die Bibliothek, eigene Wetten, beim Spieler einladen, Runde starten, der Stand, die Abrechnung'), length: '3:11' },
  { id: 'tours', title: () => tr('Tournaments', 'Turniere'), about: () => tr('The draw and the tee times, players moved, several rounds, special prizes, live leaderboard', 'Einteilung und Startzeiten, Spieler verschieben, mehrere Runden, Sonderwertungen, Live-Leaderboard'), length: '3:06' },
  // the balance and a tournament over several rounds (Sascha 04.11.2026)
  { id: 'balance', title: () => tr('Balance', 'Bilanz'), about: () => tr('Tiles and their filter, open amounts, a player\'s games, Paid and Received', 'Kacheln und Filter, offene Beträge, die Spiele mit einem Mitspieler, Bezahlt und Erhalten'), length: '1:08' },
  { id: 'tourrounds', title: () => tr('A tournament over several rounds', 'Turnier über mehrere Runden'), about: () => tr('Rounds, cut, the final dealt by result, the scorecards in the leaderboard', 'Runden, Cut, Finalrunde nach Ergebnis, Scorekarten im Leaderboard'), length: '0:58' },
  // Training (night 16./17.11.2026): topics as shots, a shot's four parts, a drill and its result, plans, history
  { id: 'training', title: () => tr('Training', 'Training'), about: () => tr('Topics and their shots, set-up and motion, a drill and its result, plans, history', 'Themen und ihre Schläge, Ansprache und Bewegung, eine Übung und ihr Ergebnis, Pläne, Verlauf'), length: '1:20' },
];
/** The whole tour in one video. */
export const HELP_TOUR: HelpVideo = { id: 'tour', title: () => tr('The whole tour', 'Der ganze Rundgang'), about: () => tr('Everything in one video', 'Alles in einem Video'), length: '9:09' };

export const helpVideoUrl = (id: string): string => `help/${id}.mp4`;
export const helpPosterUrl = (id: string): string => `help/${id}.jpg`;
/** The subtitles as their own track – to switch on and off (Sascha 23.10.2026). */
export const helpSubsUrl = (id: string): string => `help/${id}.vtt`;

const SUBS_KEY = 'golfos.help.subs.v1';
export function loadSubs(): boolean {
  try {
    return localStorage.getItem(SUBS_KEY) !== '0';
  } catch {
    return true;
  }
}
export function saveSubs(on: boolean): void {
  try {
    localStorage.setItem(SUBS_KEY, on ? '1' : '0');
  } catch {
    // storage full – the choice holds while the page is open
  }
}

export interface Faq {
  q: () => string;
  a: () => string;
  /** the chapter that shows it */
  video: string;
}
export interface FaqTopic {
  id: string;
  title: () => string;
  items: Faq[];
}

export const FAQ: FaqTopic[] = [
  {
    id: 'round',
    title: () => tr('Before the round', 'Vor der Runde'),
    items: [
      {
        // Sascha 12.11.2026: "a burger menu or so, to switch modules faster" – the sheet from below
        q: () => tr('How do I switch to another module quickly?', 'Wie wechsle ich schnell in ein anderes Modul?'),
        a: () =>
          tr(
            'Tap the module button top left. A sheet comes up from below with all modules and what is to do in each – the one you are in is marked green. A tap goes there; each module keeps where you were. The house at the top of the sheet, next to ✕, goes back to the start page.',
            'Oben links auf den Modul-Knopf tippen. Von unten kommt ein Blatt mit allen Modulen und was in jedem zu tun ist – das, in dem du bist, ist grün umrandet. Ein Tipp wechselt dorthin; jedes Modul merkt sich, wo du warst. Das Haus oben im Blatt, neben ✕, führt zurück zur Startseite.',
          ),
        video: 'start',
      },
      {
        // Sascha 13.11.2026: "eine Glocke für Notifications – alles in die Inbox"
        q: () => tr('Where do I find requests and invitations?', 'Wo finde ich Anfragen und Einladungen?'),
        a: () =>
          tr(
            'In the inbox: the tray top right, beside the sun mode. A green number says how many wait. In it: a request to join your round ("Let in" right there), a card someone asks to correct (as the host you confirm it right there), a friend request, invitations to a round, a game or bets, a new bet against you, a payment to you ("Received"), your scorecard to sign, a 5+5+10 challenge, rounds to check & sign and results to confirm – a tap goes straight there.',
            'In der Inbox: das Ablagefach oben rechts, neben dem Sonnenmodus. Eine grüne Zahl sagt, wie viel wartet. Darin: eine Beitrittsanfrage zu deiner Runde („Zulassen“ direkt dort), eine Karte, die jemand korrigieren möchte (als Host bestätigst du es direkt dort), eine Freundschaftsanfrage, Einladungen zu Runde, Spiel oder Wetten, eine neue Wette gegen dich, eine Zahlung an dich („Erhalten“), deine Scorekarte zum Unterschreiben, eine 5+5+10-Herausforderung, Runden zum Prüfen & Signieren und Ergebnisse zum Bestätigen – ein Tipp führt direkt hin.',
          ),
        video: 'start',
      },
      {
        // Sascha 13.11.2026: all languages, the phone's language at the first start, the language in the profile
        q: () => tr('How do I change the language?', 'Wie stelle ich die Sprache um?'),
        a: () =>
          tr(
            'In your profile, "Language": English, German, Spanish, French, Italian, Dutch, Portuguese, Swedish, Danish, Norwegian, Finnish, Polish, Japanese or Chinese. At the first start the app takes your phone\'s language when it is one of them – otherwise English.',
            'Im Profil unter „Sprache“: Englisch, Deutsch, Spanisch, Französisch, Italienisch, Niederländisch, Portugiesisch, Schwedisch, Dänisch, Norwegisch, Finnisch, Polnisch, Japanisch oder Chinesisch. Beim ersten Start nimmt die App die Sprache deines Handys, wenn sie dabei ist – sonst Englisch.',
          ),
        video: 'profile',
      },
      {
        // Sascha 12.11.2026: "+" and the pencil floating bottom right, the same in the whole app; edits save by themselves
        q: () => tr('Where do I start something new – and where do I change it?', 'Wo starte ich etwas Neues – und wo ändere ich es?'),
        a: () =>
          tr(
            'Bottom right, above the menu: the round green "+" starts something new on every list – a round, a game, a bet, a tournament, a payment, a friend. On a page that can be changed (a pool, a tournament, your bag) the pencil sits there too. Changes are saved by themselves – close the sheet when you are done.',
            'Unten rechts über dem Menü: Das runde grüne „+“ startet auf jeder Liste etwas Neues – eine Runde, ein Spiel, eine Wette, ein Turnier, eine Zahlung, einen Freund. Auf Seiten, die sich ändern lassen (Pool, Turnier, Mein Bag), sitzt dort auch der Stift. Änderungen werden von selbst gespeichert – das Blatt einfach schließen, wenn du fertig bist.',
          ),
        video: 'start',
      },
      {
        // Sascha 11.11.2026, design round 4: "ohne Schieberegler – einheitlich in der gesamten App"
        q: () => tr('How do I switch something on or off?', 'Wie schalte ich etwas an oder aus?'),
        a: () =>
          tr(
            'Every setting is a row: on the right it says "On" or "Off". A tap opens a sheet with both – pick one, it is saved at once. In a list of several (players to challenge, rounds that count, extras of a game) you tick the ones you want.',
            'Jede Einstellung ist eine Zeile: rechts steht „An“ oder „Aus“. Ein Tipp öffnet ein Blatt mit beidem – wählen, fertig, es ist sofort gespeichert. In einer Liste mit mehreren (Gegner, zählende Runden, Extras eines Spiels) hakst du die gewünschten an.',
          ),
        video: 'start',
      },
      {
        // Sascha 11.11.2026, design round 2: "Läuft gerade" → "Jetzt dran", green, a direct way to each
        q: () => tr('What is "Up now" on the start page?', 'Was ist „Jetzt dran“ auf der Startseite?'),
        a: () =>
          tr(
            'Everything that is running or waiting for you, in one green card: a paused round, today’s tournament, rounds to check and sign, a pool on its days, results to confirm, a paused training, your Agility training of the day. A tap goes straight there. When nothing is up, the card is not there. A round of your bets settled shows below it as a row with what each one won or lost – a tap opens the pool on that round, swiped to the left it is put aside ("Undo" brings it back).',
            'Alles, was gerade läuft oder auf dich wartet, in einer grünen Karte: eine pausierte Runde, das Turnier von heute, Runden zum Prüfen und Signieren, ein Pool an seinen Tagen, Ergebnisse zum Bestätigen, ein pausiertes Training, dein Agility-Training des Tages. Ein Tipp führt direkt dorthin. Ist nichts dran, fehlt die Karte. Eine abgerechnete Runde deiner Wetten steht darunter als Zeile mit dem, was jeder gewonnen oder verloren hat – ein Tipp öffnet den Pool auf dieser Runde, nach links gewischt ist sie ausgeblendet („Rückgängig“ holt sie zurück).',
          ),
        video: 'start',
      },
      {
        q: () => tr('How do I start a round?', 'Wie starte ich eine Runde?'),
        a: () =>
          tr(
            'Play → "New round", pick the course (nearby or by its name), the loops, your tee and the players (a player swiped to the left is removed – "Undo" brings him back), then "Start round".',
            'Spielen → „Neue Runde“, Platz wählen (in der Nähe oder per Name), dann Schleifen, dein Tee und die Spieler (einen Spieler nach links wischen entfernt ihn – „Rückgängig“ holt ihn zurück) – und „Runde starten“.',
          ),
        video: 'start',
      },
      {
        q: () => tr('Where does my playing handicap come from?', 'Woher kommt meine Vorgabe?'),
        a: () =>
          tr(
            'From your handicap index (profile) with the course rating and slope of your tee. If the course has none in the app, enter them once from the scorecard – other players then get them too.',
            'Aus deinem Handicap-Index (Profil) mit Course Rating und Slope deines Tees. Kennt die App die Werte nicht, trägst du sie einmal von der Scorekarte ein – andere Spieler bekommen sie dann auch.',
          ),
        video: 'start',
      },
      {
        q: () => tr('What is the birdie book?', 'Was ist das Birdiebook?'),
        a: () =>
          tr(
            'Every hole on one page: the plan from the tee, hazards with their distances, the green, your record and your hole note. In the round setup.',
            'Jedes Loch auf einer Seite: der Plan vom Abschlag, Gefahren mit Entfernungen, das Grün, deine Bilanz und deine Lochnotiz. Zu finden beim Einrichten der Runde.',
          ),
        video: 'start',
      },
      {
        q: () => tr('Does the app work without a connection?', 'Geht die App ohne Netz?'),
        a: () =>
          tr(
            'Yes. Open the course once with a connection (e.g. at the hotel) and wait for "Map saved for offline" – then the round works without network, and everything is sent later.',
            'Ja. Öffne den Platz einmal mit Netz (z. B. im Hotel-WLAN) und warte auf „Karte offline gespeichert“ – dann läuft die Runde ohne Netz, abgeglichen wird später.',
          ),
        video: 'start',
      },
      {
        q: () => tr('A hole has no map – what now?', 'Ein Loch hat keine Karte – was tun?'),
        a: () =>
          tr(
            'Tap the tee on the aerial photo, then draw once round the green with one finger (two fingers move and zoom the map) and save – the hole is there from then on. Or "Enter score only": every hole without a map then opens on the score entry for the rest of the round; "Map" in the bar at the bottom still draws one in. Playing together on several phones, one is enough: the hole set up goes to the others of the round (a tournament: every flight) – where they have none of their own. Afterwards too: in "Check the shots" a hole without a map offers "Set up the hole".',
            'Abschlag auf dem Luftbild antippen, dann mit einem Finger einmal um das Grün fahren (zwei Finger verschieben und zoomen die Karte) und speichern – ab dann ist das Loch da. Oder „Nur Score eintragen“: Für den Rest der Runde öffnet jedes Loch ohne Karte gleich die Score-Eingabe; „Karte“ in der Leiste unten zeichnet trotzdem eins ein. Spielt ihr auf mehreren Handys zusammen, reicht einer: Das eingerichtete Loch geht an die anderen der Runde (im Turnier an alle Flights) – wo sie kein eigenes haben. Auch nachträglich: In „Schläge prüfen“ bietet ein Loch ohne Karte „Loch einrichten“.',
          ),
        video: 'start',
      },
      {
        // Sascha 10.11.2026: "beside the arrow for back, swipe one level back"
        q: () => tr('How do I go back – is there a swipe?', 'Wie komme ich zurück – geht das auch mit Wischen?'),
        a: () =>
          tr(
            'The arrow at the top left – or swipe from the left edge of the screen to the right, as everywhere on the iPhone: an open sheet closes first, then one level back.',
            'Mit dem Pfeil oben links – oder vom linken Bildschirmrand nach rechts wischen, wie überall auf dem iPhone: Ein offenes Blatt schließt sich zuerst, dann geht es eine Ebene zurück.',
          ),
        video: 'start',
      },
      {
        q: () => tr('Can I use my Apple Watch?', 'Kann ich meine Apple Watch nutzen?'),
        a: () =>
          tr(
            'Yes, in the iPhone app with an Apple Watch Series 8 or later (older ones work too, without feeling the ball). Install GolfOS on the watch (Watch app on the iPhone → GolfOS → Install). When you start a round – or a game on the map, it counts the shots there too –, the watch app opens with a golf workout: it shows the hole and the distances to the front, middle and back of the green from where you stand, and it feels every swing – each one is a shot of the round at the watch\'s place, also when the phone lies in the cart. Practice swings at the same spot count once. Bumps while driving in the cart do not count either: a swing while the watch moves faster than walking (9 km/h) is no shot. A shot’s place is the mean of the watch’s fixes while you stood at the ball – more exact than one fix. When the phone lies in the cart, the map and the distances follow the watch: it sends its place every few seconds. The phone’s microphone does not count the range’s cracks before the round either. Warming up on the range before the round does not count: before the first shot, a swing far from every tee – or more than 10 minutes before a tournament’s tee time – is not a shot. A wrong one: tap the arrow on the watch to take it back; + notes a shot by hand. Putts come from the score. The watch also listens for the crack of the hit (nothing is recorded): a swing with its crack is a shot for sure, a short chip counts with its crack – allow the microphone on the watch; without it the motion alone counts. It keeps its own GPS track too – the round’s way is the watch’s, not the cart’s. Swiped up: the hole as a picture – fairways, bunkers, water, the green and where you stand, the distance over it.',
            'Ja, in der iPhone-App mit einer Apple Watch ab Series 8 (ältere gehen auch, spüren aber den Ball nicht). GolfOS auf der Uhr installieren (Watch-App auf dem iPhone → GolfOS → Installieren). Beim Start einer Runde – oder eines Spiels auf der Karte, auch dort zählt sie die Schläge – öffnet sich die Uhr-App mit einem Golf-Training: Sie zeigt das Loch und die Entfernungen bis Grün vorne, Mitte und hinten von deinem Standort – und spürt jeden Schwung. Jeder wird ein Schlag der Runde an der Stelle der Uhr, auch wenn das Handy im Cart liegt. Probeschwünge an derselben Stelle zählen einmal. Bodenwellen beim Fahren im Cart zählen auch nicht: Ein Schwung, während sich die Uhr schneller als Gehtempo (9 km/h) bewegt, ist kein Schlag. Der Ort eines Schlags ist das Mittel der Uhr-Positionen, während du am Ball standest – genauer als ein einzelner Punkt. Liegt das Handy im Cart, folgen Karte und Entfernungen der Uhr: Sie schickt ihre Position alle paar Sekunden. Auch das Handy-Mikrofon zählt die Knalle auf der Range vor der Runde nicht. Einspielen auf der Range vor der Runde zählt nicht: Vor dem ersten Schlag ist ein Schwung weit weg von jedem Abschlag – oder mehr als 10 Minuten vor der Startzeit eines Turniers – kein Schlag. Einer zu viel: auf der Uhr den Pfeil tippen und er ist weg; + erfasst einen Schlag von Hand. Putts kommen aus dem Score. Die Uhr hört außerdem auf den Treffmoment (es wird nichts aufgenommen): Ein Schwung mit Knall ist sicher ein Schlag, ein kurzer Chip zählt mit seinem Knall – dafür auf der Uhr das Mikrofon erlauben; ohne zählt die Bewegung allein. Sie zeichnet auch ihre eigene GPS-Spur auf – der Weg der Runde ist der der Uhr, nicht der des Carts. Nach oben gewischt: das Loch als Bild – Fairways, Bunker, Wasser, Grün und dein Standort, die Entfernung darüber.',
          ),
        video: 'start',
      },
      // Sascha 16.11.2026: "Auf der Apple Watch wäre auch die Anzeige vom Wind hilfreich" – "wenn die Grün-Slopes kommen,
      // wenn der Spieler auf dem Grün ist"
      {
        q: () => tr('Does the watch show the wind and the green’s slope?', 'Zeigt die Uhr den Wind und das Gefälle des Grüns?'),
        a: () =>
          tr(
            'Yes. Under the distances: the wind – the arrow shows where it blows (up is towards the flag), its speed in km/h, how it plays (into the wind, downwind, from the right or left) and the gusts when they are stronger; the hole’s picture shows it too. It comes from the phone and is renewed every 10 minutes. On the green, the watch shows the green instead of the distances: its slope in the colours of the phone’s green charts, arrows where the ball runs, the flag and where you stand – and below the green’s main slope, e.g. “2.1 % · falls to the left”. That needs the green’s heights on the phone and “Green slope on the green” on in the caddie settings – not in a tournament.',
            'Ja. Unter den Entfernungen steht der Wind: Der Pfeil zeigt, wohin er weht (nach oben ist Richtung Fahne), dazu km/h, wie er spielt (Gegenwind, Rückenwind, von rechts oder links) und die Böen, wenn sie stärker sind; auch das Lochbild zeigt ihn. Er kommt vom Handy und wird alle 10 Minuten erneuert. Auf dem Grün zeigt die Uhr statt der Entfernungen das Grün: sein Gefälle in den Farben der Grün-Karten im Handy, Pfeile, wohin der Ball läuft, die Fahne und deinen Standort – darunter das Hauptgefälle, z. B. „2,1 % · fällt nach links“. Dafür braucht das Handy die Höhen des Grüns und „Grün-Neigung auf dem Grün“ in den Caddie-Einstellungen – nicht im Turnier.',
          ),
        video: 'start',
      },
      {
        q: () => tr('How do I put GolfOS on the home screen?', 'Wie lege ich GolfOS auf den Home-Bildschirm?'),
        a: () =>
          isNative()
            ? tr('You are using the app already – nothing to do.', 'Du nutzt schon die App – hier ist nichts zu tun.')
            : tr('iPhone: open GolfOS in Safari → Share → "Add to Home Screen". It then opens like an app – needed for notifications.', 'iPhone: GolfOS in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Dann öffnet es sich wie eine App – nötig für Mitteilungen.'),
        video: 'profile',
      },
    ],
  },
  {
    id: 'course',
    title: () => tr('On the course', 'Auf dem Platz'),
    items: [
      {
        q: () => tr('Can I aim elsewhere or lay up on a par 3?', 'Kann ich auf einem Par 3 woanders hinzielen oder vorlegen?'),
        a: () =>
          tr(
            'Yes: drag the ring on the green – beside the flag or short of the green. Untouched, the caddie plans as usual; moved, he plays to your target.',
            'Ja: Zieh den Ring auf dem Grün – neben die Fahne oder vor das Grün. Unbewegt plant der Caddie wie gewohnt, verschoben spielt er auf dein Ziel.',
          ),
        video: 'map',
      },
      {
        // Sascha 16.11.2026: "Ich ziele ja nicht immer Mitte Bahn. Daher habe ich Streuungen in den Schlägern, die nicht der
        // Realität entsprechen"
        q: () => tr('I did not aim at the middle – how does my spread know?', 'Ich habe nicht auf die Mitte gezielt – woher weiß das meine Streuung?'),
        a: () =>
          tr(
            'In "Check shots" open a shot: under "Where did you aim?" pick Fairway left, middle or right (off the tee) or Flag, Green centre or Lay up – or "On the map" and drag the crosshair to the exact spot. It is saved at once, and the spread of that club is measured against your aim instead of the middle of the hole or the flag. A lay-up counts for the side, not for how far the club goes.',
            'In „Schläge prüfen“ einen Schlag öffnen: unter „Wohin hast du gezielt?“ Bahn links, Bahnmitte oder Bahn rechts (vom Abschlag) bzw. Fahne, Grünmitte oder Vorlegen wählen – oder „Auf der Karte“ und das Fadenkreuz genau dahin ziehen. Es wird sofort gespeichert, und die Streuung dieses Schlägers wird gegen dein Ziel gerechnet statt gegen die Bahnmitte oder die Fahne. Ein Vorleger zählt zur Seite, nicht für die Weite des Schlägers.',
          ),
        video: 'review',
      },
      {
        q: () => tr('What is the green ellipse on the map?', 'Was ist die grüne Ellipse auf der Karte?'),
        a: () =>
          tr(
            'Your spread with the club: 8 of 10 balls land in it. From 5 checked shots it is yours (solid line); before that from your launch monitor data if you imported some, else an estimate from your handicap (dashed) – short clubs spread more in length, long ones more to the side. The cone symbol switches it on and off; the club next to it picks another one.',
            'Deine Streuung mit dem Schläger: 8 von 10 Bällen landen darin. Ab 5 geprüften Schlägen ist sie deine eigene (durchgezogen); vorher aus deinen Launch-Monitor-Daten, wenn du welche importiert hast, sonst nach Handicap geschätzt (gestrichelt) – kurze Schläger streuen mehr in der Länge, lange mehr zur Seite. Das Kegel-Symbol schaltet sie an und aus, der Schläger links daneben wählt einen anderen.',
          ),
        video: 'map',
      },
      {
        q: () => tr('Can I use the data of my launch monitor?', 'Kann ich Daten von meinem Launch-Monitor übernehmen?'),
        a: () =>
          tr(
            'Yes – Garmin R10, Trackman and Foresight: export the session as CSV in the device’s app and load it under Profile → My bag → "Import launch monitor data". "Use" takes the carries as measured; clubs not in the file stay as you entered them, a club the bag lacks can be added. Each session gets its own page – spread, gaps, flight, swing – and in Statistics the range shots can be shown beside the course’s.',
            'Ja – Garmin R10, Trackman und Foresight: Exportiere die Sitzung in der App des Geräts als CSV und lade sie unter Profil → Mein Bag → „Launch-Monitor-Daten importieren“. „Übernehmen“ setzt die Weiten so, wie gemessen; Schläger, die nicht in der Datei stehen, bleiben, wie du sie eingetragen hast, ein fehlender Schläger lässt sich hinzufügen. Jede Sitzung hat ihre eigene Seite – Streuung, Abstände, Flugbahn, Schwung –, und in der Statistik lassen sich die Range-Schläge neben die vom Platz legen.',
          ),
        video: 'profile',
      },
      {
        q: () => tr('What do the numbers top right mean?', 'Was bedeuten die Zahlen oben rechts?'),
        a: () => tr('The distances from where you stand to the back, middle and front of the green (GPS).', 'Die Entfernungen von deinem Standort bis hinten, Mitte und vorne aufs Grün (GPS).'),
        video: 'map',
      },
      {
        q: () => tr('What does "plays like" mean?', 'Was heißt „spielt wie“?'),
        // 16.11.2026: the course's height above the sea too (Sascha: "je 300 Höhenmeter 2 % länger")
        a: () =>
          tr(
            'How long the shot plays today: with the wind, the temperature, up- or downhill – and the course’s height above the sea: the ball flies about 2 % further per 300 m higher than where your distances come from (Profile → Caddie → "Height of your distances": "Automatic" takes your home course).',
            'Wie lang der Schlag heute spielt: mit Wind, Temperatur, bergauf oder bergab – und der Höhe des Platzes über dem Meer: Je 300 m höher als dort, wo deine Weiten entstanden sind, fliegt der Ball etwa 2 % weiter (Profil → Caddie → „Höhe deiner Weiten“: „Automatisch“ nimmt deinen Heimatclub).',
          ),
        video: 'caddie',
      },
      {
        q: () => tr('How are my shots recorded?', 'Wie werden meine Schläge erfasst?'),
        a: () =>
          tr(
            'The app records your way over the course and finds the shots after the round. More exact: tap "Shot here" at the ball before you hit.',
            'Die App zeichnet deinen Weg über den Platz auf und findet die Schläge nach der Runde. Genauer: Tippe beim Ball auf „Schlag hier“, bevor du schlägst.',
          ),
        video: 'score',
      },
      {
        q: () => tr('How do I enter the score?', 'Wie trage ich den Score ein?'),
        a: () => tr('On the green: tap the score at the bottom, then strokes and putts.', 'Auf dem Grün: unten auf den Score tippen, dann Schläge und Putts.'),
        video: 'score',
      },
      {
        q: () => tr('Can I pause a round?', 'Kann ich eine Runde unterbrechen?'),
        a: () => tr('Pull up the bar at the bottom → "Pause". On the start page "Continue".', 'Die Leiste unten hochziehen → „Pausieren“. Auf der Startseite „Fortsetzen“.'),
        video: 'map',
      },
      {
        // Sascha 12.11.2026, on the course: a player had to stop after 8 holes
        q: () => tr('A player has to stop – what then?', 'Ein Spieler muss abbrechen – was nun?'),
        a: () =>
          tr(
            'In the score entry tap his name → "Give up". From the next hole on (or this one, without a score yet) he is not scored any more; his holes up to there stay and can be signed. The leaderboard shows "WD after 8": Stableford counts his points, stroke play ranks him below without a total. "Plays on" in his line takes it back.',
            'In der Score-Erfassung auf seinen Namen tippen → „Aufgeben“. Ab dem nächsten Loch (oder diesem, wenn es noch keinen Score hat) wird er nicht mehr erfasst; seine Löcher bis dahin bleiben und lassen sich unterschreiben. Das Leaderboard zeigt „Aufg. nach 8“: Stableford zählt seine Punkte, im Zählspiel steht er ohne Wertung unten. „Spielt weiter“ in seiner Zeile nimmt es zurück.',
          ),
        video: 'score',
      },
      {
        // Sascha 11.11.2026: "bei Aufgeben in einem Turnier wäre es No Return" – and after which hole
        q: () => tr('Gave up in a series – what is "No Return"?', 'Aufgegeben in einer Serie – was heißt „No Return“?'),
        a: () =>
          tr(
            'When giving up you choose after which hole, and how the holes missing count in the series\' total: double bogey, by handicap, par – or "No Return": the round does not count, the board shows "NR" and the total says "on 5 rounds" against "on 6 rounds"; whoever has an NR stands after those who played every round.',
            'Beim Aufgeben wählst du, nach welchem Loch – und wie die fehlenden Löcher in der Gesamtwertung zählen: Doppelbogey, nach Vorgabe, Par – oder „No Return“: Die Runde zählt nicht, das Leaderboard zeigt „NR“, die Gesamtwertung „auf 5 Runden“ gegenüber „auf 6 Runden“; wer ein NR hat, steht hinter denen mit allen Runden.',
          ),
        video: 'score',
      },
      {
        // Sascha 16.11.2026, Orlando: "Thomas und Daniel spielen morgen und übermorgen Legends mit" – "Nur Tageswertung"
        q: () => tr('Someone plays only a few rounds of a series – how do I add them?', 'Jemand spielt nur ein paar Runden einer Serie mit – wie füge ich ihn hinzu?'),
        a: () =>
          tr(
            'Add them in those rounds only: open the round in the series, "Change the tournament", "Add player". In each of their rounds they count in full – leaderboard and day prizes. Whoever is in fewer than half of the rounds is a guest: not in the total, without the series\' prizes and its entry fee. In the tab of his round (e.g. R7) he is ranked with "Guest".',
            'Nur in diesen Runden hinzufügen: die Runde in der Serie öffnen, „Turnier bearbeiten“, „Spieler hinzufügen“. In jeder seiner Runden zählt er voll – Leaderboard und Tagespreise. Wer in weniger als der Hälfte der Runden dabei ist, ist Gast: nicht in der Gesamtwertung, ohne die Preise der Serie und ihr Startgeld. Im Reiter seiner Runde (z. B. R7) steht er mit Platz und „Gast“.',
          ),
        video: 'score',
      },
      {
        // Sascha 18.11.2026: the series in Bilanz (its own card, paid and confirmed as the bets) and in "Mein Golf" (Mockup B)
        q: () => tr('Where do I find what a series came to – and my tournaments?', 'Wo finde ich die Abrechnung einer Turnierserie – und meine Turniere?'),
        a: () =>
          tr(
            'Once the series is over: in Games & Bets → "Bilanz" as its own card (place, what it came to, what is open), its amounts under "Offene Beträge" and in each player\'s sheet ("· Serie"). Who pays taps "Bezahlt", the receiver confirms "Erhalten" in the inbox – it counts once confirmed, and the tournament\'s page shows it paid too. In Rounds → "Mein Golf" the block "Turniere": wins, how many, your average tournament round (gross to par, 18 holes) and each series or tournament with your place – a tap opens its final standing.',
            'Sobald die Serie beendet ist: in Games & Bets → „Bilanz“ als eigene Karte (Platz, was dabei herauskam, was offen ist), ihre Beträge unter „Offene Beträge“ und im Blatt jedes Mitspielers („· Serie“). Wer zahlt, tippt „Bezahlt“, der Empfänger bestätigt „Erhalten“ in der Inbox – es zählt, sobald bestätigt, und die Turnierseite zeigt es dann auch als bezahlt. In Rounds → „Mein Golf“ der Block „Turniere“: Siege, Anzahl, deine Ø Turnierrunde (brutto zu Par, 18 Löcher) und jede Serie oder jedes Turnier mit deinem Platz – ein Tipp öffnet den Endstand.',
          ),
        video: 'score',
      },
      {
        // Sascha 17./18.11.2026: the series over without a word – "Zählt nicht für ihn", "Alle Runden zuerst"
        q: () => tr('When is a series finished – and how is its final standing worked out?', 'Wann ist eine Turnierserie beendet – und wie wird der Endstand gerechnet?'),
        a: () =>
          tr(
            'Once every round is played out: every card through the last hole. A player without a single score in a round whose flights are all in did not play it – it does not hold the series open; scores entered afterwards count again. Then the series says "Endstand", the list the mark of the tile "played", and everyone who played gets "… ist beendet" with his place in the inbox; the series\' prizes are settled. The total: who played every round first, by the sum – then those on fewer rounds ("auf 4 Runden"), then a No Return.',
            'Sobald jede Runde fertig gespielt ist: jede Karte bis zum letzten Loch. Wer in einer Runde, deren Flights alle beendet sind, keinen einzigen Score hat, hat sie nicht gespielt – sie hält die Serie nicht offen; nachgetragene Scores zählen wieder. Dann zeigt die Serie „Endstand“, die Liste das Zeichen der Kachel „gespielt“, und jeder, der mitgespielt hat, bekommt „… ist beendet“ mit seinem Platz in die Inbox; die Preise der Serie werden abgerechnet. Die Gesamtwertung: Wer alle Runden gespielt hat, zuerst, nach der Summe – dann die auf weniger Runden („auf 4 Runden“), dann No Return.',
          ),
        video: 'score',
      },
      {
        // Sascha 17.11.2026, "Automatisch einladen": Thomas and Daniel were put into the Legends rounds and heard nothing
        q: () => tr('Do the players of a planned tournament get the invitation?', 'Bekommen die Spieler eines geplanten Turniers die Einladung?'),
        a: () =>
          tr(
            'Your linked friends do, by themselves: whoever you put into a tournament or into single rounds of a series gets the invitation in his inbox and a push – once, saving again asks nobody twice; on the day "Tournament today › Take part" puts him into his flight. Taken out before he answered, the invitation is withdrawn. Anyone else (a name typed in, not a linked friend): the tournament\'s page says "Not invited yet: …" above the invitation – send him the link or show the QR code.',
            'Deine verknüpften Freunde von selbst: Wen du in ein Turnier oder in einzelne Runden einer Serie einträgst, bekommt die Einladung in seine Inbox und als Mitteilung – einmal, erneutes Speichern fragt niemanden doppelt; am Turniertag bringt ihn „Turnier heute › Teilnehmen“ in seinen Flight. Nimmst du ihn wieder heraus, bevor er geantwortet hat, wird die Einladung zurückgezogen. Alle anderen (ein eingetippter Name, kein verknüpfter Freund): Die Turnierseite zeigt über der Einladung „Noch nicht eingeladen: …“ – schick ihm den Link oder zeig den QR-Code.',
          ),
        video: 'tours',
      },
      {
        // Sascha 11.11.2026: "Loch 4 als Loch 5 gesetzt – wie korrigiere ich das?"; Moritz on Cypress
        q: () => tr('A hole is drawn wrong – how do I correct it?', 'Ein Loch ist falsch eingezeichnet – wie korrigiere ich es?'),
        a: () =>
          tr(
            'On the course or in "Check shots": "Hole drawn wrong? Mark tee and green again" – tap the tee anew and draw once round the green with one finger: the app takes exactly that outline as the green; it goes to everyone on the course. In the set-up, "Course map" takes your own marking away again, "All holes" every marking of the course.',
            'Auf dem Platz oder in „Schläge prüfen“: „Loch falsch eingezeichnet? Abschlag und Grün neu markieren“ – Abschlag neu antippen und mit einem Finger einmal um das Grün fahren: Die App nimmt genau diesen Umriss als Grün; es geht an alle auf dem Platz. Beim Einrichten nimmt „Platzkarte“ deine eigene Markierung wieder weg, „Alle Löcher“ jede Markierung des Platzes.',
          ),
        video: 'map',
      },
      {
        // Sascha 29.10.2026: a scramble team on two phones, a tournament over several flights
        q: () => tr('Can my flight play on their phones too?', 'Kann mein Flight auf seinen Handys mitspielen?'),
        a: () =>
          tr(
            'Yes, signed in: when you set up the round, under "Invite players", "Create a code" makes a code and a QR code – also later in the round: pull up the bar → "Invite players". Every round can – social as well; tournaments over several flights are planned in the module Tournaments. The others tap "Join a friend\'s round": nearby (about 300 m, for two hours) the round shows at the top, a tap is enough – else the code. No account needed – the name is enough; you let each one in (several: "Let all in"), a push tells you. Your flight picks who it is. Under "Score entry" you choose who enters the scores: everyone his own (the default; strokes, putts, penalties); "With a marker" – everyone also marks a partner, a difference shows (in a tournament always); or "One for all" – one player enters every card, the others see it live, and at the end he signs once – his own card and the count of the others – then everyone gets a push and signs his own card on his own phone (no marker per player); whoever also wants his putts, tee shot and sand for his own analysis gets "Own details" (per player in the setup, switched on his own phone). In scramble and foursomes one keeps the team\'s card, another can take it over. The leaderboard shows the flight live.',
            'Ja, angemeldet: Beim Einrichten der Runde unter „Mitspieler einladen“ erzeugt „Code erzeugen“ einen Code und einen QR-Code – auch später in der Runde: Leiste hochziehen → „Mitspieler einladen“. Das geht bei jeder Runde, auch Social; Turniere über mehrere Flights planst du im Modul Tournaments. Die anderen tippen „Runde beitreten“: In der Nähe (etwa 300 m, zwei Stunden lang) steht die Runde ganz oben, ein Tipp genügt – sonst der Code. Ein Konto brauchen sie nicht – der Name genügt; du bestätigst jeden Beitritt (bei mehreren: „Alle zulassen“), eine Mitteilung sagt es dir. Dein Flight wählt, wer er ist. Unter „Score-Erfassung“ wählst du, wer die Scores erfasst: „Jeder seinen eigenen“ (Standard) (Schläge, Putts, Strafschläge); „Mit Zähler“ – jeder zählt dazu einen Mitspieler, eine Abweichung wird angezeigt (im Turnier immer); oder „Einer für alle“ – ein Spieler trägt alle Scorecards ein, die anderen sehen alles live, und am Ende unterschreibt er einmal – seine Karte und die Zählung der anderen –, danach bekommt jeder eine Mitteilung und unterschreibt seine eigene Karte auf seinem Handy; erst dann ist die Runde abgegeben (keine Zähler je Spieler); für die anderen erfasst er Schläge und Putts – Sand, Strafschläge und Abschlag dazu, wenn eine Wette die Runde zählt; wer zusätzlich Putts, Sand, Strafschläge und Abschlag für die eigene Auswertung erfassen will (seine eigenen Putts zählen dann vor denen des Schreibers), bekommt „Eigene Detailerfassung“ (je Spieler im Setup, auf dem eigenen Handy umschaltbar). Bei Scramble und Vierer führt einer die Scorecard des Teams, ein anderer kann sie übernehmen. Das Leaderboard zeigt den Flight live.',
          ),
        video: 'map',
      },
      {
        // Sascha 17.11.2026, Legends: Thomas's phone showed par on 1–7 for both – a round of its own beside the flight
        q: () => tr("My flight partner's phone shows par instead of the scores I enter – why?", 'Beim Mitspieler steht Par statt der Scores, die ich eintrage – warum?'),
        a: () =>
          tr(
            "Then that phone plays a round of its own beside your flight – its leaderboard says \"Live · the phones of the flight\" and carries the course and the day as its name, not the tournament. Only a phone that joined your flight gets its scores: the tournament's or the series' code, QR code or link (\"Take part today\"), or \"Tournament today › Take part\" on the start page. On that phone: \"Join a round\", the code – the name finds its place in the flight, the card shows your scores, and in a tournament the card is signed there. The round of its own stays until its owner deletes it. A new round on the course of a tournament you play today: the app warns before the start and offers \"Join the tournament\". In a flight joined, a score kept on another phone never shows par: \"–\" until it arrives.",
            "Dann spielt dieses Handy neben deinem Flight eine eigene Runde – ihr Leaderboard heißt „Live · alle Handys des Flights“ und trägt Platz und Tag als Namen, nicht das Turnier. Die Scores bekommt nur ein Handy, das deinem Flight beigetreten ist: Code, QR-Code oder Link des Turniers oder der Serie („Heute teilnehmen“) oder „Turnier heute › Teilnehmen“ auf der Startseite. Auf diesem Handy: „Runde beitreten“, den Code – der Name findet seinen Platz im Flight, die Karte zeigt deine Scores, im Turnier wird dort auch unterschrieben. Die eigene Runde bleibt, bis ihr Besitzer sie löscht. Eine neue Runde auf dem Platz eines Turniers, das du heute spielst: Die App warnt vor dem Start und bietet „Turnier beitreten“ an. In einem beigetretenen Flight steht bei einem Score, den ein anderes Handy erfasst, nie Par: „–“, bis er ankommt.",
          ),
        video: 'map',
      },
      {
        q: () => tr('Why do I see a drawn hole instead of the aerial image?', 'Warum sehe ich eine gezeichnete Bahn statt des Luftbilds?'),
        a: () => tr('When the aerial image service does not answer, the app draws the hole. "2D" switches by hand.', 'Wenn der Luftbild-Dienst gerade nicht antwortet, zeichnet die App die Bahn. Mit „2D“ wechselst du von Hand.'),
        video: 'map',
      },
    ],
  },
  {
    id: 'caddie',
    title: () => tr('The caddie', 'Der Caddie'),
    items: [
      {
        q: () => tr('What does the caddie tell me?', 'Was sagt mir der Caddie?'),
        a: () => tr('The club, the distance, how long it plays, his plan and the one danger that matters.', 'Den Schläger, die Entfernung, wie lang es spielt, seinen Plan und die eine Gefahr, auf die es ankommt.'),
        video: 'caddie',
      },
      {
        q: () => tr('Can I ask him something?', 'Kann ich ihn etwas fragen?'),
        a: () => tr('"Ask": tap a question or "Ask with your voice" – a short pause ends your question.', '„Fragen“: eine Frage antippen oder „Per Sprache fragen“ – eine kurze Pause beendet deine Frage.'),
        video: 'caddie',
      },
      {
        q: () => tr('What are hole notes?', 'Was sind Lochnotizen?'),
        a: () =>
          tr(
            'What you know about a hole that no map shows – out of bounds, a blind tee shot. They count for the course in every round; a green dot shows there is one. A new one is saved with the green tick, a change to one saves by itself.',
            'Was du über ein Loch weißt, das keine Karte zeigt – Aus, ein blinder Abschlag. Sie gelten für den Platz in jeder Runde; ein grüner Punkt zeigt, dass es eine gibt. Eine neue speichert der grüne Haken, Änderungen an einer speichern sich von selbst.',
          ),
        video: 'caddie',
      },
      {
        q: () => tr('Why does the caddie not read aloud?', 'Warum liest der Caddie nicht vor?'),
        a: () => tr('On the iPhone the browser follows the silent switch: switch the sound on.', 'Auf dem iPhone folgt der Browser dem Lautlos-Schalter: Ton einschalten.'),
        video: 'caddie',
      },
      {
        q: () => tr('And in a tournament?', 'Und im Turnier?'),
        a: () => tr('Round type "Tournament": no advice (Rule 4.3) – only your notes and the distances. An internal tournament: Format → Kind of round → "Tournament", below it switch on "All functions" (in the round setup or when planning the tournament) – wind, caddie and green slopes as in any round, for everyone in it.', 'Rundenart „Turnier“: keine Ratschläge (Regel 4.3) – nur deine Notizen und die Entfernungen. Internes Turnier: Format → Rundenart → „Turnier“, darunter „Alle Funktionen“ einschalten (beim Einrichten der Runde oder beim Planen des Turniers) – Wind, Caddie und Grün-Slopes wie in jeder Runde, für alle im Turnier.'),
        video: 'start',
      },
    ],
  },
  {
    id: 'after',
    title: () => tr('After the round', 'Nach der Runde'),
    items: [
      {
        q: () => tr('Which strike and flight should I choose?', 'Welchen Treffer und welche Flugbahn wähle ich?'),
        a: () =>
          tr(
            'Strike is the contact: good, fat, thin, topped, toe, heel or shank – only good strikes teach the app your distances. Flight is where the ball went: the nine of the ball flight laws plus draw and fade. Both are optional.',
            'Treffer ist der Kontakt: gut, fett, dünn, getoppt, Spitze, Hacke oder Shank – nur gute Treffer lehren die App deine Weiten. Flugbahn ist, wohin der Ball flog: die neun der Ballflug-Gesetze plus Draw und Fade. Beides ist freiwillig.',
          ),
        video: 'review',
      },
      {
        q: () => tr('What does the putter show in the statistics?', 'Was zeigt der Putter in der Statistik?'),
        a: () =>
          tr(
            'How often your putts go in from each distance, how many putts a hole took by the length of the first one, up to where every second putt drops and from where 3-putts come. It learns from the putts you place on the green when checking.',
            'Wie oft deine Putts aus welcher Entfernung fallen, wie viele Putts ein Loch nach der Länge des ersten brauchte, bis wohin jeder zweite fällt und ab wo 3-Putts kommen. Er lernt aus den Putts, die du beim Prüfen auf dem Grün setzt.',
          ),
        video: 'stats',
      },
      {
        q: () => tr('Why does a shot say "played like 152 m"?', 'Warum steht bei einem Schlag „spielte sich wie 152 m“?'),
        a: () =>
          tr(
            'Wind and temperature made the shot play longer or shorter. Into a strong wind 130 m can play like 150 m – then a 6-iron was right. The club suggested and your measured distances count with the wind taken out.',
            'Wind und Temperatur haben den Schlag länger oder kürzer gemacht. In starken Gegenwind spielen 130 m wie 150 m – dann war das Eisen 6 richtig. Der vorgeschlagene Schläger und deine gemessenen Weiten rechnen den Wind heraus.',
          ),
        video: 'review',
      },
      {
        // Sascha 13.11.2026 (click paths): the tee changed in the middle of a round
        q: () => tr('I chose the wrong tee – can I change it during the round?', 'Ich habe den falschen Abschlag gewählt – kann ich ihn in der Runde ändern?'),
        a: () =>
          tr(
            'Yes: open the hole overview (the bar at the bottom) → "Tee". The lengths, the caddie, course rating and slope and your playing handicap follow the new tee; the holes already played keep theirs. Your partners keep theirs. After the round: scorecard → tap the tee beside the date. In a tournament only its host can change the tee afterwards – in their scorecard, for a player of their flight on that player’s tab.',
            'Ja: Lochübersicht öffnen (die Leiste unten) → „Tee“. Längen, Caddie, Course Rating und Slope und deine Spielvorgabe folgen dem neuen Abschlag; die schon gespielten Löcher behalten ihren. Deine Mitspieler behalten ihren. Nach der Runde: Scorekarte → den Abschlag neben dem Datum antippen. Im Turnier kann nur der Veranstalter den Abschlag nachträglich ändern – in seiner Scorekarte, für einen Spieler seines Flights auf dessen Reiter.',
          ),
        video: 'map',
      },
      {
        // Sascha 14.11.2026: a chip-in – 0 putts is holed, no button of its own
        q: () => tr('How do I enter a chip-in?', 'Wie trage ich ein Chip-in ein?'),
        a: () =>
          tr(
            'Enter 0 putts – that is holed out from off the green. In "Check shots" the putt row then says "Holed – chip-in" and the last shot stands green as "holed". On the course: tap the shot → "Holed it! (chip-in)".',
            'Trag 0 Putts ein – das heißt: von außerhalb des Grüns eingelocht. In „Schläge prüfen“ steht dann „Eingelocht – Chip-in“, der letzte Schlag steht grün als „eingelocht“. Auf dem Platz: den Schlag antippen → „Eingelocht! (Chip-in)“.',
          ),
        video: 'review',
      },
      {
        // Sascha 16.11.2026: "GIR sollten wir auch immer in allen Scorekarten und je Spieler darstellen"
        q: () => tr('What does the row GIR in the scorecard mean?', 'Was bedeutet die Zeile GIR in der Scorekarte?'),
        a: () =>
          tr(
            'Green in regulation: the green reached with par minus 2 strokes (a par 3 with the first shot, a par 4 with the second, a par 5 with the third) – strokes minus putts. A green tick: hit; "–": missed or picked up; empty where the putts were not entered. On the right the greens hit of the nine.',
            'Green in Regulation: das Grün mit Par minus 2 Schlägen erreicht (Par 3 mit dem ersten, Par 4 mit dem zweiten, Par 5 mit dem dritten Schlag) – Schläge minus Putts. Grüner Haken: getroffen; „–“: verfehlt oder aufgehoben; leer, wo keine Putts eingetragen sind. Rechts die getroffenen Grüns der Neun.',
          ),
        video: 'score',
      },
      {
        // Sascha 14.11.2026 (design E + A): handing in the card per player, a tab per player
        q: () => tr('How do we hand in the scorecards in a tournament?', 'Wie geben wir die Scorekarten im Turnier ab?'),
        a: () =>
          tr(
            'After the last hole open the scorecard. "Overview" shows who has signed – one row per player with a tick or "signs on his phone". Everyone signs his own card on his own phone, the marker or scorer confirms it; when all have signed the cards are handed in and locked. A tab per player shows only his card. A mistake: "Correct a card ›", pick the card – the host confirms.',
            'Nach dem letzten Loch die Scorekarte öffnen. „Übersicht“ zeigt, wer schon unterschrieben hat – je Spieler eine Zeile mit Haken oder „unterschreibt auf seinem Handy“. Jeder unterschreibt seine Karte auf seinem Handy, Zähler oder Schreiber bestätigen; haben alle unterschrieben, sind die Karten abgegeben und gesperrt. Ein Reiter je Spieler zeigt nur seine Karte. Ein Fehler: „Karte korrigieren ›“, die Karte wählen – der Host bestätigt.',
          ),
        video: 'tours',
      },
      {
        // Sascha 13.11.2026: a shot or the putts edited and closed – kept
        q: () => tr('Do I have to tap the tick after changing a shot?', 'Muss ich nach dem Ändern eines Schlags auf den Haken tippen?'),
        a: () =>
          tr(
            'No. A shot or the putts you change in "Check shots" are kept when you close the sheet – with ✕ or a tap beside it. The tick only closes it faster.',
            'Nein. Was du in „Schläge prüfen“ an einem Schlag oder an den Putts änderst, bleibt beim Schließen erhalten – mit ✕ oder einem Tipp daneben. Der Haken schließt nur schneller.',
          ),
        video: 'review',
      },
      {
        // Sascha 13.11.2026: "Bei der Schlagnachbereitung werden oft falsche Positionen und Schläger vorgeschlagen"
        q: () => tr('Where do the suggested shot type and club come from?', 'Woher kommen die vorgeschlagenen Schlagarten und Schläger?'),
        a: () =>
          tr(
            'From your own checked shots: from how far and which lie you pitched, chipped or swung full, and which wedge you took for it. Until there are enough of them: up to 30 m a chip, up to 80 m a pitch. Around the green (the fringe, up to 10 m off it) a chip is chosen first, the putter off the green is always a chip, shot 1 is always from the tee.',
            'Aus deinen eigenen geprüften Schlägen: von wie weit und aus welcher Lage du gepitcht, gechippt oder voll geschlagen hast und welches Wedge du dafür genommen hast. Solange es dafür zu wenige gibt: bis 30 m Chip, bis 80 m Pitch. Ums Grün (Vorgrün, bis 10 m daneben) ist Chip vorgewählt, der Putter von außerhalb des Grüns ist immer ein Chip, Schlag 1 ist immer vom Tee.',
          ),
        video: 'review',
      },
      {
        q: () => tr('Why check and sign a round?', 'Warum prüfen und signieren?'),
        a: () => tr('Only signed rounds count in the statistics. Checking puts the shots right – club, lie and how you hit them.', 'Nur signierte Runden zählen in der Statistik. Beim Prüfen stimmen danach Schläge, Schläger, Lage und Treffer.'),
        video: 'review',
      },
      {
        q: () => tr('How do I check the shots?', 'Wie prüfe ich die Schläge?'),
        a: () =>
          tr(
            'Per hole: drag a shot on the map to its place, tap it for club and lie, then "Hole fits ✓". Its sheet says how far it still was to the flag and how long the shot was; a shot without its place: "Set on the map", then tap where it was played from. After the last hole the app shows only the holes still open.',
            'Je Loch: einen Schlag auf der Karte an seine Stelle ziehen, antippen für Schläger und Lage, dann „Loch passt ✓“. Oben in seiner Maske steht, wie weit es noch zur Fahne war und wie lang der Schlag war; fehlt der Ort: „Auf der Karte setzen“, dann auf die Stelle tippen, von wo gespielt wurde. Nach dem letzten Loch zeigt die App nur noch die offenen.',
          ),
        video: 'review',
      },
      {
        q: () => tr('What is strokes gained?', 'Was ist Strokes Gained?'),
        a: () => tr('How many strokes you gain or lose per part of the game against your comparison group.', 'Wie viele Schläge du je Spielbereich gegen deine Vergleichsgruppe gewinnst oder verlierst.'),
        video: 'stats',
      },
      {
        q: () => tr('Where are my distances per club?', 'Wo finde ich meine Weiten je Schläger?'),
        a: () => tr('Profile → My bag. The app learns them from your good strikes in calm weather and suggests them.', 'Profil → Mein Bag. Die App lernt sie aus deinen guten Treffern bei Windstille und schlägt sie vor.'),
        video: 'profile',
      },
    ],
  },
  {
    id: 'games',
    title: () => tr('Games', 'Games'),
    items: [
      {
        q: () => tr('Which games are there?', 'Welche Spiele gibt es?'),
        a: () =>
          tr(
            'Skins, Wolf, Nassau, 5+5+10, Las Vegas, Chicago, match play and more – each explains its rules, to read or to listen to. A star keeps your favourites on top.',
            'Skins, Wolf, Nassau, 5+5+10, Las Vegas, Chicago, Lochspiel und mehr – jedes erklärt seine Regeln, zum Lesen oder Vorlesen. Mit dem Stern stehen deine Lieblingsspiele oben.',
          ),
        video: 'games',
      },
      {
        // Sascha 08.11.2026: "the game's details belong into the score entry"
        q: () => tr('Where do I enter the wolf’s partner, Bingo Bango Bongo or a press?', 'Wo trage ich Wolf-Partner, Bingo Bango Bongo oder Press ein?'),
        a: () =>
          tr(
            'Right with the score: playing on the map, tap the hole’s score – below the players’ strokes "The game on this hole" asks what the game needs (the wolf’s partner, Bingo, Bango, Bongo, hammer, press …). The bar above the hole bar shows the same with the standing and the rules – for what is decided before the hole.',
            'Direkt beim Score: Auf der Karte den Score des Lochs antippen – unter den Schlägen der Spieler fragt „Das Spiel an diesem Loch“, was das Spiel braucht (Wolf-Partner, Bingo, Bango, Bongo, Hammer, Press …). Die Leiste über der Lochleiste zeigt dasselbe mit Stand und Regeln – für das, was vor dem Loch entschieden wird.',
          ),
        video: 'games',
      },
      {
        q: () => tr('How do I see what I owe – and mark it paid?', 'Wie sehe ich, was ich schulde – und markiere es als bezahlt?'),
        a: () =>
          tr(
            'Games & Bets → "Balance": "Open amounts" shows what you owe and what you are owed. Tap a player: each game and pool between you, how it stood, together. "Paid" when you paid him – he sees it and confirms with "Received"; "Received" books out what someone gave you. A payment swiped left – "Take back" – is open again. The tiles on top filter: "wins", "lost" or "bets" tapped shows just those games and bets – tap one to open it, tap the tile again for everything. A pool, game or series paid and confirmed in full leaves "Open amounts" and "Against your friends"; in the pool, "Against your friends" always stands under "Settlement".',
            'Games & Bets → „Bilanz“: Unter „Offene Beträge“ steht, was du schuldest und was dir geschuldet wird. Tippe auf einen Mitspieler: jedes Spiel und jede Wette zwischen euch, wie es stand, zusammen. „Bezahlt“, wenn du ihm gezahlt hast – er sieht es und bestätigt mit „Erhalten“; mit „Erhalten“ buchst du aus, was dir jemand gegeben hat. Eine Zahlung nach links wischen – „Zurücknehmen“ – macht sie wieder offen. Die Kacheln oben filtern: Tippe auf „Siege“, „Verlust“ oder „Wetten“ – dann stehen nur diese Spiele und Wetten da; ein Tipp öffnet sie, die Kachel noch einmal zeigt wieder alles. Ist ein Wettpool, ein Spiel oder eine Serie ganz bezahlt und bestätigt, verschwindet es aus „Offene Beträge“ und „Gegen deine Mitspieler“; im Wettpool steht „Gegen deine Mitspieler“ immer unter „Abrechnung“.',
          ),
        video: 'balance',
      },
      // Sascha 16.11.2026: "nicht erkennbar, wofür Cedric mir die 40 $ schuldet" → Mockup B (by round, paid or open);
      // "erst dann darf in der Bilanz abgebucht werden"
      {
        q: () => tr('What does someone owe me for – and when is it paid?', 'Wofür schuldet mir jemand etwas – und wann ist es bezahlt?'),
        a: () =>
          tr(
            'Balance → tap the player. On top "On the whole": what he still pays you, or you him. Below "What for": each round with its day and course – your bets made, his, a 5+5+10 with front, back and 18, a game –, and whether the round is paid, partly paid or open; bets of the whole trip at the end. A payment counts only once the receiver confirmed it: "Paid" sends him a message in the inbox ("… paid you 20 $ – confirm the receipt"); until he taps "Received" it stays open, marked "has not confirmed yet".',
            'Bilanz → den Mitspieler antippen. Oben „Unterm Strich“: was er dir noch zahlt oder du ihm. Darunter „Wofür“: jede Runde mit Tag und Platz – deine geschafften Wetten, seine, eine 5+5+10 mit vorne, hinten und gesamt, ein Spiel –, und ob die Runde bezahlt, teilweise bezahlt oder offen ist; Wetten über die ganze Reise am Ende. Eine Zahlung zählt erst, wenn der Empfänger sie bestätigt hat: „Bezahlt“ schickt ihm eine Nachricht in die Inbox („… hat dir 20 $ bezahlt – Erhalt bestätigen“); bis er „Erhalten“ tippt, bleibt sie offen und steht als „bestätigt noch“ da.',
          ),
        video: 'balance',
      },
      {
        q: () => tr('Can we play for drinks instead of money?', 'Können wir auch um Getränke statt um Geld spielen?'),
        a: () =>
          tr(
            'Yes, in the bets: "Played for" – money (then euro or dollar), drinks, a meal, cleaning the clubs, your own stake typed – or no stake, for the honour. For a thing you choose who buys for whom: counted per bet lost ("2 × drink"), the loser for all, or the loser for the winner.',
            'Ja, bei den Wetten: „Worum wird gespielt“ – Geld (dann Euro oder Dollar), Getränke, Essen, Schläger putzen, ein eigener Einsatz oder ohne Einsatz, um die Ehre. Bei einem Ding wählst du, wer wem ausgibt: je verlorene Wette gezählt („2 × Getränk“), der Verlierer für alle oder der Verlierer für den Sieger.',
          ),
        video: 'wagers',
      },
      {
        q: () => tr('How is it settled?', 'Wie wird abgerechnet?'),
        a: () =>
          tr(
            'At the end the app works out who pays whom – with as few payments as possible. Confirmed games count in your balance, against each friend.',
            'Am Ende rechnet die App aus, wer wem wie viel zahlt – mit möglichst wenigen Zahlungen. Bestätigte Spiele zählen in deiner Bilanz, gegen jeden Mitspieler.',
          ),
        video: 'games',
      },
      {
        q: () => tr('What is "Press"?', 'Was ist „Press“?'),
        a: () =>
          tr(
            '"Press" is a row in the settings (like the house rules): tapped, switch on "Press (double the stake)" – whoever is last may double the stake during the game, 0,10 € becomes 0,20 €, then 0,40 € … up to the "Highest stake", as often as "Presses allowed" says; the row then reads "On · up to 1,60 €". In Nassau, "Auto press at 2 down" starts a new bet on its own once a side is two holes down.',
            '„Press“ ist eine Zeile in den Einstellungen (wie die Hausregeln): angetippt „Press (Einsatz verdoppeln)“ einschalten – dann darf der Letzte im Spiel den Einsatz verdoppeln, aus 0,10 € werden 0,20 €, dann 0,40 € … bis zum „Höchsteinsatz“, so oft wie bei „Erlaubte Pressen“ eingestellt; die Zeile zeigt dann „An · bis 1,60 €“. Bei Nassau startet „Auto-Press bei 2 hinten“ von selbst eine neue Wette, sobald eine Seite zwei Löcher hinten liegt.',
          ),
        video: 'games',
      },
      {
        q: () => tr('Can my friends keep score on their own phones?', 'Können Mitspieler auf ihrem Handy mitzählen?'),
        a: () =>
          tr(
            'Yes, signed in: pull up the bar → "Invite players" makes a code and a QR code. Your friends scan it or tap "Join a friend\'s game" and pick who they are. The scores and the standing reach every phone within seconds – as a round in Rounds.',
            'Ja, angemeldet: Leiste hochziehen → „Mitspieler einladen“ erzeugt einen Code und einen QR-Code. Deine Mitspieler scannen ihn oder tippen „Spiel beitreten“ und wählen, wer sie sind. Scores und Stand sind in Sekunden auf allen Handys – wie bei einer Runde in Rounds.',
          ),
        video: 'games',
      },
      {
        // Sascha 01.11.2026: the bets of the US trip – everyone his own targets
        q: () => tr('Can we set up bets over a trip – everyone his own targets?', 'Können wir Wetten über eine Reise anlegen – jeder seine eigenen Ziele?'),
        a: () =>
          tr(
            'Yes: Games & Bets → menu "Bets" (or "New bet" under "Play") – a name, the days, the players (with their HCP, as in "Start the round"); the pencil bottom right changes or deletes the pool – only for whoever set it up: the invited see the bets, their phones report theirs. Then "+ Bets" at a player opens his library: tick the bets (in a row, in one round at least or at most, the score, on the whole trip, or a free bet in words) and set the numbers – under "Own bets" you build your own (what counts, at least or at most, on which holes), the app judges them, an own bet swiped left is gone; once there are bets, "Set up before" offers them as templates. Stake, payout and attempts per bet – tap it; "Who enters" (with marker) holds for the whole pool – right under the players. Every change is saved at once – there is no save button; carry on any time later. Something new (the pool, a bet) is created with the round green tick bottom right. "Start the round" in the pool starts it right there – course and players taken over, the bets judged live; the score entry asks for the details only where a bet needs them. Invite with the code; whoever plays on his own phone, his phone reports his bets. "With marker": a flight partner marks him (or one keeps the score of all) – until both have signed, a result is provisional. The settlement says who pays whom – whoever paid taps "Paid", whoever got it "Received"; below it says what is paid already – swiped left, a payment is taken back.',
            'Ja: Games & Bets → Menü „Wetten“ (oder unter „Spielen“ „Neue Wette“) – Name, Tage, Spieler (mit HCP, wie bei „Runde starten“); der Stift unten rechts ändert oder löscht den Pool – nur für den, der ihn angelegt hat: die Eingeladenen sehen die Wetten, ihr Handy meldet ihre. Dann „+ Wetten“ beim Spieler öffnet seine Bibliothek: Wetten ankreuzen (in Folge, in einer Runde mindestens oder höchstens, Ergebnis, auf der ganzen Reise oder eine freie Wette in Worten) und die Zahlen einstellen – unter „Eigene Wetten“ baust du eigene (was zählt, mindestens oder höchstens, auf welchen Löchern), die App wertet sie aus, eine eigene Wette nach links wischen entfernt sie; gibt es schon Wetten, bietet „Schon angelegt“ sie als Vorlage an. Einsatz, Auszahlung und Versuche sind je Wette einstellbar – Wette antippen; „Wer erfasst“ (Mit Zähler) gilt für den ganzen Pool – gleich unter den Spielern. Jede Änderung ist sofort gespeichert – einen „Speichern“-Knopf gibt es nicht, weiter bearbeiten geht jederzeit. Neues (der Pool, eine Wette) wird mit dem runden grünen Haken unten rechts angelegt. „Runde starten“ im Pool startet die Runde direkt – Platz und Mitspieler übernommen, die Wetten live ausgewertet; die Erfassung fragt Details nur ab, wo eine Wette sie braucht. Mit dem Code einladen; wer auf seinem Handy spielt, dessen Handy meldet seine Wetten. „Mit Zähler“: Ein Flightpartner zählt ihn (oder einer erfasst für alle) – bis beide unterschrieben haben, gilt ein Ergebnis als vorläufig. Die Abrechnung sagt, wer wem zahlt – wer bezahlt hat, tippt „Bezahlt“, wer es bekommen hat, „Erhalten“; darunter steht, was schon bezahlt ist – nach links gewischt, wird eine Zahlung zurückgenommen.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 14.11.2026: Cedric paid "brutto in 6 Runden" early – giving a bet up; the sum under the standing
        q: () => tr('Can I give up a bet before its rounds are played?', 'Kann ich eine Wette vorzeitig aufgeben?'),
        a: () =>
          tr(
            'Yes: tap your own open bet in the pool (the host: any bet) → "Give up" (the flag). The sheet says what it costs – a bet against someone: you pay him the stake now; a bet "only when made" costs nothing. Paid already in cash or by PayPal? Turn "Paid already" on – the settlement shows it as paid and the other gets "… paid you" in his inbox to confirm. From then on the bet counts as missed; the standing shows it with the flag, "given up". The host takes it back with "Decided by hand" → "The app judges". Under the bets, "Sum" shows what each one gets from the bets he made and, below it, net – after what he pays the others; in "Total" and in each round.',
            'Ja: im Pool die eigene offene Wette antippen (der Host: jede Wette) → „Aufgeben“ (die Fahne). Das Blatt sagt, was es kostet – eine Wette gegen jemanden: du zahlst ihm jetzt den Einsatz; eine Wette „nur bei Erfolg“ kostet nichts. Schon bar oder per PayPal bezahlt? „Schon bezahlt“ an – die Abrechnung zeigt es als bezahlt, und der andere bekommt „… hat dir … bezahlt“ zum Bestätigen in die Inbox. Ab dann zählt die Wette als verloren; im Stand steht sie mit Fahne, „aufgegeben“. Der Host nimmt es mit „Von Hand entscheiden“ → „App wertet aus“ zurück. Unter den Wetten zeigt „Summe“, was jedem die geschafften Wetten bringen, und darunter netto – nach dem, was er den anderen zahlt; in „Gesamt“ und je Runde.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 16.11.2026 after Hawks Landing: "Heute haben nur Cedric, Erik und Sascha gespielt … bei der einzelnen Runde
        // Chris und Moritz gar nicht anzeigen" – and Moritz's empty Oaks card
        q: () => tr('Someone did not play a round – does it count for them?', 'Jemand hat eine Runde nicht gespielt – zählt sie für ihn?'),
        a: () =>
          tr(
            'No. In one round of the standing only those who played it are shown, and a bet made in it is paid only by them; "Total" shows everyone. A player whose card stayed empty played all the same – the host gets "Card of … is empty" in the inbox and enters the scores in the tournament ("Enter scores").',
            'Nein. In einer einzelnen Runde des Stands stehen nur die, die sie gespielt haben, und eine darin geschaffte Wette zahlen nur sie; „Gesamt“ zeigt alle. Wer gespielt hat, dessen Karte aber leer blieb: Der Veranstalter bekommt „Karte von … ist leer“ in die Inbox und trägt die Scores im Turnier nach („Scores eintragen“).',
          ),
        video: 'wagers',
      },
      {
        // Sascha 08.11.2026, USA: a bet holds for one round – the standing in total and per round; the tournaments count
        q: () => tr('Where do I see what each of us did in one round – and do the tournaments count?', 'Wo sehe ich, was jeder in einer Runde geschafft hat – und zählen die Turniere?'),
        a: () =>
          tr(
            'Every bet holds for each round on its own and is settled after every round: made, the stake from each of the others – missed, nothing (or the stake to each, when the bet is "both ways"). In the pool, "Standing" shows "Total" – each cell the target in bold on top, below in how many rounds it was made, "2/5", green once made – and a chip per round (day and course): tapped, the target on top and below what each one did in that round (0 when nothing). On the round itself: menu → Leaderboard → tab "Bets" – the same standing, live. A tournament on the pool’s days counts for everyone who played in it – also the scores the host entered afterwards ("Enter scores" in the tournament), they count like a signed card. Where a phone has the round itself, its card counts with putts and greens; scores entered afterwards have strokes only. A tournament or a round of a series on a day of the pool: no own round from the pool – "To the tournament" at the bottom of the pool opens it in Rounds, "Take part"; it counts for the bets.',
            'Jede Wette gilt für jede Runde einzeln und wird nach jeder Runde abgerechnet: geschafft – der Einsatz von jedem anderen; nicht geschafft – nichts (bei „beidseitig“ der Einsatz an jeden). Im Pool zeigt „Stand“ „Gesamt“ – in jeder Zelle oben fett das Ziel, darunter, in wie vielen Runden es geschafft ist, „2/5“, grün sobald geschafft – und mit den Pfeilen daneben jede Runde (Tag und Platz; ein Tipp in die Mitte listet alle): oben das Ziel und darunter, was jeder in dieser Runde erreicht hat (0, wenn nichts). Auf der Runde selbst: Menü → Leaderboard → Reiter „Wetten“ – derselbe Stand, live. Ein Turnier in den Tagen des Pools zählt für jeden, der darin gespielt hat – auch die Scores, die der Host nachträglich eingetragen hat („Scores eintragen“ im Turnier), sie zählen wie eine unterschriebene Karte. Hat ein Handy die Runde selbst, zählt seine Karte mit Putts und Grüns; nachgetragene Scores haben nur Schläge. Ein Turnier oder eine Runde der Serie an einem Tag des Pools: keine eigene Runde aus dem Pool – „Zum Turnier“ unten im Pool öffnet es in Rounds, „Teilnehmen“; es zählt für die Wetten.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 17.11.2026: "Daniel und Thomas haben nur die letzten beiden Tage als Gast mitgespielt – müssen bei
        // erfüllten Wetten nicht bezahlen" (wagers.ts isGuest)
        q: () => tr('Does a guest who only plays a 5+5+10 pay for the bets of the pool?', 'Zahlt ein Gast, der nur eine 5+5+10 spielt, für die Wetten des Pools?'),
        a: () =>
          tr(
            'No. Whoever is in the pool only for a 5+5+10 – no bet of his own – is a guest: he pays and gets his 5+5+10 and a bet made right against him, never the bets of the pool. A bet made in a round with him is paid by the others of the pool who played that round. Once he sets a bet of his own, he is in the pool like everyone.',
            'Nein. Wer nur für eine 5+5+10 im Pool steht – ohne eigene Wette –, ist Gast: Er zahlt und bekommt seine 5+5+10 und eine Wette direkt gegen ihn, nie die Wetten des Pools. Eine Wette, die in einer Runde mit ihm geschafft wird, zahlen die anderen des Pools, die die Runde gespielt haben. Setzt er eine eigene Wette, ist er im Pool wie alle.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 10.11.2026: "the app may set off – the way it calculated must be shown; set off or one by one as a setting";
        // 11.11.2026: set off only between the same two
        q: () => tr('How is the settlement worked out – and can each debt be paid on its own?', 'Wie wird abgerechnet – und kann man jede Schuld einzeln zahlen?'),
        a: () =>
          tr(
            'In the pool’s settings (pencil top right) "Abrechnung": "Verrechnet" – what two owe each other is set off, one payment between them: you owe Chris 20 $ for the 5+5+10, Chris owes you 20 $ for your birdies – all in all ±0, nobody pays. Nothing is passed on past a third: what you owe Erik you pay Erik. "Einzeln" – nothing set off, each pays what he owes, also when the other owes him something. "Rechenweg" in the settlement shows it per player: whom he owes what for which bet, what he gets back from the same one, and what he pays. Under each player’s bet the settlement says from whom it brought the money ("von Chris, Cedric – je 20 $"). Who paid taps "Bezahlt", who got it "Erhalten". In Bilanz a pool or game tapped in a player’s sheet opens it. The message of the settlement (push and inbox) gives one sum per player, set off – also with "Einzeln".',
            'In den Einstellungen des Pools (Stift oben rechts) „Abrechnung“: „Verrechnet“ – was sich zwei gegenseitig schulden, wird gegeneinander verrechnet, eine Zahlung zwischen den beiden: Du schuldest Chris 20 $ für das 5+5+10, Chris dir 20 $ für deine Birdies – unterm Strich ±0, keiner zahlt. Über einen Dritten wird nichts weitergereicht: Was du Erik schuldest, zahlst du Erik. „Einzeln“ – nichts verrechnet, jeder zahlt, was er schuldet, auch wenn der andere ihm etwas schuldet. „Rechenweg“ in der Abrechnung zeigt es je Spieler: wem er was für welche Wette schuldet, was er vom selben zurückbekommt und was er zahlt. Unter der Wette eines Spielers steht in der Abrechnung, von wem das Geld kommt („von Chris, Cedric – je 20 $“). Wer bezahlt hat, tippt „Bezahlt“, wer es bekommen hat, „Erhalten“. In der Bilanz öffnet ein Tipp auf einen Pool oder ein Spiel im Blatt eines Spielers genau diesen. Die Meldung der Abrechnung (Push und Inbox) nennt je Mitspieler eine Summe, verrechnet – auch bei „Einzeln“.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 18.11.2026: the pool over with the series – "Erst alle Karten signiert", a message in the inbox
        q: () => tr('When does a pool end – and when does the final settlement come?', 'Wann endet ein Wett-Pool – und wann kommt die Endabrechnung?'),
        a: () =>
          tr(
            'Once its last day is gone – or earlier, when its last day is its last tournament\'s and every tournament in its days is played out – and every card of its players is signed, by player and marker, or entered by the host. A pool running on after a series stays open; only the series ends. Until then the pool says "wartet auf Unterschriften", its card lists whose cards are open, and everyone in it gets that in the inbox. Then the host\'s phone closes the pool by itself: the bets are final, everyone gets "… ist abgerechnet" with what he gets or pays in the inbox (and a push). The host can finish it by hand at any time ("Pool beenden"). A round that should not count: "Runde werten · Aus" – its cards are not needed then. On top the pool then says "Beendet – Zahlungen offen" with the pen while payments are open, and "Abgerechnet" in green with the seal once every payment is confirmed – as a signed round, with your result, your place and the bets decided; "Abrechnung ansehen" leads to the settlement.',
            'Sobald sein letzter Tag vorbei ist – oder früher, wenn sein letzter Tag der Tag seines letzten Turniers ist und jedes Turnier in seinen Tagen fertig gespielt ist – und jede Karte seiner Spieler unterschrieben ist, von Spieler und Zähler oder vom Host eingetragen. Ein Pool, der nach einer Serie weiterläuft, bleibt offen; nur die Serie endet. Bis dahin zeigt der Pool „wartet auf Unterschriften“, seine Karte sagt, wessen Karten offen sind, und jeder im Pool bekommt das in die Inbox. Dann schließt das Handy des Hosts den Pool von selbst: Die Wetten sind endgültig, jeder bekommt „… ist abgerechnet“ mit dem, was er bekommt oder zahlt, in die Inbox (und als Push). Der Host kann jederzeit von Hand beenden („Pool beenden“). Eine Runde, die nicht zählen soll: „Runde werten · Aus“ – ihre Karten braucht es dann nicht. Oben steht dann „Beendet – Zahlungen offen“ mit dem Stift, solange Zahlungen offen sind, und „Abgerechnet“ grün mit dem Siegel, sobald jede Zahlung bestätigt ist – wie bei einer signierten Runde, mit deinem Ergebnis, deinem Platz und den entschiedenen Wetten; „Abrechnung ansehen“ führt zur Abrechnung.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 09.11.2026, USA: an invitation taken back, a pool that does not load
        q: () => tr('I invited someone by mistake – or his phone does not get into the pool. What now?', 'Ich habe jemanden versehentlich eingeladen – oder sein Handy kommt nicht in den Pool. Was tun?'),
        a: () =>
          tr(
            'The figure at each card says where he stands: the plain figure the host, with a tick on his phone, grey with an arrow invited but not accepted yet, red not invited. As the host, tap the invitation at his card ("Invited: …" or "Accepted: …"): "Take the invitation back" – or, once accepted, "Unlink" – his bets stay; then invite him anew. If his phone says the pool could not be loaded: he signs in (Profile → Sign in with Google) and opens it again – the app joins by the code on its own.',
            'Das Männchen an jeder Karte zeigt, wo er steht: schlicht der Host, mit Haken auf seinem Handy, grau mit Pfeil eingeladen, aber noch nicht angenommen, rot noch nicht eingeladen. Als Host tippst du bei seiner Karte auf die Einladung („Eingeladen: …“ oder „Angenommen: …“): „Einladung zurücknehmen“ – oder, schon angenommen, „Verknüpfung lösen“ – seine Wetten bleiben; danach lädst du ihn neu ein. Sagt sein Handy, der Pool lasse sich nicht laden: anmelden (Profil → Mit Google anmelden) und ihn noch einmal öffnen – die App tritt mit dem Code selbst bei.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 12.11.2026, USA: two rounds of the 08.11. in the standing nobody knew – "remove them"
        q: () => tr('A round in the pool should not count – how do I take it out?', 'Eine Runde im Pool soll nicht zählen – wie nehme ich sie raus?'),
        a: () =>
          tr(
            'As the host: pool → "Standing" → tap the round switch → pick the round → switch off "Count" at the bottom of the sheet. It counts for no bet any more, for everyone – its bets show ⊘; the scores of the round stay where they are. Switched on again, it counts again. A round not counted can be deleted from the pool in the same sheet; under "Deleted · only you see them" the arrow brings it back.',
            'Als Host: Pool → „Stand“ → auf die Runden-Auswahl tippen → die Runde wählen → unten im Blatt „Runde werten“ ausschalten. Sie zählt bei allen für keine Wette mehr – ihre Wetten zeigen ⊘; die Scores der Runde bleiben, wo sie sind. Wieder eingeschaltet, zählt sie wieder. Eine nicht gewertete Runde lässt sich im selben Blatt aus dem Pool löschen; unter „Gelöscht · nur für dich“ holt der Pfeil sie zurück.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 12.11.2026: "Verlust 30 $, Gewinn 320 $ – Geld renamed Bilanz"
        q: () => tr('What do Won, Lost and Balance in "Bilanz" mean?', 'Was bedeuten Gewinn, Verlust und Bilanz in „Bilanz“?'),
        a: () =>
          tr(
            '"Won" adds up every bet and game you won, "Lost" every one you lost – each on its own, not set off against each other. "Balance" is the two together: what you are up or down. A tap on "Won" or "Lost" lists where it came from.',
            '„Gewinn“ zählt alle Wetten und Spiele zusammen, die du gewonnen hast, „Verlust“ alle, die du verloren hast – jede für sich, nicht miteinander verrechnet. „Bilanz“ ist beides zusammen: wie viel du im Plus oder Minus bist. Ein Tipp auf „Gewinn“ oder „Verlust“ zeigt, woher es kommt.',
          ),
        video: 'balance',
      },
      {
        // Sascha 12.11.2026: "what if we play for euros? A standard currency in the profile – converted at the cut-off day"
        q: () => tr('We play in dollars – can I see my balance in euros?', 'Wir spielen in Dollar – kann ich meine Bilanz in Euro sehen?'),
        a: () =>
          tr(
            'Profile → "Standard currency" → Euro. "Bilanz" then shows games and bets in dollars in euros: a pool that has ended at the rate of its last day (European Central Bank), one still running at today\'s rate – marked "≈", final on its last day. The pool itself and its payments stay in dollars. Without a standard currency nothing is converted.',
            'Profil → „Standardwährung“ → Euro. „Bilanz“ zeigt Spiele und Wetten in Dollar dann in Euro: einen beendeten Pool zum Kurs seines letzten Tages (Europäische Zentralbank), einen laufenden zum heutigen Kurs – mit „≈“, fest an seinem letzten Tag. Der Pool selbst und seine Zahlungen bleiben in Dollar. Ohne Standardwährung wird nichts umgerechnet.',
          ),
        video: 'balance',
      },
      {
        // Sascha 09.11.2026, USA: 5+5+10 one against one, also across flights
        // 10.11.2026: against anyone – friends, players made, who keeps the score, the round of the day, net with its share
        q: () => tr('How do I play 5+5+10 – also against someone in another flight?', 'Wie spiele ich 5+5+10 – auch gegen jemanden aus einem anderen Flight?'),
        a: () =>
          tr(
            'Games → "New game" → game form 5+5+10 – or in Rounds: "Side bet" in the round’s setup, in a round (a tournament too) in the menu by the bag and the caddie – first the game form: 5+5+10, or Skins, Nassau, match play, Stableford duel, judged from your round’s strokes, their standing in the round’s leaderboard, tab "Bets". The day and its round (all rounds of the day, or the day’s tournament), "Opponents" – the pool’s players whatever their flight, the round’s players, your friends, or one added by name; several at once, one duel each –, "Who keeps the score" (you for both – from your round; one not in your flight counts with his own – or each his own), the stakes for front, back and the 18, gross or net with its share of the handicap (100 %, 75 % …) – "Challenge". A friend with the app hears of it and accepts or declines; a player without a phone counts at once. It goes into the pool of bets of the day – or, under "Pool", "Without a pool of bets": a 5+5+10 of its own, only these duels, settled on their own ("5+5+10 · 10.11."); the standing on top of the pool, the challenges below it. While playing, on the hole: the front nine and the back nine each on its own and the 18 ("Front 9 lost · Back 9: 1 up after 15 · 18: 2 down"), a tie wins nothing; it goes into the pool’s settlement. Who challenged changes it afterwards too – gross or net, the handicap share, the stakes, the day (tap it in the pool); against whom stays. The host changes everything. Played without setting it up? Add it afterwards: the same way, "Round of" the day played (back to the pool’s first day) – once the other accepts, the result comes from both cards of that day, into the settlement.',
            'Games → „Neues Spiel“ → Spielform 5+5+10 – oder in Rounds: „Side-Bet“ in den Rundeneinstellungen, in der Runde (auch im Turnier) im Menü bei Bag und Caddie – zuerst die Spielform: 5+5+10, oder Skins, Nassau, Lochspiel, Stableford-Duell, gewertet aus den Schlägen deiner Runde, ihr Stand im Leaderboard der Runde, Reiter „Wetten“. Tag und Runde (alle Runden des Tages oder das Turnier des Tages), „Gegner“ – die Spieler des Pools, egal in welchem Flight, die Spieler deiner Runde, deine Freunde oder einer per Name angelegt; mehrere auf einmal, je ein Duell –, „Wer erfasst“ (ich für beide – aus deiner Runde; wer nicht in deinem Flight spielt, zählt mit seiner eigenen – oder jeder seinen), Einsätze für vorne, hinten und gesamt, brutto oder netto mit Anteil der Vorgabe (100 %, 75 % …) – „Herausfordern“. Ein Freund mit der App bekommt Bescheid und nimmt an oder lehnt ab; ein Spieler ohne Handy gilt sofort. Es landet im Wett-Pool des Tages – oder unter „Pool“ „Ohne Wett-Pool“: ein eigenes 5+5+10 nur für diese Duelle mit eigener Abrechnung („5+5+10 · 10.11.“); oben im Pool der Stand, darunter die Herausforderungen. Während der Runde auf dem Loch: Front 9 und Back 9 je für sich und die 18 („Front 9 verloren · Back 9: 1 vorn nach 15 · 18: 2 hinten“), Gleichstand gewinnt nichts; es fließt in die Abrechnung des Pools. Wer herausgefordert hat, ändert es auch nachträglich – brutto oder netto, die Vorgabe, die Einsätze, den Tag (im Pool antippen); der Gegner bleibt. Der Host ändert alles. Gespielt, aber nicht angelegt? Nachtragen: genauso, bei „Runde am“ den gespielten Tag wählen (bis zum ersten Tag des Pools zurück) – sobald der andere annimmt, kommt das Ergebnis aus euren Scorekarten des Tages und fließt in die Abrechnung.',
          ),
        video: 'wagers',
      },
      // Sascha 16.11.2026: "Diese Sidebet sollte auch unter Games sein" → "Alle in ‚Wetten‘"; "im Nachgang die Details je
      // Bet – wer Front, wer Back und wer total gemacht hat, auch mit Verrechnung"; Daniel not in the pool → "ohne Pool"
      {
        q: () => tr('Where do I find my side bets?', 'Wo finde ich meine Side-Bets?'),
        a: () =>
          tr(
            'Games & Bets → "Bets" → "Side bets": every 5+5+10 of yours and every side game of a round (Skins, Nassau, match play, Stableford), newest first, with what you won or lost. Tap one: front nine, back nine and the 18 with both scores, who won each and what it is worth, and who pays whom. A 5+5+10 is settled in its pool – "Open the settlement" shows it netted with every other bet there. Against someone who is not in the pool you chose (not on the trip), the duel goes into the day’s own settlement "5+5+10 · date" – the trip’s pool stays as it is; the setup says so before "Challenge".',
            'Games & Bets → „Wetten“ → „Side-Bets“: jede 5+5+10 von dir und jedes Side-Spiel einer Runde (Skins, Nassau, Lochspiel, Stableford), die neuesten zuerst, mit deinem Gewinn oder Verlust. Antippen: Vorne (9), Hinten (9) und Gesamt (18) mit beiden Ergebnissen, wer jeweils gewonnen hat und was es wert ist, und wer wem zahlt. Eine 5+5+10 wird in ihrem Pool abgerechnet – „Abrechnung öffnen“ zeigt sie dort mit allen anderen Wetten verrechnet. Gegen jemanden, der nicht im gewählten Pool ist (nicht auf der Reise), geht das Duell in die eigene Tagesabrechnung „5+5+10 · Datum“ – der Pool der Reise bleibt, wie er ist; das Setup sagt es vor „Herausfordern“.',
          ),
        video: 'wagers',
      },
      {
        // Sascha 01.11.2026: tournaments planned in Games, played in Rounds
        q: () => tr('Can I plan a tournament ahead – flights, markers, tee times?', 'Kann ich ein Turnier vorab planen – Flights, Zähler, Startzeiten?'),
        a: () =>
          tr(
            'Yes: Tournaments (on the start page) → "New tournament" – the name, the format as in Rounds (kind of round, mode – simple game, Better Ball, scramble, foursomes, greensome or Chapman, the teams formed in each flight: players 1 & 2 and 3 & 4 –, scoring and the number of rounds), the course and the day, the players with their HCP, the flights, "Score entry", under "Settings" the handicap allowance and net classes if you like, and last the special prizes. Under "Flights and tee times" you choose the draw – by hand, random, by handicap up or down –, the players per flight (2 to 4), the first tee time and the interval, from tee 1 or from tees 1 and 10. The app deals the flights and shows who marks whom; hold a player and drag him onto another flight – or tap him. Invite with the code or link: whoever has it is in. On the day the tournament shows in Rounds from 00:01 – "take part", pick yourself, play; the live leaderboard runs in Rounds and on the tournament\'s page, a player tapped shows his scorecard. Only whoever set it up changes or deletes it.',
            'Ja: Tournaments (auf der Startseite) → „Neues Turnier“ – Name, das Format wie in Rounds (Rundenart, Modus – Einfaches Spiel, Better Ball, Scramble, Vierer, Greensome oder Chapman, die Teams je Flight: Spieler 1 & 2 und 3 & 4 –, Scoring und die Anzahl der Runden), Platz und Tag, die Spieler mit HCP, die Flights, „Score-Erfassung“, unter „Einstellungen“ die HCP-Vorgabe und auf Wunsch Netto-Klassen, zum Schluss die Sonderwertungen. Unter „Flights und Startzeiten“ wählst du die Einteilung – manuell, zufällig, nach HCP auf- oder absteigend –, die Spieler je Flight (2 bis 4), die erste Startzeit und den Abstand, von Tee 1 oder von Tee 1 und Tee 10. Die App teilt die Flights ein und zeigt, wer wen zählt; einen Spieler gedrückt halten und auf einen anderen Flight ziehen – oder antippen. Mit Code oder Link einladen: Wer ihn hat, ist dabei. Am Turniertag steht das Turnier ab 00:01 in Rounds – „teilnehmen“, sich wählen, spielen; das Live-Leaderboard läuft in Rounds und auf der Turnierseite, ein Tipp auf einen Spieler zeigt seine Scorekarte. Ändern oder löschen kann nur, wer es angelegt hat.',
          ),
        video: 'tours',
      },
      {
        // Sascha 14./15.11.2026: prizes of a tournament – and of a whole series, settled once at its end
        q: () => tr('Can we play a tournament or a series for prizes?', 'Können wir ein Turnier oder eine Serie um Preise spielen?'),
        a: () =>
          tr(
            'Yes. A tournament: "Played for" (after the special prizes) – money, drinks, a meal …, an entry fee per player and who collects it, the rankings (gross + net, gross only or net only) and the places per ranking, then an amount per place – gross in blue, net in green – and Long Drive, Nearest to the Pin. A whole series: on the series page under the rounds, "Played for · the whole series" – the same rows for the series total. A tie shares the prize. Once the last card is in, "Who pays whom" – in a series once at its end, day prizes and series prizes together.',
            'Ja. Ein Turnier: „Worum“ (nach den Sonderwertungen) – Geld, Getränke, Essen …, Startgeld je Spieler und wer es sammelt, die Wertungen (Brutto + Netto, nur Brutto oder nur Netto) und die Plätze je Wertung, dann ein Betrag je Platz – Brutto blau, Netto grün –, dazu Long Drive und Nearest to the Pin. Eine ganze Serie: auf der Serienseite unter den Runden „Worum · ganze Serie“ – dieselben Zeilen für die Gesamtwertung. Bei Gleichstand wird geteilt. Ist die letzte Karte drin, steht da „Wer zahlt wem“ – in einer Serie einmal am Ende, Tages- und Serienpreise zusammen.',
          ),
        video: 'tours',
      },
      {
        // Sascha 04.11.2026: "a tournament over three rounds – the final day by result, as at the club championship"
        q: () => tr('A tournament over several days – with a cut and the final by result?', 'Ein Turnier über mehrere Tage – mit Cut und Finalrunde nach Ergebnis?'),
        a: () =>
          tr(
            '"New tournament" → "Rounds" – one to six, more under "Other number …" (up to 20). Each round gets its own row: its course and hole combination, its day and its flights, each with its own draw (e.g. days 1 and 2 by handicap down). The last round is dealt "By result": the worst first, the best in the final flight. Under "Cut" you choose after which round only the best play on ("Play on"). Once the rounds before are played, the tournament\'s page shows "Deal the flights by result" – one tap applies the cut and deals the final; the players see their tee times. The leaderboard adds up every round, one line a player as on the tour: place, total, the hole of the round being played ("F" = finished) and its score. A player tapped shows his rounds with the scorecard (switch rounds with the arrows); below the line those who missed the cut. A series of separate tournaments – each with its own players – is made under "Create a tournament series".',
            '„Neues Turnier“ → „Runden“ – eine bis sechs, mehr unter „Andere Anzahl …“ (bis 20). Jede Runde bekommt eine eigene Zeile: Platz und Lochkombination, Tag und Flights, jede mit eigener Einteilung (z. B. Tag 1 und 2 nach HCP absteigend). Die letzte Runde wird „Nach Ergebnis“ eingeteilt: die Schlechtesten zuerst, die Besten im Final-Flight. Unter „Cut“ wählst du, nach welcher Runde nur die Besten weiterspielen („Es spielen weiter“). Sind die Vorrunden gespielt, steht auf der Turnierseite „Flights nach Ergebnis einteilen“ – ein Tipp wendet den Cut an und teilt die Finalrunde ein; die Spieler sehen ihre Startzeiten. Das Leaderboard zählt alle Runden zusammen, je Spieler eine Zeile wie bei der Tour: Platz, Gesamt, Loch der laufenden Runde („F“ = fertig) und ihr Ergebnis. Ein Tipp auf den Spieler zeigt seine Runden mit Scorekarte (Runden mit den Pfeilen wechseln); unter der Linie stehen die, die den Cut verpasst haben. Eine Serie aus einzelnen Turnieren – jedes mit eigenen Spielern – stellst du unter „Turnierserie erstellen“ zusammen.',
          ),
        video: 'tourrounds',
      },
      {
        // Sascha 08.11.2026 (USA): "yesterday's tournament afterwards into the series – with its scores and the leaderboard"
        q: () => tr('Can a tournament already played join a series afterwards?', 'Kann ein schon gespieltes Turnier nachträglich in eine Serie?'),
        a: () =>
          tr(
            'Yes. Open the series (or the tournament over several rounds) – whoever set it up taps "Take in a tournament" ("Take in a tournament as a round") and picks it: played, today or planned. It stays as it is – code, flights, scores – and counts in the total from then on, by the players\' names (write them the same in both). A cut stays after the same round as set. For the bets: in the pool "Edit" → "From" on that day, then add the tournament (or the whole series) under "Rounds".',
            'Ja. Die Serie (oder das Turnier über mehrere Runden) öffnen – wer sie angelegt hat, tippt „Vorhandenes Turnier aufnehmen“ („Turnier als Runde aufnehmen“) und wählt es: gespielt, heute oder geplant. Es bleibt, wie es ist – Code, Flights, Scores – und zählt ab dann in der Gesamtwertung mit, über die Namen der Spieler (in beiden gleich schreiben). Ein Cut bleibt nach derselben Runde wie eingestellt. Für die Wetten: im Pool „Bearbeiten“ → „Von“ auf diesen Tag, dann unter „Runden“ das Turnier (oder die ganze Serie) hinzufügen.',
          ),
        video: 'tourrounds',
      },
      {
        // Sascha 09.11.2026 (USA): "the load time zero while it has not begun – live 30 minutes before the tee time"
        q: () => tr('When does the live leaderboard start?', 'Ab wann ist das Live-Leaderboard live?'),
        a: () =>
          tr(
            '30 minutes before the first tee time of the round – then it reads the scores every 30 seconds until every flight is in; the line under it says when it goes live. Before that it shows at once what your phone has (the players, the rounds played), also when you come back from a round of a series.',
            '30 Minuten vor der ersten Startzeit der Runde – dann liest es alle 30 Sekunden die Scores, bis alle Flights drin sind; die Zeile darunter sagt, ab wann es live ist. Davor zeigt es sofort, was dein Handy hat (die Spieler, die gespielten Runden), auch wenn du aus einer Runde der Serie zurückkommst.',
          ),
        video: 'tours',
      },
      {
        // Sascha 08.11.2026 (USA): "the live leaderboard for people outside – with the scorecards and the course"
        q: () => tr('Can friends at home follow the leaderboard?', 'Können Freunde zu Hause das Leaderboard verfolgen?'),
        a: () =>
          tr(
            'Yes – a tournament, a series, a game or a pool of bets: under "Spectators" switch on "Live leaderboard to watch" (in a tournament whoever set it up, in games and bets every player) and share the link. It opens in any browser, without the app and without an account: the leaderboard live every 20 seconds, a player tapped shows his scorecard; a series switches with "‹ Total ›" between the total and each round; the row "Course" below opens every hole on the aerial image with the scores on it. While a round is played, "Live" under the leaderboard (also in the round) opens the same switch. Joining is not possible with it. In a game or pool the row is a choice: "On – no amounts" or "On – with amounts" – only then the money shows. Switched off – or "New link" – the old link no longer opens.',
            'Ja – Turnier, Serie, Spiel oder Wett-Pool: unter „Zuschauer“ „Live-Leaderboard zum Zuschauen“ einschalten (im Turnier, wer es angelegt hat, in Games und Wetten jeder Spieler) und den Link teilen. Er öffnet in jedem Browser, ohne App und ohne Konto: das Leaderboard live alle 20 Sekunden, ein Spieler angetippt zeigt seine Scorekarte; eine Serie wechselt mit „‹ Gesamt ›“ zwischen Gesamtwertung und jeder Runde; die Zeile „Platz“ darunter öffnet jedes Loch im Luftbild mit den Scores daran. Solange eine Runde läuft, öffnet „Live“ unter dem Leaderboard (auch in der Runde) denselben Schalter. Mitspielen geht damit nicht. In Spiel und Pool ist die Zeile eine Auswahl: „An – ohne Beträge“ oder „An – mit Beträgen“ – nur dann steht das Geld da. Ausgeschaltet – oder „Neuer Link“ – öffnet der alte Link nicht mehr.',
          ),
        video: 'tours',
      },
    ],
  },
  // Training (night 16./17.11.2026, Sascha: help and FAQ on the new state – shots per topic, no drill videos, what our pro
  // took out is gone)
  {
    id: 'training',
    title: () => tr('Training', 'Training'),
    items: [
      {
        q: () => tr('How is Training organised?', 'Wie ist das Training aufgebaut?'),
        a: () =>
          tr(
            'Two tabs for two tasks. "My training" shows what costs you strokes in your signed rounds – tap a weak spot for its drills, how the shot goes and the typical faults –, your session for today, the caddie and the plans. "Library" is for looking things up: "Which shot?" (putting to the stinger), "Which lie?" (slope, rough, divot, trees and wind …) and "Something going wrong?" with the faults; below, every topic by area. The gear is at each drill and under Library › Gear.',
            'Zwei Reiter für zwei Aufgaben. „Mein Training“ zeigt, was dich in deinen signierten Runden Schläge kostet – ein Tipp auf eine Baustelle zeigt die Übungen dafür, wie der Schlag geht und die typischen Fehler –, deine Einheit für heute, den Caddie und die Pläne. „Wissen“ ist zum Nachschlagen: „Welcher Schlag?“ (vom Putt bis zum Stinger), „Welche Lage?“ (Hang, Rough, Divot, Bäume und Wind …) und „Etwas klappt nicht?“ mit den Fehlern; darunter alle Themen nach Bereichen. Das Zubehör steht bei jeder Übung und unter Wissen › Zubehör.',
          ),
        video: 'training',
      },
      {
        q: () => tr('What does a shot show me?', 'Was zeigt mir ein Schlag?'),
        a: () =>
          tr(
            'Each shot – a standard chip, a chip uphill, a ball plugged in the bunker – has four parts, each with its picture: "Set-up" (ball position, stance, weight, club), "Motion" (how the stroke goes), "What to watch" (what matters, the typical faults) and "Practise" (the drills for it). Under the picture of a movement its phases follow as numbered pictures, from the set-up to the finish; the play symbol in the picture plays the drawn movement.',
            'Jeder Schlag – ein Standard-Chip, ein Chip bergauf, ein Spiegelei im Bunker – hat vier Teile, jeder mit seinem Bild: „Ansprache“ (Ballposition, Stand, Gewicht, Schläger), „Bewegung“ (so läuft der Schlag), „Worauf achten“ (was wichtig ist, die typischen Fehler) und „Üben“ (die Übungen dazu). Unter dem Bild einer Bewegung folgen ihre Phasen als nummerierte Bilder, von der Ansprache bis zum Finish; das Abspiel-Symbol im Bild spielt die gezeichnete Bewegung ab.',
          ),
        video: 'training',
      },
      // Grundschwung (night run 21.11.2026): the P system with the series our pro approved, from behind and the front
      {
        q: () => tr('What is the basic swing (P system)?', 'Was ist der Grundschwung (P-System)?'),
        a: () =>
          tr(
            'Under "Swing & ball flight" the topic "Basic swing (P system)" splits the full swing into ten positions, P1 (address) to P10 (finish). Each position shows the same golfer from behind and from the front – switch the view at the top or show both. Under the picture: body, arms, hands, shaft, clubface and weight, what to check and the typical faults. "Play the swing" runs through all ten. Our golf pro checked every picture; compare it with a video of your own swing, filmed at hand height on the target line or straight from the front.',
            'Unter „Schwung & Ballflug“ zerlegt das Thema „Grundschwung (P-System)“ den vollen Schwung in zehn Positionen, P1 (Ansprache) bis P10 (Finish). Jede Position zeigt denselben Golfer von hinten und von vorn – oben die Ansicht umschalten oder beide zeigen. Unter dem Bild: Körper, Arme, Hände, Schaft, Schlagfläche und Gewicht, woran du sie prüfst und die typischen Fehler. „Schwung abspielen“ läuft alle zehn durch. Unser Golfprofi hat jedes Bild geprüft; vergleiche es mit einem Video deines eigenen Schwungs, gefilmt auf Handhöhe auf der Ziellinie oder genau von vorn.',
          ),
        video: 'training',
      },
      // Standard chip as a photo series C1–C4 (Sascha 21.11.2026, mockup B)
      {
        q: () => tr('Why does the standard chip show photos?', 'Warum zeigt der Standard-Chip Fotos?'),
        a: () =>
          tr(
            'Like the basic swing, the standard chip (topic "Chipping") shows the stroke on the same golfer in four positions: C1 address, C2 end of the backswing, C3 impact, C4 finish. In "Motion", "Perspective" switches between from the front, from behind and both; the slider and "Play the stroke" run through the four. A row below opens a position with what to check, the typical faults and the drills for it.',
            'Wie der Grundschwung zeigt der Standard-Chip (Thema „Chippen“) den Schlag am selben Golfer in vier Positionen: C1 Ansprache, C2 Ende Rückschwung, C3 Treffmoment, C4 Finish. Unter „Bewegung“ schaltet „Perspektive“ zwischen von vorn, von hinten und beiden; der Regler und „Schlag abspielen“ laufen die vier durch. Eine Zeile darunter öffnet eine Position mit dem, woran du sie prüfst, den typischen Fehlern und den Übungen dazu.',
          ),
        video: 'training',
      },
      {
        q: () => tr('Can the caddie put a session together for me?', 'Kann mir der Caddie eine Einheit zusammenstellen?'),
        a: () =>
          tr(
            'Yes – under "My training", tell the caddie what you want, by voice or typed: "30 minutes putting, direction". He sets time, topic and focus – you can change them in the rows – and puts drills together that fill the time. Next time for the same wish he takes other drills first, so it stays fun; "New drills" mixes again, "Like last time" brings back the session you did before.',
            'Ja – unter „Mein Training“ sagst oder schreibst du dem Caddie, was du willst: „30 Minuten Putten, Richtung“. Er stellt Zeit, Thema und Schwerpunkt ein – in den Zeilen kannst du sie ändern – und stellt Übungen zusammen, die die Zeit füllen. Beim nächsten Mal mit demselben Wunsch nimmt er zuerst andere Übungen, damit es Spaß macht; „Neue Übungen“ mischt neu, „Wie letztes Mal“ holt die Einheit vom letzten Mal zurück.',
          ),
        video: 'training',
      },
      {
        q: () => tr('How do I practise a drill and keep my result?', 'Wie übe ich eine Übung und halte mein Ergebnis fest?'),
        a: () =>
          tr(
            'Open the drill: "How to" shows the set-up and the steps, "Result" the targets for your handicap and the entry – the round green tick at the bottom right saves it, it then shows in the history below. "Gear" lists what you need. "Favourite" with the star keeps a drill in your favourites.',
            'Übung öffnen: „Anleitung“ zeigt Aufbau und Ablauf, „Ergebnis“ die Ziele für dein Handicap und den Eintrag – der runde grüne Haken unten rechts speichert ihn, danach steht er unten in der Historie. „Zubehör“ nennt, was du brauchst. „Favorit“ mit dem Stern legt eine Übung zu deinen Favoriten.',
          ),
        video: 'training',
      },
      {
        q: () => tr('Is there a plan I can follow?', 'Gibt es einen Plan, dem ich folgen kann?'),
        a: () =>
          tr(
            'Yes – under "My training": "Your session for today", a plan from your rounds (it takes what cost you most strokes), and further down "Plans for you" for your weak spots and your handicap; below, the ready-made plans by area. "Weekly plan" at the top switches to the goal and weekly plans; the green "+" builds your own session from the drills you choose. "Start session" leads you from drill to drill; a paused session waits on the start page.',
            'Ja – unter „Mein Training“: „Deine Einheit für heute“, ein Plan aus deinen Runden (er nimmt, was dich die meisten Schläge kostet), und weiter unten „Pläne für dich“ für deine Schwächen und dein Handicap; darunter die fertigen Pläne nach Bereichen. „Wochenplan“ oben schaltet auf die Ziel- und Wochenpläne; das grüne „+“ baut deine eigene Einheit aus Übungen, die du wählst. „Einheit starten“ führt dich von Übung zu Übung; eine pausierte Einheit wartet auf der Startseite.',
          ),
        video: 'training',
      },
      {
        q: () => tr('Why are there no videos at the drills?', 'Warum gibt es keine Videos bei den Übungen?'),
        a: () =>
          tr(
            'Our golf pro checks every shot and drill. Until then the videos are off; the pictures and the movements stay. A drill he took out no longer shows in the topics or the plans – what you already entered for it stays in your history.',
            'Unser Golfprofi prüft jeden Schlag und jede Übung. Bis dahin sind die Videos aus; die Bilder und die Bewegungen bleiben. Eine Übung, die er herausgenommen hat, steht nicht mehr in den Themen und Plänen – was du dafür schon eingetragen hast, bleibt in deiner Historie.',
          ),
        video: 'training',
      },
      {
        q: () => tr('How do I find something quickly?', 'Wie finde ich schnell etwas?'),
        a: () =>
          tr(
            'With the search field at the top of "Library": one list, the best first – guides, drills, faults, topics and gear, also in the language of your phone. It forgives a typo ("slise") and understands goals ("driver longer", "low shot"); the chips above the list show one kind only, for drills also by place.',
            'Mit dem Suchfeld oben in „Wissen“: eine Liste, das Beste zuerst – Anleitungen, Übungen, Fehler, Themen und Zubehör, auch in der Sprache deines Handys. Sie verzeiht Tippfehler („Slise“) und versteht Ziele („Driver länger“, „flacher Schlag“); die Chips über der Liste zeigen nur eine Art, bei Übungen auch nach Ort.',
          ),
        video: 'training',
      },
    ],
  },
  {
    id: 'account',
    title: () => tr('Account & data', 'Konto & Daten'),
    items: [
      {
        q: () => tr('Do I need an account?', 'Brauche ich ein Konto?'),
        a: () =>
          tr(
            'No – without one everything stays on this phone. With an account (Google or a user name) rounds and settings are the same on all your devices, by themselves.',
            'Nein – ohne Konto bleibt alles auf diesem Handy. Mit Konto (Google oder Benutzername) sind Runden und Einstellungen auf all deinen Geräten gleich, ganz von selbst.',
          ),
        video: 'profile',
      },
      // friends linked by their accounts (Sascha 02.11.2026)
      {
        q: () => tr("How does a friend's handicap stay up to date?", 'Wie bleibt das HCP meiner Freunde aktuell?'),
        a: () =>
          tr(
            'Link them: Friends → "My friend code" – let your friend scan the QR code ("Scan QR code" on his phone) or send him the invitation, e.g. by WhatsApp; he accepts – with your friends screen open you see it within seconds. Then name, handicap, home club and photo come from his profile, and you both see each other. The chain marks a linked friend, the pen one typed by hand – you can still add friends by hand. Far away? "Type code" takes the 6 digits under his QR code (123-456); where the camera shows no picture, "Take a photo of the code" reads it from a photo. To remove a friend, swipe him to the left – "Undo" brings him back. Linking needs an account (Google or user name).',
            'Verknüpfe sie: Freunde → „Mein Freundes-Code“ – dein Freund scannt den QR-Code („QR-Code scannen“ auf seinem Handy) oder du schickst ihm die Einladung, z. B. per WhatsApp; er nimmt an – hast du die Freunde-Seite offen, siehst du es in Sekunden. Dann kommen Name, HCP, Heimatclub und Bild aus seinem Profil, und ihr seht euch gegenseitig. Die Kette zeigt verknüpfte Freunde, der Stift von Hand angelegte – Freunde von Hand anlegen geht weiterhin. Weit weg? „Code eingeben“ nimmt die 6 Ziffern unter seinem QR-Code (123-456); zeigt die Kamera kein Bild, liest „Foto vom Code aufnehmen“ ihn aus einem Foto. Einen Freund entfernst du, indem du ihn nach links wischst – „Rückgängig“ holt ihn zurück. Zum Verknüpfen braucht es ein Konto (Google oder Benutzername).',
          ),
        video: 'profile',
      },
      {
        q: () => tr('Which notifications are there?', 'Welche Mitteilungen gibt es?'),
        a: () => tr('A round not checked yet, a tournament card to countersign or countersigned, games on several phones, a new bet with you, a bet made, the settlement when a pool is over (and a day later what is still to pay), your tee time about 45 minutes ahead, a tournament changed by the host, its result once every flight is in, a new best at Nearest to the Pin or Long Drive (its own switch), a thunderstorm on the course. Profile → Notifications.', 'Runde noch nicht geprüft, Turnierkarte gegenzeichnen oder gegengezeichnet, Spiele auf mehreren Handys, neue Wette mit dir, eine geschaffte Wette, die Abrechnung, wenn ein Pool vorbei ist (und einen Tag später, was noch offen ist), deine Startzeit etwa 45 Minuten vorher, Turnier vom Host geändert, der Endstand, sobald alle Flights im Ziel sind, ein neuer Bester bei Nearest to the Pin oder Long Drive (eigener Schalter), Gewitter auf dem Platz. Profil → Mitteilungen.'),
        video: 'profile',
      },
      {
        q: () => tr('How do I get my data?', 'Wie bekomme ich meine Daten?'),
        a: () => tr('Profile → Your data → Export: one file with rounds, games, profile and bag.', 'Profil → Deine Daten → Export: eine Datei mit Runden, Spielen, Profil und Bag.'),
        video: 'profile',
      },
      {
        q: () => tr('How do I delete a round, a game or a bet?', 'Wie lösche ich eine Runde, ein Spiel oder eine Wette?'),
        a: () =>
          tr(
            'Swipe it to the left in its list, as an e-mail: the red bin shows – tap it. Swiped all the way across it goes at once. It goes into the bin: "Undo" right away, later "Restore" under the tile "deleted" – there "Select" ticks several at once, "Delete" in the bar removes them for good. A pool of bets or a tournament only its host deletes – for everyone. The same for training sessions and screenings.',
            'In der Liste nach links wischen, wie eine E-Mail: Der rote Mülleimer erscheint – antippen. Ganz durchgewischt ist es sofort weg. Es landet im Papierkorb: gleich „Rückgängig“, später „Wiederherstellen“ unter der Kachel „gelöscht“ – dort hakt „Auswählen“ mehrere auf einmal ab, „Löschen“ in der Leiste entfernt sie endgültig. Einen Wett-Pool oder ein Turnier löscht nur, wer es angelegt hat – für alle. Genauso bei Trainingseinheiten und Screenings.',
          ),
        video: 'games',
      },
      {
        q: () => tr('How do I delete my account?', 'Wie lösche ich mein Konto?'),
        a: () => tr('Profile → Account → "Delete account" (red, last in the bar beside "Sign out"), once more confirmed. The data on your phone stay. There too: your user name and password as rows – a new password is confirmed with the green tick.', 'Profil → Konto → „Konto löschen“ (rot, in der Leiste neben „Abmelden“), noch einmal bestätigt. Die Daten auf deinem Handy bleiben. Dort auch: Benutzername und Passwort als Zeilen – ein neues Passwort bestätigst du mit dem grünen Haken.'),
        video: 'profile',
      },
    ],
  },
];
