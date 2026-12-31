# mystic-wizard
a card game that makes you obsessed with it 

Online-Räume für bis zu 6 Personen, freie Plätze übernehmen Bots.

## Entwickeln

Das Spiel ist `index.html`. Die Tailwind-Klassen sind fertig gebaut in `assets/tailwind.css`. Wenn du in `index.html` neue Tailwind-Klassen benutzt, baue die Datei neu:

```sh
echo '@tailwind base;@tailwind components;@tailwind utilities;' > /tmp/tw.css
npx tailwindcss@3 -i /tmp/tw.css --content index.html -o assets/tailwind.css --minify
```

`sw.js` speichert das Spiel auf dem Gerät, damit es auch ohne Internet gegen Bots läuft. Kommen neue Dateien unter `assets/` dazu, trage sie dort in `FILES` ein und erhöhe die Zahl in `CACHE`.
