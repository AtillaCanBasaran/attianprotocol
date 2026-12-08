(function () {
    "use strict";

    function line(id, de, simple, verySimple, mixed, en) {
        return { id, de, levels: [simple, verySimple, mixed, en] };
    }

    window.AnomaliezentrumContent = {
        schemaVersion: 2,

        glossary: {
            "abgelehnt": "rejected", "acht": "eight", "akte": "case file", "alt": "old", "alten": "old",
            "amt": "office / authority", "angst": "fear", "anomalie": "anomaly", "anrufen": "to call",
            "antwort": "answer", "augen": "eyes", "ausgeliehen": "borrowed", "außerhalb": "outside",
            "bar": "bar", "beifuß": "mugwort", "beweis": "evidence", "beweise": "evidence",
            "bier": "beer", "bitter": "bitter", "bleibt": "remains", "brauche": "need", "draußen": "outside",
            "dunkel": "dark", "etwas": "something", "fenster": "window", "form": "form",
            "formulare": "forms", "frau": "woman / Ms.", "gast": "guest", "gin": "gin", "grau": "gray",
            "grauer": "gray", "heiß": "hot", "heißes": "hot", "hilfe": "help", "hinter": "behind",
            "ich": "I", "immer": "always", "jonas": "Jonas", "kaffee": "coffee", "keine": "no / none",
            "kirsche": "cherry", "klebt": "sticks", "kommt": "comes", "laterne": "lantern", "licht": "light", "mann": "man", "morgen": "tomorrow",
            "milch": "milk", "minuten": "minutes", "müde": "tired", "nacht": "night", "nichts": "nothing",
            "ohne": "without", "polizei": "police", "radio": "radio", "regen": "rain", "salz": "salt",
            "schatten": "shadow", "schwarze": "black", "schwarz": "black", "seit": "since", "später": "later", "tonic": "tonic water",
            "staub": "dust", "steht": "stands", "stunde": "hour", "süß": "sweet", "süßes": "sweet thing",
            "tasse": "cup", "tee": "tea", "theke": "bar counter", "tür": "door", "verloren": "lost",
            "verlorene": "lost", "vermisst": "missing", "wasser": "water", "warm": "warm", "warmen": "warm",
            "wartet": "waits", "wesen": "entity / being", "wohnung": "apartment", "wohnungstür": "apartment door",
            "wörter": "words", "zeit": "time", "zitrone": "lemon", "zimt": "cinnamon", "zucker": "sugar", "zurück": "back",
            "zwischen": "between", "aufzug": "elevator"
        },

        drinks: {
            categories: [
                {
                    id: "base", label: "BASIS", options: [
                        { id: "none", label: "Keine Basis" },
                        { id: "coffee", label: "Kaffee" },
                        { id: "espresso", label: "Espresso" },
                        { id: "tea", label: "Kräutertee" },
                        { id: "water", label: "Wasser" },
                        { id: "cola", label: "Cola" },
                        { id: "ginger", label: "Ingwerlimonade" },
                        { id: "orange", label: "Orangensaft" },
                        { id: "beer", label: "Bier" },
                        { id: "wine", label: "Rotwein" }
                    ]
                },
                {
                    id: "spirit", label: "SPIRITUOSE", options: [
                        { id: "none", label: "Alkoholfrei" },
                        { id: "gin", label: "Gin" },
                        { id: "rum", label: "Rum" },
                        { id: "vodka", label: "Wodka" },
                        { id: "whisky", label: "Whisky" }
                    ]
                },
                {
                    id: "mixer", label: "MIXER", options: [
                        { id: "none", label: "Ohne Mixer" },
                        { id: "tonic", label: "Tonic" },
                        { id: "soda", label: "Sodawasser" },
                        { id: "cola", label: "Cola" },
                        { id: "orange", label: "Orangensaft" }
                    ]
                },
                {
                    id: "temperature", label: "TEMPERATUR", options: [
                        { id: "hot", label: "Heiß" },
                        { id: "cold", label: "Kalt" },
                        { id: "iced", label: "Auf Eis" }
                    ]
                },
                {
                    id: "milk", label: "MILCH", options: [
                        { id: "none", label: "Ohne Milch" },
                        { id: "milk", label: "Mit Milch" },
                        { id: "oat", label: "Mit Hafermilch" }
                    ]
                },
                {
                    id: "sweetness", label: "SÜSSE", options: [
                        { id: "none", label: "Ungesüßt" },
                        { id: "sugar", label: "Mit Zucker" },
                        { id: "honey", label: "Mit Honig" }
                    ]
                },
                {
                    id: "spice", label: "ZUSATZ", options: [
                        { id: "none", label: "Ohne Zusatz" },
                        { id: "cinnamon", label: "Zimt" },
                        { id: "mugwort", label: "Beifuß" },
                        { id: "lemon", label: "Zitrone" },
                        { id: "cherry", label: "Kirsche" },
                        { id: "salt", label: "Salzrand" }
                    ]
                }
            ],
            defaults: { base: "coffee", spirit: "none", mixer: "none", temperature: "hot", milk: "none", sweetness: "none", spice: "none" }
        },

        characters: {
            frau_nebel: {
                id: "frau_nebel",
                name: "Frau Nebel",
                role: "Nachbarin aus Haus 4B",
                sceneType: "job",
                preferredDrink: { base: "coffee", spirit: "none", mixer: "none", temperature: "hot", milk: "none", sweetness: "none", spice: "none" },
                acceptableDrink: { temperature: "hot", sweetness: "none" },
                firstOrder: line(
                    "nebel.order.first",
                    "Etwas Warmes, bitte. Nicht süß. Mein Mieter verliert jede Nacht acht Minuten, und gestern kamen nur sieben zurück.",
                    "Sie möchte ein warmes Getränk ohne Zucker. Ihr Mieter verliert jede Nacht acht Minuten. Gestern kam eine Minute nicht zurück.",
                    "Warm. Kein Zucker. Mann verliert acht Minuten. Eine Minute bleibt weg.",
                    "Something Warmes, bitte. Nicht sweet. Mein Mieter loses acht Minuten every night, and yesterday only seven came back.",
                    "Something warm, please. Not sweet. My tenant loses eight minutes every night, and yesterday only seven came back."
                ),
                returnOrder: line(
                    "nebel.order.return",
                    "Guten Abend. Wenn Sie sich erinnern: das Gleiche wie beim letzten Mal. Heute bleibt hoffentlich alles in der richtigen Stunde.",
                    "Sie möchte dasselbe Getränk wie beim letzten Besuch. Sie hofft auf eine ruhige Nacht.",
                    "Gleiches Getränk wie vorher. Heute ruhig, bitte.",
                    "Guten Abend. If you remember: das Gleiche wie last time. Hopefully everything stays in the correct Stunde tonight.",
                    "Good evening. If you remember: the same as last time. Hopefully everything stays in the correct hour tonight."
                ),
                clarification: {
                    milk: line("nebel.clarify.milk", "Ohne Milch, bitte. Dann schmeckt man wenigstens, worüber man sich Sorgen macht.", "Sie möchte keine Milch.", "Keine Milch.", "Ohne Milch, bitte. Then you can taste what you are worried about.", "No milk, please. At least then you can taste what you are worried about."),
                    caffeine: line("nebel.clarify.caffeine", "Koffein ist in Ordnung. Schlafen werde ich heute ohnehin nicht.", "Koffein ist erlaubt. Sie erwartet nicht zu schlafen.", "Koffein ja. Schlaf nein.", "Koffein is fine. I will not sleep tonight anyway.", "Caffeine is fine. I will not be sleeping tonight anyway.")
                }
            },
            emil_krauss: {
                id: "emil_krauss",
                name: "Emil Krauß",
                role: "Nachtschalter, Amt für verlorene Zeit",
                sceneType: "conversation",
                preferredDrink: { base: "tea", spirit: "none", mixer: "none", temperature: "hot", milk: "none", sweetness: "none", spice: "none" },
                order: line(
                    "emil.order.first",
                    "Nur einen heißen Kräutertee. Ohne Zucker. Im Amt war heute nichts unmöglich, nur schlecht abgeheftet.",
                    "Emil möchte heißen Kräutertee ohne Zucker. Sein Arbeitstag war schwierig.",
                    "Heißer Tee. Kein Zucker. Schlechter Arbeitstag.",
                    "Only einen heißen Kräutertee. Ohne Zucker. At the office nothing was impossible today, only badly filed.",
                    "Just a hot herbal tea. No sugar. Nothing at the office was impossible today, only badly filed."
                ),
                afterDrink: line("emil.after", "Im Amt verschwinden keine Akten. Sie wechseln nur die Abteilung, bis niemand mehr verantwortlich ist. Kennen Sie das Gefühl?", "Emil spricht über Verantwortung im Amt.", "Akten wandern. Niemand verantwortlich.", "At the Amt, files never disappear. They just change Abteilung until nobody is responsible.", "At the office, files never disappear. They only change departments until no one is responsible. Do you know the feeling?")
            },
            mara_kraehe: {
                id: "mara_kraehe",
                name: "Mara Krähe",
                role: "Nachtkurierin",
                sceneType: "drink",
                preferredDrink: { base: "coffee", spirit: "none", mixer: "none", temperature: "hot", milk: "milk", sweetness: "none", spice: "none" },
                order: line(
                    "mara.order.first",
                    "Kaffee, heiß, ein wenig Milch. Keinen Zucker. Ich habe noch drei Adressen, von denen zwei offiziell nicht existieren.",
                    "Mara möchte heißen Kaffee mit Milch und ohne Zucker. Zwei ihrer Adressen existieren offiziell nicht.",
                    "Heißer Kaffee. Milch. Kein Zucker. Seltsame Adressen.",
                    "Kaffee, hot, a little Milch. No sugar. I still have three addresses, two of which officially do not exist.",
                    "Coffee, hot, with a little milk. No sugar. I still have three addresses, two of which officially do not exist."
                ),
                afterDrink: line("mara.after", "Danke. Eine gute Bestellung ist eine Adresse, die tatsächlich existiert.", "Mara bedankt sich. Sie vergleicht das Getränk mit einer richtigen Adresse.", "Danke. Getränk richtig.", "Danke. A good Bestellung is an address that actually exists.", "Thank you. A good order is like an address that actually exists.")
            },
            rudi: {
                id: "rudi",
                name: "Hausmeister Rudi",
                role: "Stammgast · Repariert unmögliche Gebäude",
                sceneType: "regular",
                preferredDrink: { base: "beer", spirit: "none", mixer: "none", temperature: "cold", milk: "none", sweetness: "none", spice: "lemon" },
                acceptableDrink: { base: "beer", temperature: "cold" },
                order: line("rudi.order", "Das Übliche. Kaltes Bier, Zitrone. Und stellen Sie keine Fragen über den dritten Keller. Das Haus hat nur zwei.", "Rudi möchte kaltes Bier mit Zitrone. Er erwähnt einen Keller, den es nicht geben sollte.", "Kaltes Bier. Zitrone. Seltsamer Keller.", "Das Übliche: cold Bier with Zitrone. Do not ask about the third Keller.", "The usual: cold beer with lemon. And do not ask about the third basement. The building only has two."),
                afterDrink: line("rudi.after", "Sie erinnern sich. Gut. Dann kann ich Ihnen anvertrauen, dass die Rohre seit Dienstag meinen Namen kennen.", "Rudi vertraut dir, weil du seine Bestellung kennst. Die Rohre sprechen seinen Namen.", "Bestellung richtig. Rohre kennen Rudi.", "You remembered. The Rohre have known my name since Tuesday.", "You remembered. Good. Then I can tell you that the pipes have known my name since Tuesday.")
            },
            herr_voss: {
                id: "herr_voss",
                name: "Herr Voß",
                role: "Neukunde · Versicherungsprüfer",
                sceneType: "job",
                preferredDrink: { base: "none", spirit: "gin", mixer: "tonic", temperature: "iced", milk: "none", sweetness: "none", spice: "lemon" },
                acceptableDrink: { spirit: "gin", mixer: "tonic", temperature: "iced" },
                order: line("voss.order", "Gin Tonic. Viel Eis, Zitrone. Ich brauche einen klaren Kopf für einen Aufzug, der Menschen immer in das Stockwerk ihrer größten Ausrede bringt.", "Herr Voß möchte Gin Tonic mit Eis und Zitrone. Ein seltsamer Aufzug bringt Menschen zu ihren Ausreden.", "Gin Tonic. Eis. Zitrone. Aufzug ist anomal.", "Gin Tonic, viel Eis, Zitrone. I need help with an Aufzug that stops at your biggest excuse.", "Gin and tonic with plenty of ice and lemon. I need a clear head for an elevator that takes people to the floor of their greatest excuse."),
                afterDrink: line("voss.after", "Der Aufzug steht im Verwaltungsbau am Ring. Die Tasten tragen keine Zahlen, sondern Sätze: später, morgen, wenn ich bereit bin. Nehmen Sie den Auftrag an?", "Der Aufzug hat Wörter statt Zahlen. Herr Voß bietet einen Ermittlungsauftrag an.", "Aufzug mit Ausreden. Auftrag möglich.", "The elevator buttons say später, morgen, wenn ich bereit bin. Will you take the Auftrag?", "The elevator is in the administrative building. Its buttons show excuses instead of numbers: later, tomorrow, when I am ready. Will you take the job?")
            }
        },

        customerQueues: {
            1: ["frau_nebel", "mara_kraehe", "emil_krauss", "herr_voss"],
            2: ["frau_nebel", "rudi", "emil_krauss", "herr_voss"],
            default: ["rudi", "mara_kraehe", "emil_krauss", "herr_voss"]
        },

        introLine: line(
            "bar.shift.intro",
            "Der Regen klopft an die Scheiben. Das Radio spricht leise mit niemandem. Vor der Tür wartet der erste Gast der Schicht.",
            "Es regnet. Das Radio ist leise. Der erste Gast wartet vor der Tür.",
            "Regen. Radio. Gast wartet draußen.",
            "Der Regen knocks on the windows. The Radio speaks softly to nobody. The first Gast of the shift waits outside.",
            "Rain taps against the windows. The radio speaks softly to no one. The first guest of the shift is waiting outside."
        ),

        radio: [
            {
                id: "radio.weather.884", frequency: "88.4", category: "WETTER",
                title: "Nebelgasse Wetterdienst",
                line: line("radio.weather.884.line", "Leichter Regen bis Mitternacht. Sicht unter fünfzig Metern. Der Nebel wird gebeten, auf den Gehwegen zu bleiben.", "Es regnet bis Mitternacht. Man kann nicht weit sehen.", "Regen. Viel Nebel.", "Light Regen until midnight. Visibility under fifty meters.", "Light rain until midnight. Visibility below fifty meters. The fog is asked to remain on the pavement.")
            },
            {
                id: "radio.community.913", frequency: "91.3", category: "NACHTPROGRAMM",
                title: "Stimmen nach Ladenschluss",
                line: line("radio.community.913.line", "Heute sprechen wir über Dinge, die Menschen in Bars vergessen: Handschuhe, Namen und gelegentlich den Grund, warum sie gekommen sind.", "Die Sendung handelt von Dingen, die Menschen in Bars vergessen.", "Menschen vergessen Dinge in Bars.", "Tonight we talk about Dinge people forget in bars: gloves, names, and sometimes why they came.", "Tonight we discuss things people forget in bars: gloves, names, and occasionally why they came.")
            },
            {
                id: "radio.news.955", frequency: "95.5", category: "NACHRICHTEN",
                title: "Stadtnachrichten zur vollen Stunde",
                line: line("radio.news.955.line", "Die Linie 3 fährt wieder planmäßig. Das Bürgeramt bittet darum, Formulare nicht persönlich zu nehmen.", "Die Bahn fährt normal. Das Bürgeramt warnt vor Formularen.", "Bahn normal. Formulare unfreundlich.", "Linie 3 is running normally. Please do not take the Formulare personally.", "Line 3 is running normally again. The municipal office asks citizens not to take its forms personally.")
            },
            {
                id: "radio.report.986", frequency: "98.6", category: "LAGEBERICHT",
                title: "Amtlicher Nachtbericht",
                line: line("radio.report.986.line", "Keine ungewöhnlichen Vorkommnisse in der Nebelgasse. Diese Meldung wurde dreimal korrigiert und einmal angefleht.", "Der Bericht behauptet, dass nichts Seltsames passiert. Er wurde oft geändert.", "Alles normal, sagt der falsche Bericht.", "No unusual events in Nebelgasse. This report was corrected three times und begged once.", "No unusual incidents have occurred in Nebelgasse. This report has been corrected three times and begged once.")
            },
            {
                id: "radio.corrupt.1012", frequency: "101.2", category: "KORRUMPIERT", corrupted: true,
                title: "Signal ohne Sendemast",
                line: line("radio.corrupt.1012.line", "—hörst du— die Laterne kennt deinen Namen —nicht antworten— Tisch sieben ist seit Jahren leer—", "Ein beschädigtes Signal spricht direkt mit dir. Es warnt vor Tisch sieben.", "Signal kennt dich. Nicht antworten.", "—can you hear— die Laterne knows your name —do not answer— table seven is empty—", "—can you hear me— the lantern knows your name —do not answer— table seven has been empty for years—")
            },
            {
                id: "radio.music.1039", frequency: "103.9", category: "MUSIK",
                title: "Nachtjazz und schlechte Entscheidungen",
                line: line("radio.music.1039.line", "Als Nächstes: ein Lied für alle, die nur auf einen Drink bleiben wollten.", "Jetzt kommt Musik für Menschen, die länger in der Bar bleiben.", "Musik. Gäste bleiben länger.", "Next: ein Lied for everyone who only wanted one Drink.", "Up next: a song for everyone who only intended to stay for one drink.")
            },
            {
                id: "radio.case01.1077", frequency: "107.7", category: "UNBESTÄTIGT",
                title: "Zeitmeldung ohne Absender",
                requiresEvidence: "shadow",
                line: line("radio.case01.1077.line", "Linie 8 meldet eine pünktliche Ankunft um 22:13. Dieselbe Bahn wird zur selben Zeit als vermisst geführt.", "Eine Bahn kommt um 22:13 an und gilt gleichzeitig als vermisst.", "Bahn da und weg. Gleiche Zeit.", "Line 8 reports an arrival at 22:13. Dieselbe Bahn is listed as missing at the same time.", "Line 8 reports an on-time arrival at 22:13. The same tram is listed as missing at that exact time.")
            }
        ],

        lostProperty: [
            {
                id: "lost.gloves.nebel", owner: "frau_nebel", harmless: true,
                title: "Graue Handschuhe",
                description: line("lost.gloves.nebel.desc", "Ein Paar graue Wollhandschuhe. Im rechten Handschuh steckt ein Fahrplan der Linie 8.", "Graue Handschuhe. Darin ist ein Fahrplan.", "Handschuhe. Fahrplan innen.", "A pair of graue gloves. In the right one is a timetable for Linie 8.", "A pair of gray wool gloves. A timetable for Line 8 is tucked inside the right glove.")
            },
            {
                id: "lost.key.future", owner: null, harmless: false,
                title: "Schlüssel ohne Zähne",
                description: line("lost.key.future.desc", "Ein glatter Messingschlüssel. Das Etikett nennt Nebelgasse 13, zweiter Hintereingang. Das Gebäude hat keinen zweiten Hintereingang.", "Ein Schlüssel nennt eine Tür, die es nicht gibt.", "Schlüssel. Falsche Tür.", "A smooth brass Schlüssel. The label names a second back entrance that does not exist.", "A smooth brass key. Its label names a second rear entrance at Nebelgasse 13. The building has no second rear entrance.")
            }
        ],

        uiTranslations: {
            "DIE LETZTE LATERNE // GEÖFFNET": ["Die Bar ist geöffnet.", "THE LAST LANTERN // OPEN"],
            "SCHICHT BEENDEN": ["Die aktuelle Nacht abschließen.", "END SHIFT"],
            "EINSTELLUNGEN": ["Optionen für Sprache, Bewegung und Ton.", "SETTINGS"],
            "NOTIZBUCH": ["Deine gespeicherten Wörter, Personen, Beweise und Akten.", "NOTEBOOK"],
            "SPRACHLINSE": ["Aktivieren, dann jeden Text anklicken.", "LANGUAGE LENS"],
            "ALTES RADIO": ["Ein Radio mit normalen und anomalen Sendern.", "OLD RADIO"],
            "GETRÄNKELABOR": ["Getränke und besondere Mischungen vorbereiten.", "DRINK LAB"],
            "FUNDBÜRO": ["Hier liegen vergessene Gegenstände.", "LOST PROPERTY"],
            "FALLTAFEL": ["Eine Übersicht über Hinweise und offene Fragen.", "CASE BOARD"],
            "ERMITTLUNGSTISCH": ["Akten vorbereiten und Außendienst beginnen.", "INVESTIGATION DESK"],
            "NEBELGASSE": ["Die Straße vor der Bar.", "FOG ALLEY"],
            "THEKE // GÄSTE BEDIENEN": ["Zur Theke gehen und mit einem Gast sprechen.", "COUNTER // SERVE GUESTS"],
            "Signal prüfen": ["Einen Radiosender einstellen.", "Check signal"],
            "Vorbestellen & mischen": ["Ein Getränk schon vor der Bestellung vorbereiten.", "Pre-mix and prepare"],
            "Zurückgelassene Dinge": ["Gegenstände, die Gäste vergessen haben.", "Things left behind"],
            "Offene Fäden": ["Noch ungelöste Teile eines Falls.", "Loose ends"],
            "Akten & Außendienst": ["Dokumente und Ermittlungen außerhalb der Bar.", "Files and fieldwork"],
            "Die Nacht wartet": ["Draußen können Ereignisse oder Aufgaben beginnen.", "The night is waiting"],
            "Deine Rolle": ["Was du in dieser Welt bist.", "Your role"],
            "Barkeeper · Privatdetektiv": ["Du bedienst Gäste und untersuchst Anomalien.", "Bartender · Private detective"],
            "Offene Akte": ["Ein Fall, der noch nicht abgeschlossen ist.", "Open case"],
            "Beweise": ["Gesicherte Beobachtungen und Gegenstände.", "Evidence"],
            "Gaststatus": ["Wer gerade in der Bar wartet.", "Guest status"],
            "ZURÜCK IN DEN RAUM": ["Die fokussierte Station verlassen.", "BACK TO THE ROOM"],
            "GETRÄNK ZUBEREITEN": ["Die Zutaten der Bestellung auswählen.", "PREPARE DRINK"],
            "DAS GLEICHE WIE LETZTES MAL": ["Die zuletzt gespeicherte Bestellung servieren.", "THE SAME AS LAST TIME"],
            "NÄCHSTEN GAST BEGRÜSSEN": ["Die nächste Person an die Theke holen.", "GREET NEXT GUEST"],
            "ERMITTLUNG FORTSETZEN": ["Zum aktiven Außendienst zurückkehren.", "CONTINUE INVESTIGATION"],
            "AKTE ANNEHMEN": ["Den Auftrag als offenen Fall speichern.", "ACCEPT CASE"],
            "DOKUMENTE VORBEREITEN": ["Das Aufnahmeformular und den Einsatzplan erstellen.", "PREPARE DOCUMENTS"],
            "AUSSENDIENST BEGINNEN": ["Die Bar verlassen und einen Ermittlungsort besuchen.", "START FIELDWORK"],
            "SENDUNG PROTOKOLLIEREN": ["Den Radiospruch im Notizbuch speichern.", "LOG BROADCAST"],
            "SERVIEREN": ["Das ausgewählte Getränk übergeben.", "SERVE"],
            "FÜR SPÄTER VORBEREITEN": ["Die Mischung für einen bekannten Gast bereithalten.", "PREPARE FOR LATER"]
        },

        locations: {
            bar: {
                id: "bar", title: "Die Letzte Laterne", weather: "INNEN // WARM // 21:26", scene: "scene-bar",
                lines: [line("case01.bar.waiting", "Frau Nebel wartet an der Theke. Ihr Getränk ist fast kalt, aber sie hält die Tasse noch immer mit beiden Händen.", "Frau Nebel wartet. Ihr Getränk wird kalt.", "Frau wartet. Tasse kalt.", "Frau Nebel wartet at the counter. Her drink is almost cold.", "Ms. Nebel is waiting at the counter. Her drink is nearly cold, but she still holds the cup in both hands.")]
            },
            apartment: {
                id: "apartment", title: "Mietshaus 4B", weather: "NEBELGASSE // REGEN // 22:04", scene: "scene-apartment",
                lines: [line("case01.apartment.intro", "An Jonas' Wohnungstür klebt grauer Staub. Er riecht nach nassem Papier und alten Uhren.", "Grauer Staub ist an der Tür. Er riecht nach nassem Papier und alten Uhren.", "Staub an Tür. Papier. Alte Uhren.", "Grauer Staub sticks to Jonas' door. It smells nach wet paper und old clocks.", "Gray dust clings to Jonas's apartment door. It smells of wet paper and old clocks.")],
                evidence: { id: "receipt", caseId: "case01", label: "KASSENBON // 22:13", reliability: "BESTÄTIGT", observation: "Der Bon nennt Kaffee, Salz und eine schwarze Kerze. Die Fluruhr zeigt seit gestern 22:05.", interpretation: "Jonas bereitete sich möglicherweise bewusst auf die fehlende Zeit vor." }
            },
            tram: {
                id: "tram", title: "Haltestelle West", weather: "LINIE 8 // KALTER WIND // 22:31", scene: "scene-tram",
                lines: [line("case01.tram.intro", "Die Überwachungskamera vermisst acht Minuten. Jonas geht fort; sein Schatten bleibt und wartet auf die nächste Bahn.", "Acht Minuten fehlen im Video. Jonas geht. Sein Schatten bleibt.", "Video fehlt. Jonas weg. Schatten bleibt.", "The camera is missing acht Minuten. Jonas leaves; sein Schatten stays.", "Eight minutes are missing from the footage. Jonas leaves; his shadow remains and waits for the next tram.")],
                evidence: { id: "shadow", caseId: "case01", label: "STANDBILD // SCHATTEN OHNE BESITZER", reliability: "VISUELL, ZEITSTEMPEL UNGEPRÜFT", observation: "Der Schatten hebt den Kopf drei Sekunden, bevor Jonas im Bild erscheint.", interpretation: "Der Schatten könnte Zeuge, Vorzeichen oder eine getrennte Person sein." }
            },
            office: {
                id: "office", title: "Amt für verlorene Zeit", weather: "UNTERGESCHOSS // KEINE FENSTER // 23:02", scene: "scene-office",
                lines: [line("case01.office.intro", "Hinter Formular A-13 liegt ein älterer Bericht. Darin wird die fehlende Zeit nicht als gestohlen, sondern als ausgeliehen bezeichnet.", "Ein Bericht sagt: Die Zeit wurde ausgeliehen, nicht gestohlen.", "Zeit geliehen. Nicht gestohlen.", "The report calls the missing time ausgeliehen, not stolen.", "An older report describes the missing time as borrowed rather than stolen.")],
                evidence: { id: "form", caseId: "case01", label: "FORMULAR A-13 // ABGELEHNTER ANTRAG", reliability: "OFFIZIELL, URHEBERSCHAFT UNKLAR", observation: "Jonas beantragte die Rückgabe von 4.672 'nutzlos verbrachten Minuten'. Etwas anderes unterschrieb die Ablehnung.", interpretation: "Die Akte behauptet eine Vereinbarung, belegt aber keine Zustimmung." }
            }
        },

        hypotheses: [
            { id: "clock_theft", label: "Eine Uhrenanomalie stiehlt zufällig Zeit.", requires: ["receipt"], contradictedBy: ["shadow", "form"] },
            { id: "borrowed_regret", label: "Bereute Zeit wurde übertragen; der Schatten protokolliert den Vorgang.", requires: ["receipt", "shadow", "form"], contradictedBy: [] },
            { id: "insufficient", label: "Die Beweise zeigen eine Übertragung, aber nicht zuverlässig, wer zugestimmt hat.", requires: ["shadow", "form"], contradictedBy: [] }
        ],

        endings: {
            official: { title: "OFFIZIELLE EINDÄMMUNG", note: "Sicher. Sauber. Nicht unbedingt freundlich.", text: "Das Amt versiegelt Wohnung 4B. Jonas bekommt seine Minuten zurück, aber nicht die Erinnerungen daran. Frau Nebel lässt das Trinkgeld liegen, als wäre es eine Beschwerde." },
            personal: { title: "DIE GEGENWART, HEISS SERVIERT", note: "Problem eingegrenzt. Neue Tasse dauerhaft reserviert.", text: "Du bringst Jonas in die Bar. Für jede bereute Minute erzählt er eine Sache, die darin trotzdem existierte. Der Nachzehrer wird kleiner, bis er in eine Espressotasse passt." },
            uncertain: { title: "WIDERSPRÜCHE GEMELDET", note: "Keine bequeme Gewissheit erfunden.", text: "Du meldest die Übertragung, verschweigst aber die unbewiesene Zustimmung. Das Amt muss die Akte offenlassen. Jonas erhält die Wahrheit zuerst; Frau Nebel erhält eine Kopie." }
        }
    };
}());
