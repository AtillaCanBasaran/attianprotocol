# Anomaliezentrum: Barkeeper-Fälle schreiben

Die spielbare App liegt unter `/memory_node/attian/anomaliezentrum/`. Die alte Adresse `/memory_node/attian/deutschprotocol/` bleibt als Weiterleitung erhalten. Es gibt keinen Build-Schritt, Account oder API-Key.

> **Prototype status 0.11.0:** The image-led room now hosts a reusable investigation engine with evidence linking and short free-text case reports. German is the primary in-world language; English translation, grammar help, and contextual word saving remain optional. `Die Toten der Pumpstation` is the complete reference case, while the other six `guide2.md` concepts are catalogue entries awaiting full scripts.

## Permanente Identität

Der Spieler betreibt **Die Letzte Laterne** und ist gleichzeitig Privatdetektiv für Anomalien. Die Stadt draußen ist grau, regnerisch und gefährlich; die Bar ist warm, diskret und niemals völlig normal. X-files/SCP-Ton, Noir, deutsche Alltagskultur, institutioneller Unsinn und echte Gastfreundschaft bleiben die Grundlage.

Gäste erscheinen natürlich. Charaktere werden nicht über Steckbriefe erklärt. Ein Abend darf nur aus einem Gespräch, einer Bestellung oder einem Gerücht bestehen. Ein Fall darf lustig, gefährlich oder symbolisch sein, muss aber auch als wörtliche Monster- oder Anomaliegeschichte funktionieren.

## Lokal starten

```bash
python3 -m http.server 8003
```

Dann `http://127.0.0.1:8003/memory_node/attian/anomaliezentrum/` öffnen.

## Aktuelle Dateien

- `memory_node/attian/anomaliezentrum/index.html`: bildbasierte Raumansicht, Hotspots und kompaktes Ermittlungsfenster.
- `memory_node/attian/anomaliezentrum/bar.png`: aktuelles Platzhalterbild und räumliche Grundlage der Hotspots.
- `scripts/anomaliezentrum-data.js`: behaltene deutsche Inhalte mit stabilen IDs; im 0.9.0-Prototyp nicht geladen.
- `scripts/anomaliezentrum-state.js`: behaltenes versioniertes Sprach-/Fallmodell; im 0.9.0-Prototyp nicht geladen.
- `scripts/anomaliezentrum-cases.js`: modulare Fall- und Figureninhalte mit stabilen IDs, Beweisen, Orten, Deduktionen und Folgen.
- `scripts/anomaliezentrum.js`: gemeinsame Engine für Gäste, Drinks, Radio, Reisen, Interviews, Beweise, Deduktionen, Urteile und Persistenz.
- `css/style.css`: Abschnitte `THE LAST LANTERN 0.9.0` bis `0.11.0` für Raumdesign, Ermittlungsoberflächen, Beweisverbindungen und Fallberichte.
- `docs/ANOMALIEZENTRALE_WORLD_AND_PRODUCT_BIBLE.md`: verbindliche Welt-, Sprach- und AI-Roadmap.

## Der Fall-Loop

1. Ein Gast kommt an die Theke oder ein Barobjekt löst ein Ereignis aus.
2. Der Spieler bietet Gastfreundschaft, hört zu und entscheidet, ob daraus eine Akte wird.
3. Die Akte öffnet mehrere bereisbare Orte.
4. An jedem Ort werden Aussagen, Objekte oder Widersprüche untersucht.
5. Der Spieler verbindet Beweispaare zu belastbaren Schlussfolgerungen.
6. Nach der Deduktion formuliert der Spieler eine kurze deutsche Falltheorie; erkennbare Bedeutung zählt mehr als perfekte Grammatik.
7. Danach entscheidet der Spieler über das Urteil: offizielle Eindämmung, persönliche Lösung oder eine ungewöhnliche dritte Möglichkeit.
8. Das Ergebnis verändert die Bar, Vertrauen, Radio, spätere Gespräche oder zukünftige Fälle.

## Sprachunterstützung

Wichtige deutsche Wörter bleiben anklickbar. Jede geschriebene Zeile besitzt vier Hilfsstufen:

1. einfaches Deutsch;
2. sehr einfaches Deutsch;
3. eine Mischung aus Deutsch und Englisch;
4. natürliche vollständige englische Übersetzung.

Sätze, Wörter, Beweise, Rezepte und Urteile können lokal im Notizbuch gesichert werden. Sprachhilfe ist Teil der Ermittlungswerkzeuge und kein Bewertungssystem.

## Nächsten Fall hinzufügen

Der aktuelle Referenzfall liegt in `scripts/anomaliezentrum-cases.js`; die Engine kennt nur die allgemeine Interaktionslogik. Jeder neue Fall braucht:

- einen Gast mit Wunsch, Stimme und Grund, in die Bar zurückzukehren;
- einen wörtlich funktionierenden Anomalie-Mechanismus;
- zwei bis vier bereisbare Orte;
- Beweise, die eine echte Deduktion ermöglichen;
- zwei oder mehr definierte Beweisverbindungen, die jeweils eine neue Schlussfolgerung ergeben;
- einen kurzen deutschen Berichtsmoment mit Mindestlänge, aber ohne Grammatik-Sperre;
- mindestens zwei moralisch unterschiedliche, nachvollziehbare Urteile;
- deutsche Zeilen mit vier authored Hilfsstufen;
- natürlich wiederkehrende Wörter aus dem Notizbuch;
- Folgen, die später in der Bar sichtbar werden.

Keine generischen Grammatikaufgaben, sichtbaren CEFR-Level, austauschbaren Questgeber oder symbolischen Erklärmonologe. Der Spieler soll die Bedeutung durch Handlung spüren und die Sprache benutzen, weil sie das Werkzeug des Falls ist.

## Gast-Szenarien und Vorbestellungen

`customerQueues` in `scripts/anomaliezentrum-data.js` bestimmt die Gäste einer Schicht. Jeder Charakter besitzt einen `sceneType` (`drink`, `conversation`, `regular` oder `job`), eine natürliche Bestellung, eine bevorzugte Mischung und optional ein Gespräch nach dem Servieren. Das Getränkelabor darf Mischungen vor dem Gespräch speichern. Stimmen sie mit der Vorliebe überein, steigt die Beziehung; die vorbereitete Mischung erscheint danach direkt in der Gastbühne.

Die globale Sprachlinse nutzt zuerst authored Satzübersetzungen, dann `uiTranslations` und zuletzt Wort-Hinweise aus dem Glossar. Neue wichtige Interface-Texte sollten deshalb immer einen natürlichen Eintrag in `uiTranslations` erhalten.

## Persistenter Schicht-Loop

Jede wichtige Handlung muss über `AnomaliezentrumState.update(...)` gespeichert werden. Figuren erinnern sich über stabile Charakter-IDs an Besuche, letzte Getränke und bekannte Vorlieben. Ein Schichtwechsel setzt nur Zeit, Ort und Kundenfolge zurück; Beziehungen, Notizbuch, Beweise, Radiofunde und Bestellungen bleiben erhalten. Neue Zustandsfelder brauchen einen sicheren Standardwert in `freshState()` und eine defensive Übernahme in `hydrate()`.
