(function () {
    "use strict";

    function line(id, de, en) { return { id, de, en }; }

    window.LanternCaseData = {
        schemaVersion: 2,
        npcs: {
            emil_hartmann: {
                id: "emil_hartmann", name: "Emil Hartmann", role: "Städtischer Wartungsarbeiter", relationship: "client",
                drink: { base: "coffee", spirit: "none", finish: "plain" },
                order: line("emil.order", "Einen schwarzen Kaffee. Stark. Ich muss Ihnen etwas über Pumpstation Sieben erzählen.", "A black coffee. Strong. I need to tell you something about Pumping Station Seven."),
                ordinary: line("emil.ordinary", "Die Stadt repariert Rohre erst, wenn sie einen Namen bekommen. Heute heißt eines davon Viktor.", "The city only repairs pipes after they are given a name. Today one of them is called Viktor.")
            },
            conductor: {
                id: "conductor", name: "Herr Kern", role: "Ehemaliger Zugführer · Stammgast", relationship: "regular",
                drink: { base: "tea", spirit: "rum", finish: "lemon" },
                order: line("kern.order", "Tee mit Rum und Zitrone. Gleis Null war heute wieder auf dem Fahrplan. Es existiert weiterhin nicht.", "Tea with rum and lemon. Platform Zero appeared on the timetable again today. It still does not exist."),
                ordinary: line("kern.ordinary", "Manche Züge kommen zu spät. Manche kommen aus einer Zeit, in der man sie nie gebaut hat.", "Some trains arrive late. Others arrive from a time in which they were never built.")
            },
            clara_weiss: {
                id: "clara_weiss", name: "Clara Weiss", role: "Architektin", relationship: "future client",
                drink: { base: "red wine", spirit: "none", finish: "plain" },
                order: line("clara.order", "Rotwein. Und Papier, falls Ihre Bar Gebäude akzeptiert, die zwei verschiedene Wahrheiten haben.", "Red wine. And paper, if your bar accepts buildings with two different truths."),
                ordinary: line("clara.ordinary", "Ein Grundriss ist ein Versprechen. Dieser hier lügt sehr höflich.", "A floor plan is a promise. This one lies very politely.")
            },
            otto: {
                id: "otto", name: "Otto", role: "Hafenfischer", relationship: "future client",
                drink: { base: "beer", spirit: "none", finish: "plain" },
                order: line("otto.order", "Ein Bier. Nichts aus dem Kanal. Was dort unten lebt, sammelt bereits genug von uns.", "A beer. Nothing from the canal. Whatever lives down there already collects enough of us."),
                ordinary: line("otto.ordinary", "Heute hatten die Krabben einen Ring. Morgen bauen sie vielleicht eine Antenne.", "Today the crabs had a ring. Tomorrow they may build an antenna.")
            }
        },

        cases: [
            {
                id: "pumpstation_dead", code: "AZ-01", title: "Die Toten der Pumpstation", englishTitle: "The Dead of the Pumping Station",
                category: "Kriminalfall · Infrastruktur", difficulty: "UNRUHIG", startNpc: "emil_hartmann", status: "playable",
                teaser: line("pump.teaser", "Ein Wartungsarbeiter verschwindet. Seine Zugangskarte arbeitet weiter.", "A maintenance worker disappears. His access card keeps working."),
                opening: [
                    line("pump.open.1", "Mein Kollege Viktor ist in Pumpstation Sieben verschwunden. Die Stadt sagt, ein Tier habe ihn geholt.", "My colleague Viktor disappeared in Pumping Station Seven. The city says an animal took him."),
                    line("pump.open.2", "Aber nach der Überschwemmung wurde seine Zugangskarte noch zweimal benutzt. Einmal im Archiv. Einmal im Büro meiner Chefin.", "But after the flooding, his access card was used twice. Once in the archive and once in my supervisor's office."),
                    line("pump.open.3", "Unter der Station leben blinde Wesen. Sie können Stimmen und Maschinengeräusche nachmachen. Die Stadt findet diese Erklärung sehr praktisch.", "Blind creatures live below the station. They can imitate voices and machinery. The city finds that explanation very convenient.")
                ],
                initialEvidence: ["employee_card"],
                locations: [
                    { id: "bar", name: "Die Letzte Laterne", kind: "interview", description: "Emil wartet auf Rückfragen.", interview: "emil" },
                    { id: "pumpstation", name: "Pumpstation 7", kind: "field", description: "Überflutete Maschinenhalle und Notrufsystem.", evidence: ["distress_recording", "pressure_log"] },
                    { id: "archive", name: "Stadtarchiv — Wartung", kind: "documents", description: "Dienstpläne, Beschaffung und Zugangsdaten.", evidence: ["maintenance_schedule", "payroll_records"] },
                    { id: "marta_office", name: "Büro von Marta Seidel", kind: "interview", description: "Leitung des Pumpwerksbetriebs.", interview: "marta" },
                    { id: "lea_flat", name: "Wohnung von Lea Brandt", kind: "interview", description: "Viktors Witwe besitzt seine privaten Nachrichten.", interview: "lea" }
                ],
                evidence: {
                    employee_card: { id: "employee_card", type: "object", source: "Emil Hartmann", title: "Viktors Zugangskarte", text: line("ev.card", "Die Karte wurde um 22:41 im Archiv und um 23:08 in Martas Büro benutzt. Die Station wurde um 22:17 geflutet.", "The card was used at 22:41 in the archive and 23:08 in Marta's office. The station was flooded at 22:17."), clue: "Viktor oder jemand mit seiner Karte bewegte sich nach der Flutung durch städtische Gebäude." },
                    distress_recording: { id: "distress_recording", type: "audio", source: "Notrufsystem P7", title: "Drei Notrufe", text: line("ev.audio", "Drei Rufe sagen denselben Satz. Der zweite enthält das Geräusch einer Pumpe, die zu diesem Zeitpunkt bereits ausgeschaltet war.", "Three calls repeat the same sentence. The second contains a pump that had already been switched off at that time."), clue: "Mindestens ein Notruf wurde von den Wesen reproduziert." },
                    pressure_log: { id: "pressure_log", type: "timeline", source: "Pumpstation 7", title: "Druckprotokoll", text: line("ev.pressure", "Der Wasserdruck steigt um 22:12. Die Evakuierung wird erst um 22:16 ausgelöst. Die Flutung beginnt um 22:17.", "Water pressure rises at 22:12. Evacuation is not triggered until 22:16. Flooding begins at 22:17."), clue: "Zwischen Warnung und Flutung blieben fünf Minuten." },
                    maintenance_schedule: { id: "maintenance_schedule", type: "document", source: "Stadtarchiv", title: "Manipulierter Dienstplan", text: line("ev.schedule", "Viktor steht allein im Plan. Eine ältere Version nennt Emil als zweiten Prüfer. Sein Name wurde am selben Abend entfernt.", "Viktor is alone on the schedule. An older version names Emil as the second inspector. His name was removed that evening."), clue: "Emil verschwieg seine geplante Beteiligung." },
                    payroll_records: { id: "payroll_records", type: "financial", source: "Stadtarchiv", title: "Falsche Lohnlisten", text: line("ev.payroll", "Emil und Viktor bestätigten Wartungsstunden, die nie gearbeitet wurden. Marta genehmigte die Zahlungen.", "Emil and Viktor confirmed maintenance hours that were never worked. Marta approved the payments."), clue: "Emil, Viktor und Marta waren in früheren Betrug verwickelt." },
                    marta_statement: { id: "marta_statement", type: "testimony", source: "Marta Seidel", title: "Martas Aussage", text: line("ev.marta", "Marta hörte Viktors Notruf um 22:15 und glaubte, er sei bereits am Ausgang. Sie ordnete die Flutung an.", "Marta heard Viktor's distress call at 22:15 and believed he was already at the exit. She ordered the flooding."), clue: "Marta traf die tödliche Entscheidung auf Grundlage eines unbestätigten Signals." },
                    lea_message: { id: "lea_message", type: "message", source: "Lea Brandt", title: "Viktors letzte Nachricht", text: line("ev.lea", "Um 22:13 schrieb Viktor: 'Emil ist nicht gekommen. Ich hole die Originalpläne. Wenn etwas passiert, prüf das Archiv.'", "At 22:13 Viktor wrote: 'Emil did not come. I am getting the original plans. If something happens, check the archive.'"), clue: "Viktor wusste vom Betrug und wollte Originalunterlagen sichern." },
                    safety_report: { id: "safety_report", type: "document", source: "Marta Seidel", title: "Korrigierter Sicherheitsbericht", text: line("ev.safety", "Der erste Bericht nennt eine verspätete Evakuierung. Die veröffentlichte Version ersetzt diesen Satz durch 'unvorhersehbarer Tierangriff'.", "The first report mentions a delayed evacuation. The published version replaces this with 'unforeseeable animal attack'."), clue: "Die Stadt änderte den Bericht, um Verantwortung zu verbergen." }
                },
                interviews: {
                    emil: {
                        npc: "emil_hartmann",
                        questions: [
                            { id: "emil_shift", prompt: line("q.emil.shift", "Warum waren Sie nicht mit Viktor in der Station?", "Why were you not with Viktor at the station?"), response: line("a.emil.shift", "Ich war nicht eingeteilt. Zumindest steht es jetzt so im Plan. Fragen Sie im Archiv nach der älteren Version.", "I was not scheduled. At least that is what the schedule says now. Ask the archive for the older version."), reveals: "maintenance_schedule" },
                            { id: "emil_card", prompt: line("q.emil.card", "Wer konnte Viktors Karte benutzen?", "Who could use Viktor's card?"), response: line("a.emil.card", "Jeder mit seinem PIN. Viktor, Marta und ich kannten ihn. Das war gegen die Regeln. Vieles dort war gegen die Regeln.", "Anyone with his PIN. Viktor, Marta and I knew it. That was against the rules. Many things there were."), reveals: null }
                        ]
                    },
                    marta: {
                        name: "Marta Seidel", role: "Betriebsleiterin",
                        questions: [
                            { id: "marta_flood", prompt: line("q.marta.flood", "Warum haben Sie die Station geflutet?", "Why did you flood the station?"), response: line("a.marta.flood", "Der Druck war kritisch. Ich hörte Viktors Signal am Ausgang. Ich dachte, er sei draußen. Wenn ich gewartet hätte, wäre das Viertel überflutet worden.", "Pressure was critical. I heard Viktor's signal at the exit. I thought he was outside. If I had waited, the district would have flooded."), reveals: "marta_statement" },
                            { id: "marta_report", prompt: line("q.marta.report", "Wer hat den Sicherheitsbericht geändert?", "Who changed the safety report?"), response: line("a.marta.report", "Die Rechtsabteilung. Ich habe unterschrieben. Das war feige, aber nicht dasselbe wie Mord.", "The legal department. I signed it. That was cowardly, but not the same as murder."), reveals: "safety_report" }
                        ]
                    },
                    lea: {
                        name: "Lea Brandt", role: "Viktors Witwe",
                        questions: [
                            { id: "lea_last", prompt: line("q.lea.last", "Was hat Viktor zuletzt geschrieben?", "What did Viktor write last?"), response: line("a.lea.last", "Er schrieb, Emil sei nicht gekommen. Viktor wollte Beweise aus der Station und dem Archiv holen. Er hatte Angst, aber nicht vor den Tieren.", "He wrote that Emil had not come. Viktor wanted evidence from the station and archive. He was afraid, but not of the animals."), reveals: "lea_message" },
                            { id: "lea_goal", prompt: line("q.lea.goal", "Was soll mit der Wahrheit passieren?", "What should happen to the truth?"), response: line("a.lea.goal", "Zuerst will ich wissen, wie er starb. Danach können Sie entscheiden, wie viel Gerechtigkeit die Stadt aushält.", "First I want to know how he died. Then you can decide how much justice the city can bear."), reveals: null }
                        ]
                    }
                },
                deduction: {
                    requiredEvidence: ["employee_card", "distress_recording", "pressure_log", "maintenance_schedule", "payroll_records", "marta_statement", "lea_message", "safety_report"],
                    links: [
                        { id: "signal_timeline", evidence: ["distress_recording", "pressure_log"], title: line("link.signal.title", "Das unmögliche Geräusch", "The impossible sound"), conclusion: line("link.signal.result", "Die zweite Aufnahme kann nicht vollständig echt sein: Sie enthält eine Pumpe, die laut Druckprotokoll schon ausgeschaltet war.", "The second recording cannot be entirely genuine: it contains a pump that the pressure log says was already switched off.") },
                        { id: "fraud_motive", evidence: ["maintenance_schedule", "payroll_records"], title: line("link.fraud.title", "Der entfernte Name", "The removed name"), conclusion: line("link.fraud.result", "Emils Name wurde nicht zufällig entfernt. Der manipulierte Plan verdeckt seine Verbindung zu den falschen Lohnlisten.", "Emil's name was not removed by accident. The altered schedule hides his connection to the false payroll records.") },
                        { id: "official_coverup", evidence: ["marta_statement", "safety_report"], title: line("link.cover.title", "Entscheidung und Vertuschung", "Decision and cover-up"), conclusion: line("link.cover.result", "Marta ordnete die Flutung nach einem ungeprüften Signal an. Der spätere Bericht ersetzt diese Entscheidung durch einen angeblichen Tierangriff.", "Marta ordered the flooding after an unverified signal. The later report replaces that decision with an alleged animal attack.") }
                    ],
                    report: {
                        minLength: 35,
                        prompt: line("report.prompt", "Schreiben Sie eine kurze Falltheorie auf Deutsch. Wer trägt Verantwortung, welche Rolle spielten die Wesen, und warum wurde der Bericht verändert?", "Write a short case theory in German. Who bears responsibility, what role did the creatures play, and why was the report changed?"),
                        guidance: line("report.guidance", "Zwei oder drei Sätze genügen. Wörter wie weil, aber, deshalb oder obwohl können Beziehungen zwischen den Beweisen zeigen.", "Two or three sentences are enough. Words such as because, but, therefore or although can show relationships between the evidence.")
                    },
                    questions: [
                        { id: "signal", prompt: line("ded.signal", "Welches Notsignal war unzuverlässig?", "Which distress signal was unreliable?"), options: [
                            { id: "all_real", label: line("ded.signal.real", "Alle drei Signale kamen wirklich von Viktor.", "All three were genuine calls from Viktor."), correct: false, feedback: line("ded.signal.real.feedback", "Die zweite Aufnahme enthält eine Pumpe, die bereits ausgeschaltet war.", "The second recording contains a pump that was already switched off.") },
                            { id: "second_copy", label: line("ded.signal.copy", "Die Wesen haben das zweite Signal nachgemacht.", "The second signal was reproduced by the creatures."), correct: true, feedback: line("ded.signal.copy.feedback", "Richtig. Das Maschinengeräusch konnte zu diesem Zeitpunkt nicht existieren.", "Correct. Its mechanical background could not have existed at that time.") },
                            { id: "all_creatures", label: line("ded.signal.creatures", "Alle Signale kamen von den Wesen.", "All calls were produced by the creatures."), correct: false, feedback: line("ded.signal.creatures.feedback", "Martas erstes Signal und Viktors private Nachricht zeigen unabhängig, dass er noch drinnen war.", "Marta's first call and Viktor's private message independently place him inside.") }
                        ]},
                        { id: "responsibility", prompt: line("ded.death", "Was erklärt Viktors Tod am besten?", "What best explains Viktor's death?"), options: [
                            { id: "animal_attack", label: line("ded.death.creatures", "Die Wesen haben ihn absichtlich gejagt.", "The creatures deliberately hunted him."), correct: false, feedback: line("ded.death.creatures.feedback", "Ihre Stimmen verwirrten die Rettung, aber kein Beweis zeigt einen absichtlichen Angriff.", "Their mimicry confused the response, but no evidence shows a deliberate attack.") },
                            { id: "flooding", label: line("ded.death.flood", "Marta flutete die Station nach einem ungeprüften Signal.", "Marta flooded the station after trusting an unverified signal."), correct: true, feedback: line("ded.death.flood.feedback", "Richtig. Die späte Evakuierung und das falsche Signal führten zu der tödlichen Entscheidung.", "Correct. The delayed evacuation and false signal created the fatal decision.") },
                            { id: "emil_murder", label: line("ded.death.emil", "Emil tötete Viktor und benutzte die Wesen als Tarnung.", "Emil personally killed Viktor and used the creatures as cover."), correct: false, feedback: line("ded.death.emil.feedback", "Emil log und betrog, aber die Chronologie setzt ihn nicht in die Station.", "Emil lied and committed fraud, but the timeline does not place him in the station.") }
                        ]},
                        { id: "coverup", prompt: line("ded.after", "Was geschah nach dem Vorfall?", "What happened after the incident?"), options: [
                            { id: "natural_report", label: line("ded.after.original", "Die Stadt veröffentlichte den ursprünglichen Bericht.", "The city published the original safety findings."), correct: false, feedback: line("ded.after.original.feedback", "Der ursprüngliche Bericht wurde ersetzt.", "The original report was replaced.") },
                            { id: "concealment", label: line("ded.after.cover", "Die Stadt änderte den Bericht, um Verantwortung zu verbergen.", "The municipality changed the report to conceal responsibility."), correct: true, feedback: line("ded.after.cover.feedback", "Richtig. Der endgültige Bericht macht aus der verspäteten Evakuierung einen Tierangriff.", "Correct. The final report converts delayed evacuation into an animal attack.") },
                            { id: "no_records", label: line("ded.after.none", "Keine offiziellen Dokumente haben überlebt.", "No official records survived."), correct: false, feedback: line("ded.after.none.feedback", "Beide Versionen existieren und widersprechen einander.", "Both versions survive and contradict one another.") }
                        ]}
                    ]
                },
                endings: [
                    { id: "expose_all", trust: -2, title: line("end.all.title", "Alle entlarven", "Expose everyone"), description: line("end.all.desc", "Veröffentlichen Sie den Betrug, den Flutungsbefehl und die städtische Vertuschung.", "Publish the fraud, flooding order and municipal cover-up."), consequence: line("end.all.result", "Lea erhält die vollständige Akte. Emil verliert seine Arbeit, wird aber später eine widerwillige Quelle. Marta wird angeklagt. Die Stadt kündigt ein Kontrollprogramm für die Wesen an.", "Lea receives the full record. Emil loses his job but later becomes a reluctant source. Marta faces prosecution. The city announces a creature-control program."), reaction: line("end.all.emil", "Sie haben alles veröffentlicht. Auch meinen Namen. Es war wahr, aber Wahrheit kann sehr ordentlich aussehen, wenn jemand anderes danach das Chaos aufräumt.", "You published everything. My name too. It was true, but truth can look very tidy when someone else has to clean up afterward.") },
                    { id: "protect_emil", trust: 3, title: line("end.emil.title", "Emil für seine Aussage schützen", "Protect Emil for testimony"), description: line("end.emil.desc", "Verschweigen Sie seinen Lohnbetrug im Austausch für Beweise gegen die Stadt.", "Hide his payroll fraud in exchange for evidence against the municipality."), consequence: line("end.emil.result", "Die Vertuschung bricht zusammen. Emil behält seinen Zugang und wird nützlich, aber Lea bemerkt den fehlenden Namen in Ihrem Bericht.", "The cover-up breaks. Emil keeps maintenance access and becomes useful, but Lea notices the missing name in your report."), reaction: line("end.emil.emil", "Sie haben mir eine zweite Chance gekauft. Nicht geschenkt — gekauft. Ich weiß, was sie kostet, und ich werde Ihnen die nächsten Wartungspläne bringen.", "You bought me a second chance. You did not give it to me—bought it. I know what it costs, and I will bring you the next maintenance plans.") },
                    { id: "private_to_lea", trust: 1, title: line("end.lea.title", "Lea die ganze Akte geben", "Give everything to Lea"), description: line("end.lea.desc", "Viktors Witwe entscheidet, was öffentlich wird.", "Let Viktor's widow decide what becomes public."), consequence: line("end.lea.result", "Lea hält die Anomalie geheim und beginnt ein Zivilverfahren. Marta tritt zurück. Die Wesen bleiben unter der Station.", "Lea keeps the anomaly secret and begins a civil case. Marta resigns. The creatures remain beneath the station."), reaction: line("end.lea.emil", "Lea hat nicht mit mir gesprochen. Das ist ihr Recht. Vielleicht ist Schweigen ehrlicher, wenn es der Person gehört, die am meisten verloren hat.", "Lea has not spoken to me. That is her right. Perhaps silence is more honest when it belongs to the person who lost the most.") },
                    { id: "publish_creatures", trust: -1, title: line("end.creatures.title", "Die Wesen veröffentlichen", "Publicise the creatures"), description: line("end.creatures.desc", "Veröffentlichen Sie zuerst die Aufnahmen und biologischen Beweise.", "Release the recordings and biological evidence before the political findings."), consequence: line("end.creatures.result", "Die Welt erfährt von den Stimmenimitatoren. Die Verantwortung für Viktor wird eine Fußnote, und Pumpstation Sieben füllt sich mit Forschern.", "The world learns about the mimics. Responsibility for Viktor becomes a footnote, and Pumping Station 7 fills with researchers."), reaction: line("end.creatures.emil", "Jetzt kennen alle die Wesen. Kaum jemand kennt Viktor. Die Forscher tragen weiße Helme und nennen das Fortschritt. Die Pumpen nennen weiterhin seinen Namen.", "Now everyone knows the creatures. Almost no one knows Viktor. The researchers wear white helmets and call it progress. The pumps still use his name.") }
                ],
                followupRadio: line("pump.radio.followup", "Pumpstation Sieben bleibt geschlossen. Die Stadt bestreitet, dass Notrufe aus dem Untergrund weiterhin den Namen Viktor benutzen.", "Pumping Station Seven remains closed. The city denies that distress calls underground continue using the name Viktor.")
            },
            { id: "medical_ward", code: "AZ-02", title: "Die Station ohne Krankenakten", englishTitle: "The Ward Without Medical Records", category: "Medizin · Vertrauen", difficulty: "INSTABIL", startNpc: "ruth", status: "catalogue", teaser: line("medical.teaser", "Zwei Betten übertragen Verletzungen. Ein verschwundener Patient schützt eine Liste von Spendern.", "Two beds transfer injuries. A missing patient is protecting a list of donors.") },
            { id: "second_number", code: "AZ-03", title: "Die zweite Hausnummer", englishTitle: "The Second House Number", category: "Architektur · Raum", difficulty: "VERSCHOBEN", startNpc: "clara_weiss", status: "catalogue", teaser: line("house.teaser", "Ein Gebäude besitzt zwei echte Grundrisse und Menschen, die nur in einem davon existieren.", "A building has two authentic floor plans and people who exist in only one of them.") },
            { id: "night_fishers", code: "AZ-04", title: "Die Nachtfischer", englishTitle: "The Night Fishers", category: "Biologie · Umwelt", difficulty: "TIEF", startNpc: "otto", status: "catalogue", teaser: line("fish.teaser", "Kanaltiere bauen aus Zähnen, Münzen und Industrieabfall einen funktionierenden Stromkreis.", "Canal creatures build a functioning electrical circuit from teeth, coins and industrial waste.") },
            { id: "witness_woman", code: "AZ-05", title: "Die Frau im Zeugenschutz", englishTitle: "The Woman in Witness Protection", category: "Identität · Erinnerung", difficulty: "UNZUVERLÄSSIG", startNpc: "husband", status: "catalogue", teaser: line("woman.teaser", "Eine Frau ist biologisch Marianne, erinnert sich aber an ein vollständig anderes Leben.", "A woman is biologically Marianne but remembers an entirely different life.") },
            { id: "strike", code: "AZ-06", title: "Der Streik der Unzuständigen", englishTitle: "The Strike of Those Not Responsible", category: "Bürokratie · Realität", difficulty: "AMTLICH", startNpc: "clerk", status: "catalogue", teaser: line("strike.teaser", "Veraltete Formulare verändern die Realität. Die Abteilung, die Fehler korrigiert, verschwindet im Streik.", "Obsolete forms alter reality. The department correcting errors disappears during a strike.") },
            { id: "platform_hound", code: "AZ-07", title: "Der Hund von Gleis Null", englishTitle: "The Hound of Platform Zero", category: "Transport · Überleben", difficulty: "ROT", startNpc: "conductor", status: "catalogue", teaser: line("hound.teaser", "Ein Wesen trennt den Schmerz eines Angriffs von den körperlichen Verletzungen.", "A creature separates the pain of an attack from its physical injuries.") }
        ]
    };
}());
