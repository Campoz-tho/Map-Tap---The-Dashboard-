# 🎯 MapTap Scorebord

Dagelijks scorebord voor onze MapTap-groep (Thomas, Guust, Rembert, Frédéric, Felix, Wout).

## Scores invoeren

1. Dubbelklik **`Beheer starten.cmd`**. De invoerpagina opent op http://localhost:8080/beheer.html.
2. Kopieer de berichten uit de Messenger-groep en plak ze in het vak. Klik op **Analyseren**.
3. Controleer de spelers, vul eventueel de 5 locaties in en vink chatberichten af die niet online mogen.
4. Klik op **Opslaan**.
5. Locaties: download op maptap.gg/profile → *Your data* de CSV-export, kies dat bestand bij **Locaties uit MapTap-export** en klik op **Locaties inlezen**.
6. Klik op **Publiceren**. De site is binnen ongeveer een minuut bijgewerkt.

Alle data staat in `data/scores.json`.

## Puntentelling

Er zijn 5 rondes van max. 100 punten, met multipliers ×1, ×1, ×2, ×3 en ×3 (max. 1000 punten).
Bij een gelijke stand delen de spelers de dagwinst.

## Locaties automatisch

Elke nacht haalt GitHub (`.github/workflows/locaties.yml`) de locaties van de voorbije dagen op via maptap.gg/history en zet ze in `data/locaties.json`. Wat via mail of beheer is ingevoerd, heeft voorrang. Zelf uitvoeren: `node tools/locaties.mjs`.
