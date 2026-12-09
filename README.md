# NK Tegelwippen – website

Voorlichting + interactieve kaart voor Rotterdam: waar kun je tegels wippen en wat geeft het op?

## Starten
1. Open deze map in VS Code (`Bestand > Map openen`).
2. Installeer de aanbevolen extensies (Live Server).
3. Rechtermuisknop op `index.html` > **Open with Live Server**.
(Camera in `viewer.html` werkt alleen via `localhost` of https, dus niet door het bestand dubbel te klikken.)

## Structuur
- `index.html` start · `kaart.html` kaart + filters · `viewer.html` camera-viewer · `uitleg.html` uitleg/FAQ/bronnen
- `css/style.css` gedeelde vormgeving met zachter roze accent
- `js/kaart.js` kaart, zones, filters, adreszoeker en indicatief plan · `js/viewer.js` camera-overlay
- `data/locaties.js` **voorbeelddata** (verzonnen locaties). Vervang door echte data van de opdrachtgever.

## Echte data koppelen
In `data/locaties.js` staan voorbeeldpunten met scores (hitte, water, doorgang, geschikt voor). De kaart toont daar voorlopig indicatieve cirkelzones van; rood betekent gemiddeld meer aandacht op hitte en water, groen minder. Vervang dit voor echte gebieden door officiële zone- of polygondata. Heb je kaartlagen van Rotterdam (klimaatatlas, hittestress, wateroverlast), vraag de WMS/WFS-URL's op bij de opdrachtgever. Het plantadvies is voorlopig en kan zon en bodem nog niet echt per adres meten.

## Installeren als app
De website bevat een webmanifest en app-iconen. Zet de bestanden op een webserver met HTTPS
(of open lokaal via `localhost`); openen als `file://` ondersteunt installatie niet.
Kies daarna in je browser **Installeren** of **Toevoegen aan startscherm**. De pagina's en
lokale bestanden worden gecachet voor offline gebruik. De kaarttegels, adreszoeker en camera
vereisen nog steeds internet of browsertoestemming.
