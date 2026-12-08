# NK Tegelwippen – website

Voorlichting + interactieve kaart voor Rotterdam: waar kun je tegels wippen en wat geeft het op?

## Starten
1. Open deze map in VS Code (`Bestand > Map openen`).
2. Installeer de aanbevolen extensies (Live Server).
3. Rechtermuisknop op `index.html` > **Open with Live Server**.
(Camera in `viewer.html` werkt alleen via `localhost` of https, dus niet door het bestand dubbel te klikken.)

## Structuur
- `index.html` start · `kaart.html` kaart + filters · `viewer.html` camera-viewer · `uitleg.html` uitleg/FAQ/bronnen
- `css/style.css` wit thema + groen accent
- `js/kaart.js` kaart, filters, adreszoeker · `js/viewer.js` camera-overlay
- `data/locaties.js` **voorbeelddata** (verzonnen locaties). Vervang door echte data van de opdrachtgever.

## Echte data koppelen
In `kaart.js` staan de locaties als punten met scores (hitte, water, doorgang, geschikt voor). Heb je kaartlagen van Rotterdam
(klimaatatlas, hittestress, wateroverlast), voeg ze toe met `L.tileLayer.wms(...)` en vraag de URL's na bij de opdrachtgever.
