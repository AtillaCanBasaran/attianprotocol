(function () {
    "use strict";

    const storageKey = "attian-anomaliezentrum-notebook-v3";
    const state = {
        guestStage: 0,
        activeCase: false,
        currentLocation: "bar",
        evidence: new Set(),
        deductionSolved: false,
        notebook: loadNotebook(),
        alchemy: new Set()
    };

    const els = {
        barHub: document.getElementById("barHub"),
        caseFile: document.getElementById("caseFile"),
        barMessage: document.getElementById("barMessage"),
        barActions: document.getElementById("barActions"),
        speakerRole: document.getElementById("speakerRole"),
        speakerName: document.getElementById("speakerName"),
        counterHint: document.getElementById("counterHint"),
        guestSilhouette: document.getElementById("guestSilhouette"),
        ledgerCase: document.getElementById("ledgerCase"),
        ledgerEvidence: document.getElementById("ledgerEvidence"),
        ledgerGuest: document.getElementById("ledgerGuest"),
        ledgerNote: document.getElementById("ledgerNote"),
        notebookCount: document.getElementById("notebookCount"),
        notebookDialog: document.getElementById("notebookDialog"),
        notebookList: document.getElementById("notebookList"),
        locationTitle: document.getElementById("locationTitle"),
        locationWeather: document.getElementById("locationWeather"),
        locationScene: document.getElementById("locationScene"),
        locationNarrative: document.getElementById("locationNarrative"),
        locationEvidence: document.getElementById("locationEvidence"),
        caseEvidenceCount: document.getElementById("caseEvidenceCount"),
        deductionDesk: document.getElementById("deductionDesk"),
        deductionOptions: document.getElementById("deductionOptions"),
        deductionFeedback: document.getElementById("deductionFeedback"),
        verdictDesk: document.getElementById("verdictDesk"),
        verdictOptions: document.getElementById("verdictOptions"),
        caseEnding: document.getElementById("caseEnding"),
        template: document.getElementById("translatedLineTemplate")
    };

    const glossary = {
        "akte": "case file", "alt": "old", "alten": "old", "amt": "office / authority", "angst": "fear",
        "anomalie": "anomaly", "anrufen": "to call", "antwort": "answer", "augen": "eyes", "außerhalb": "outside",
        "bar": "bar", "beifuß": "mugwort", "beweis": "evidence", "beweise": "evidence", "bitter": "bitter",
        "bleibt": "remains", "brauche": "need", "draußen": "outside", "dunkel": "dark", "acht": "eight",
        "etwas": "something", "fenster": "window", "form": "form", "formulare": "forms", "frau": "woman / Ms.",
        "gast": "guest", "grau": "gray", "grauer": "gray", "heißes": "hot", "hilfe": "help", "hinter": "behind",
        "ich": "I", "immer": "always", "jonas": "Jonas", "kaffee": "coffee", "keine": "no / none", "klebt": "sticks",
        "kommt": "comes", "laterne": "lantern", "licht": "light", "mann": "man", "minuten": "minutes",
        "müde": "tired", "nacht": "night", "nichts": "nothing", "ohne": "without", "polizei": "police",
        "radio": "radio", "regen": "rain", "salz": "salt", "schatten": "shadow", "schwarze": "black",
        "seit": "since", "später": "later", "staub": "dust", "steht": "stands", "stunde": "hour", "süßes": "sweet thing",
        "tasse": "cup", "theke": "bar counter", "tür": "door", "verloren": "lost", "verlorene": "lost",
        "vermisst": "missing", "wasser": "water", "warm": "warm", "warmen": "warm", "wartet": "waits",
        "wesen": "entity / being", "wohnung": "apartment", "wohnungstür": "apartment door", "wörter": "words",
        "zeit": "time", "zucker": "sugar", "zurück": "back", "zwischen": "between"
    };

    const locations = {
        bar: {
            title: "Die Letzte Laterne",
            weather: "INNEN // WARM // 21:26",
            scene: "scene-bar",
            lines: [{
                de: "Frau Nebel wartet an der Theke. Ihr Kaffee ist kalt geworden, aber sie hält die Tasse noch immer mit beiden Händen.",
                levels: [
                    "Frau Nebel wartet hier. Der Kaffee ist jetzt kalt. Sie hält die Tasse mit zwei Händen.",
                    "Eine Frau wartet. Kaffee kalt. Zwei Hände an der Tasse.",
                    "Frau Nebel is waiting at the bar. Her Kaffee is cold, but she still hält die Tasse with both hands.",
                    "Ms. Nebel is waiting at the counter. Her coffee has gone cold, but she is still holding the cup with both hands."
                ]
            }]
        },
        apartment: {
            title: "Mietshaus 4B",
            weather: "NEBELGASSE // REGEN // 22:04",
            scene: "scene-apartment",
            lines: [{
                de: "An Jonas' Wohnungstür klebt grauer Staub. Er riecht nach nassem Papier und alten Uhren.",
                levels: [
                    "Grauer Staub ist an der Tür. Der Staub riecht wie nasses Papier und alte Uhren.",
                    "Staub an Tür. Geruch: Papier nass, Uhren alt.",
                    "Grauer Staub sticks to Jonas' door. It smells nach wet paper und old clocks.",
                    "Gray dust clings to Jonas's apartment door. It smells of wet paper and old clocks."
                ]
            }],
            evidence: {
                id: "receipt",
                label: "KASSENBON // 22:13",
                text: "Der Bon nennt Kaffee, Salz und eine schwarze Kerze. Die Uhr im Flur zeigt seit gestern 22:05."
            }
        },
        tram: {
            title: "Haltestelle West",
            weather: "LINIE 8 // KALTER WIND // 22:31",
            scene: "scene-tram",
            lines: [{
                de: "Die Überwachungskamera vermisst acht Minuten. Jonas geht fort; sein Schatten bleibt und wartet auf die nächste Bahn.",
                levels: [
                    "Acht Minuten fehlen im Video. Jonas geht weg. Sein Schatten bleibt an der Haltestelle.",
                    "Video: acht Minuten weg. Jonas weg. Schatten bleibt.",
                    "The camera is missing acht Minuten. Jonas leaves; sein Schatten stays and waits for the next tram.",
                    "Eight minutes are missing from the security footage. Jonas leaves, but his shadow remains and waits for the next tram."
                ]
            }],
            evidence: {
                id: "shadow",
                label: "STANDBILD // SCHATTEN OHNE BESITZER",
                text: "Der Schatten hebt den Kopf drei Sekunden, bevor Jonas im Bild erscheint. Er ist nicht die Folge. Er ist der Zeuge."
            }
        },
        office: {
            title: "Amt für verlorene Zeit",
            weather: "UNTERGESCHOSS // KEINE FENSTER // 23:02",
            scene: "scene-office",
            lines: [{
                de: "Hinter Formular A-13 liegt ein älterer Bericht: Ein Nachzehrer ernährt sich von Minuten, die Menschen bereuen.",
                levels: [
                    "Ein alter Bericht liegt hinter dem Formular. Ein Nachzehrer isst Zeit, die Menschen bereuen.",
                    "Alter Bericht: Wesen isst bereute Minuten.",
                    "Behind Formular A-13 is an older report: a Nachzehrer feeds on Minuten that Menschen regret.",
                    "An older report is hidden behind Form A-13: a Nachzehrer feeds on minutes that people regret."
                ]
            }],
            evidence: {
                id: "form",
                label: "FORMULAR A-13 // ABGELEHNTER ANTRAG",
                text: "Jonas beantragte die Rückgabe von 4.672 'nutzlos verbrachten Minuten'. Das Amt lehnte ab. Etwas anderes unterschrieb."
            }
        }
    };

    const radioSignals = [
        "[ ROTER KANAL ] Die verlorene Stunde ist nicht leer. Sie kaut.",
        "[ ROTER KANAL ] Bitte ignorieren Sie das Klopfen im Wetterbericht.",
        "[ ROTER KANAL ] Linie 8 fährt heute durch eine Erinnerung. Fahrkarten bleiben gültig.",
        "[ ROTER KANAL ] Wenn dein Schatten zuerst nach Hause kommt, lass ihn nicht allein."
    ];

    const lostObjects = [
        "Ein Regenschirm, der nur drinnen nass wird. Am Griff steht: 'Nicht wieder öffnen.'",
        "Ein Schlüssel ohne Zähne. Er passt trotzdem in Türen, die man bereut.",
        "Drei Münzen aus einem Land, das behauptet, dich zu kennen.",
        "Ein Foto der leeren Bar. Hinter der Theke steht jemand mit deinem Gesicht."
    ];

    const streetEvents = [
        { text: "Vor der Tür steht ein Müllsack. Er hat noch keinen Namen. Bring ihn besser raus, bevor sich das ändert.", action: "MÜLL RAUSBRINGEN // REALE MINI-AUFGABE" },
        { text: "Ein Getränkeautomat lacht jeden Dienstag um 03:17. Keine Verletzten. Zwei beleidigte Hausmeister.", action: "GERÜCHT FÜR SPÄTER NOTIEREN" },
        { text: "Eine Frau sucht das Monster, das ungesagte Entschuldigungen frisst. Sie klingt nicht sicher, ob sie es retten oder töten will.", action: "FALLSKIZZE SICHERN" },
        { text: "Der Regen hat eine Brieftasche gebracht. Darin ist nur ein Zettel: 'Heute langsam machen.'", action: "ANWEISUNG WIDERWILLIG AKZEPTIEREN" }
    ];

    function loadNotebook() {
        try { return JSON.parse(localStorage.getItem(storageKey)) || []; }
        catch (error) { return []; }
    }

    function saveNotebook() {
        try { localStorage.setItem(storageKey, JSON.stringify(state.notebook)); }
        catch (error) { /* Session-only fallback. */ }
        renderNotebook();
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>'"]/g, (character) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
        })[character]);
    }

    function normalizeWord(word) {
        return word.toLocaleLowerCase("de-DE").replace(/^[^a-zäöüß]+|[^a-zäöüß]+$/gi, "");
    }

    function wordMarkup(sentence) {
        return sentence.split(/(\s+)/).map((token) => {
            if (/^\s+$/.test(token)) return token;
            const clean = normalizeWord(token);
            const gloss = glossary[clean];
            if (!gloss) return escapeHtml(token);
            return `<button type="button" class="gloss-word" data-word="${escapeHtml(clean)}" data-gloss="${escapeHtml(gloss)}">${escapeHtml(token)}</button>`;
        }).join("");
    }

    function makeLine(line) {
        const node = els.template.content.firstElementChild.cloneNode(true);
        const german = node.querySelector(".line-german");
        const gloss = node.querySelector(".word-gloss");
        const translation = node.querySelector(".line-translation");
        const translateButton = node.querySelector(".line-translate");
        const saveButton = node.querySelector(".line-save");
        let level = 0;

        german.innerHTML = wordMarkup(line.de);
        german.addEventListener("click", (event) => {
            const word = event.target.closest(".gloss-word");
            if (!word) return;
            german.querySelectorAll(".gloss-word").forEach((candidate) => candidate.classList.toggle("active", candidate === word));
            gloss.textContent = `${word.dataset.word} // ${word.dataset.gloss}`;
        });

        translateButton.addEventListener("click", () => {
            level = level === 4 ? 0 : level + 1;
            translateButton.textContent = `SPRACHHILFE ${level}/4`;
            translation.textContent = level ? line.levels[level - 1] : "";
            translation.classList.toggle("visible", level > 0);
        });

        saveButton.addEventListener("click", () => {
            addNotebook("SATZ", line.de);
            saveButton.textContent = "GESICHERT";
        });
        return node;
    }

    function renderLines(container, lines) {
        container.textContent = "";
        lines.forEach((line) => container.appendChild(makeLine(line)));
    }

    function addNotebook(type, text) {
        if (!state.notebook.some((item) => item.text === text)) {
            state.notebook.unshift({ type, text });
            saveNotebook();
        }
    }

    function renderNotebook() {
        els.notebookCount.textContent = state.notebook.length;
        els.notebookList.textContent = "";
        if (!state.notebook.length) {
            els.notebookList.innerHTML = "<p class=\"notebook-empty\">Noch nichts gesichert. Verdächtig ordentlich.</p>";
            return;
        }
        state.notebook.forEach((item) => {
            const article = document.createElement("article");
            article.innerHTML = `<span>${escapeHtml(item.type)}</span><p>${escapeHtml(item.text)}</p>`;
            els.notebookList.appendChild(article);
        });
    }

    function actionButton(label, callback, className) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        if (className) button.className = className;
        button.addEventListener("click", callback);
        return button;
    }

    function setBarMessage(role, name, line, actions) {
        els.speakerRole.textContent = role;
        els.speakerName.textContent = name;
        renderLines(els.barMessage, [line]);
        els.barActions.textContent = "";
        (actions || []).forEach((action) => els.barActions.appendChild(actionButton(action.label, action.run, action.className)));
    }

    function openGuest() {
        els.guestSilhouette.classList.add("visible");
        els.ledgerGuest.textContent = "Frau Nebel // durchnässt";
        els.counterHint.textContent = "Frau Nebel wartet auf eine Bestellung.";
        state.guestStage = 1;
        setBarMessage("GAST // 21:19", "Frau Nebel", {
            de: "Etwas Warmes, bitte. Mein Mieter verliert jede Nacht acht Minuten, und gestern kamen nur sieben zurück.",
            levels: [
                "Sie möchte ein warmes Getränk. Ihr Mieter verliert jede Nacht acht Minuten. Gestern kam eine Minute nicht zurück.",
                "Warmes Getränk. Mann verliert acht Minuten. Eine Minute bleibt weg.",
                "Something Warmes, please. My tenant loses acht Minuten every night, and yesterday only seven came back.",
                "Something warm, please. My tenant loses eight minutes every night, and yesterday only seven of them came back."
            ]
        }, [
            { label: "SCHWARZEN KAFFEE SERVIEREN", run: () => serveGuest("Kaffee") },
            { label: "KRÄUTERTEE SERVIEREN", run: () => serveGuest("Tee") },
            { label: "ERST WASSER, DANN FRAGEN", run: () => serveGuest("Wasser") }
        ]);
    }

    function serveGuest(drink) {
        state.guestStage = 2;
        els.ledgerGuest.textContent = `Frau Nebel // ${drink}`;
        els.counterHint.textContent = "Ein Fall liegt zwischen zwei Tassen.";
        const response = drink === "Kaffee"
            ? "Schwarz. Gut. Jonas sagt, Kaffee hält ihn in der Gegenwart. Offenbar nicht fest genug."
            : drink === "Tee"
                ? "Der Geruch erinnert mich an früher. Jonas behauptet, Erinnerungen seien genau das Problem."
                : "Vernünftig. Das macht mich misstrauisch, aber nicht undankbar.";
        setBarMessage("GAST", "Frau Nebel", {
            de: `${response} Er wohnt in der Nebelgasse 4B. Sein Schatten kommt inzwischen später nach Hause als er.`,
            levels: [
                `${response} Jonas wohnt in Haus 4B. Sein Schatten kommt später als Jonas nach Hause.`,
                `Jonas: Haus 4B. Schatten kommt zu spät.`,
                `${response} He lives in Nebelgasse 4B. Sein Schatten now comes home later than he does.`,
                `${response} He lives at Nebelgasse 4B. His shadow has started coming home later than he does.`
            ]
        }, [
            { label: "DEN FALL ANNEHMEN", run: beginCase, className: "primary" },
            { label: "NOCH EINE FRAGE STELLEN", run: askGuest }
        ]);
    }

    function askGuest() {
        setBarMessage("GAST", "Frau Nebel", {
            de: "Er sagt, diese Minuten seien nutzlos gewesen. Aber niemand darf selbst entscheiden, welcher Teil seines Lebens Futter ist.",
            levels: [
                "Jonas glaubt, die verlorene Zeit war nutzlos. Frau Nebel sagt: Kein Teil eines Lebens ist einfach Futter.",
                "Jonas: Zeit nutzlos. Frau Nebel: Leben ist kein Futter.",
                "He says those Minuten were useless. But nobody gets to decide alone which part of a Leben becomes food.",
                "He says those minutes were useless. But no one gets to decide for themselves which part of a life may be used as food."
            ]
        }, [{ label: "DEN FALL ANNEHMEN", run: beginCase, className: "primary" }]);
    }

    function beginCase() {
        state.activeCase = true;
        els.ledgerCase.textContent = "Akte 01 // Verlorene Stunde";
        els.ledgerNote.textContent = "Drei Orte. Drei Beweise. Danach eine Entscheidung, die niemand für dich unterschreibt.";
        els.barHub.hidden = true;
        els.caseFile.hidden = false;
        travel("bar");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function pauseCase() {
        els.caseFile.hidden = true;
        els.barHub.hidden = false;
        els.counterHint.textContent = "Die offene Akte wartet neben der Kasse.";
        setBarMessage("DIE BAR", "Kurze Rückkehr", {
            de: "Die Akte bleibt offen. Du kannst einen Gast bedienen, das Radio prüfen oder an der Theke wieder zur Ermittlung zurückkehren.",
            levels: [
                "Der Fall ist noch offen. Du kannst kurz in der Bar arbeiten und später weitermachen.",
                "Fall offen. Bar jetzt. Später weiter.",
                "Die Akte stays open. You can work in der Bar and return to the investigation später.",
                "The case remains open. You can work in the bar for a while and return to the investigation later."
            ]
        }, [{ label: "ERMITTLUNG FORTSETZEN", run: resumeCase, className: "primary" }]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function resumeCase() {
        els.barHub.hidden = true;
        els.caseFile.hidden = false;
        travel(state.currentLocation);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function travel(id) {
        state.currentLocation = id;
        const location = locations[id];
        els.locationTitle.textContent = location.title;
        els.locationWeather.textContent = location.weather;
        els.locationScene.className = `location-scene ${location.scene}`;
        els.locationScene.innerHTML = "<i></i><i></i><i></i>";
        renderLines(els.locationNarrative, location.lines);
        els.locationEvidence.textContent = "";
        document.querySelectorAll("[data-location]").forEach((button) => button.classList.toggle("active", button.dataset.location === id));

        if (location.evidence) renderEvidence(location.evidence);
        if (state.evidence.size === 3) showDeduction();
    }

    function renderEvidence(evidence) {
        const article = document.createElement("article");
        article.className = "evidence-card";
        const collected = state.evidence.has(evidence.id);
        article.innerHTML = `<span>${escapeHtml(evidence.label)}</span><p>${escapeHtml(evidence.text)}</p>`;
        article.appendChild(actionButton(collected ? "BEWEIS GESICHERT" : "BEWEIS SICHERN", () => collectEvidence(evidence), collected ? "collected" : ""));
        els.locationEvidence.appendChild(article);
    }

    function collectEvidence(evidence) {
        if (state.evidence.has(evidence.id)) return;
        state.evidence.add(evidence.id);
        addNotebook("BEWEIS", `${evidence.label}: ${evidence.text}`);
        updateEvidence();
        travel(state.currentLocation);
    }

    function updateEvidence() {
        els.caseEvidenceCount.textContent = state.evidence.size;
        els.ledgerEvidence.textContent = state.evidence.size;
        if (state.evidence.size === 3) showDeduction();
    }

    function showDeduction() {
        if (state.deductionSolved) return;
        els.deductionDesk.hidden = false;
        els.deductionOptions.textContent = "";
        [
            { label: "Eine Uhrenanomalie stiehlt zufällig Zeit.", correct: false },
            { label: "Ein Nachzehrer frisst bereute Minuten; der Schatten protokolliert den Verlust.", correct: true },
            { label: "Jonas täuscht alles vor, um das Amt zu verklagen.", correct: false }
        ].forEach((option) => {
            els.deductionOptions.appendChild(actionButton(option.label, () => resolveDeduction(option.correct)));
        });
    }

    function resolveDeduction(correct) {
        if (!correct) {
            els.deductionFeedback.textContent = "Die Beweise widersprechen dieser Theorie. Der Schatten wartet bereits, bevor Jonas erscheint; Ursache und Zeuge sind nicht dasselbe.";
            return;
        }
        state.deductionSolved = true;
        els.deductionFeedback.textContent = "DEDUKTION BESTÄTIGT // Der Nachzehrer kann nicht nehmen, was Jonas bewusst als gelebte Zeit anerkennt.";
        els.deductionOptions.querySelectorAll("button").forEach((button) => { button.disabled = true; });
        showVerdict();
    }

    function showVerdict() {
        els.verdictDesk.hidden = false;
        els.verdictOptions.textContent = "";
        [
            { id: "official", label: "AMT FÜR ANOMALIESICHERHEIT RUFEN" },
            { id: "personal", label: "JONAS SELBST HELFEN" },
            { id: "sanctuary", label: "DEM WESEN ASYL IN DER BAR ANBIETEN" }
        ].forEach((verdict) => els.verdictOptions.appendChild(actionButton(verdict.label, () => resolveVerdict(verdict.id))));
    }

    function resolveVerdict(id) {
        const endings = {
            official: {
                title: "OFFIZIELLE EINDÄMMUNG",
                text: "Das Amt versiegelt Wohnung 4B. Jonas bekommt seine Minuten zurück, aber nicht die Erinnerungen daran. Frau Nebel bezahlt den Kaffee und lässt das Trinkgeld liegen, als wäre es eine Beschwerde.",
                note: "Sicher. Sauber. Nicht unbedingt freundlich."
            },
            personal: {
                title: "DIE GEGENWART, HEISS SERVIERT",
                text: "Du bringst Jonas in die Bar. Für jede bereute Minute erzählt er eine Sache, die darin trotzdem existierte. Der Nachzehrer wird kleiner, bis er in eine Espressotasse passt. Er bekommt Hausverbot vor Mitternacht.",
                note: "Problem gelöst. Neue Tasse dauerhaft reserviert."
            },
            sanctuary: {
                title: "EIN PLATZ HINTER DER LETZTEN LATERNE",
                text: "Der Nachzehrer zieht in die alte Uhr über der Theke. Er frisst nur noch die Minuten, in denen Gäste auf eine Nachricht starren, die niemals kommt. Die Bar verliert seitdem keine Zeit mehr. Nur gelegentlich einen Dienstag.",
                note: "Anomalie normalisiert. Dienstag unter Beobachtung."
            }
        };
        const ending = endings[id];
        els.verdictOptions.querySelectorAll("button").forEach((button) => { button.disabled = true; });
        els.caseEnding.hidden = false;
        els.caseEnding.innerHTML = `<span>${escapeHtml(ending.title)}</span><h3>${escapeHtml(ending.note)}</h3><p>${escapeHtml(ending.text)}</p>`;
        els.caseEnding.appendChild(actionButton("ZURÜCK IN DIE LETZTE LATERNE", returnToBar));
        addNotebook("URTEIL", `${ending.title}: ${ending.note}`);
    }

    function returnToBar() {
        state.activeCase = false;
        els.caseFile.hidden = true;
        els.barHub.hidden = false;
        els.ledgerGuest.textContent = "Frau Nebel // gegangen";
        els.counterHint.textContent = "Die nächste Geschichte bestellt bereits.";
        setBarMessage("DIE BAR", "Nach der Akte", {
            de: "Die Tür fällt ins Schloss. Das Licht über der Theke bleibt warm. Draußen wartet schon die nächste seltsame Sache.",
            levels: [
                "Die Tür schließt. In der Bar bleibt es warm. Draußen wartet ein neuer Fall.",
                "Tür zu. Bar warm. Neuer Fall draußen.",
                "The Tür closes. The Licht above the bar stays warm. Outside, the next strange thing is already waiting.",
                "The door closes. The light above the counter remains warm. Outside, the next strange thing is already waiting."
            ]
        }, [{ label: "EIN ZUFÄLLIGES EREIGNIS ZULASSEN", run: showStreetEvent }]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showRadio() {
        const signal = radioSignals[Math.floor(Math.random() * radioSignals.length)];
        setBarMessage("ROTER KANAL", "Radio R-08", {
            de: signal,
            levels: [signal.replace("[ ROTER KANAL ] ", "Das Radio sagt: "), "Das Radio warnt dich.", `The Radio sagt: ${signal.replace("[ ROTER KANAL ] ", "")}`, signal.replace("[ ROTER KANAL ] ", "The red channel says: ")]
        }, [{ label: "SIGNAL IM NOTIZBUCH SICHERN", run: () => addNotebook("ROTER KANAL", signal) }]);
    }

    function showLostObject() {
        const object = lostObjects[Math.floor(Math.random() * lostObjects.length)];
        setBarMessage("FUNDBÜRO", "Schrank ohne Schlüssel", {
            de: object,
            levels: [object, "Ein seltsames Ding wurde in der Bar vergessen.", `A strange Gegenstand was left in der Bar: ${object}`, `Lost property record: ${object}`]
        }, [{ label: "OBJEKT KATALOGISIEREN", run: () => addNotebook("FUNDSTÜCK", object) }]);
    }

    function showStreetEvent() {
        const event = streetEvents[Math.floor(Math.random() * streetEvents.length)];
        setBarMessage("VOR DER TÜR", "Nebelgasse", {
            de: event.text,
            levels: [event.text, "Draußen ist eine kleine Aufgabe oder ein neuer Fall.", `Outside wartet a small task: ${event.text}`, event.text]
        }, [{ label: event.action, run: () => addNotebook("NACHTEREIGNIS", event.text) }]);
    }

    function openAlchemy() {
        state.alchemy.clear();
        setBarMessage("ALCHEMIE-REGAL", "Bestellung ohne Absender", {
            de: "Ich brauche etwas Warmes, etwas Bitteres und nichts Süßes.",
            levels: ["Das Getränk muss warm und bitter sein. Kein Zucker.", "Warm. Bitter. Kein Zucker.", "I need etwas Warmes, etwas Bitteres, und no sweet thing.", "I need something warm, something bitter, and nothing sweet."]
        }, [
            { label: "HEISSES WASSER", run: () => toggleIngredient("Heißes Wasser") },
            { label: "BEIFUSS", run: () => toggleIngredient("Beifuß") },
            { label: "ZUCKER", run: () => toggleIngredient("Zucker") },
            { label: "KAFFEE", run: () => toggleIngredient("Kaffee") },
            { label: "MISCHUNG PRÜFEN", run: checkAlchemy, className: "primary" }
        ]);
    }

    function toggleIngredient(name) {
        if (state.alchemy.has(name)) state.alchemy.delete(name); else state.alchemy.add(name);
        Array.from(els.barActions.querySelectorAll("button")).forEach((button) => {
            button.classList.toggle("selected", state.alchemy.has(button.textContent.replace("BEIFUSS", "Beifuß").replace("HEISSES WASSER", "Heißes Wasser").replace("ZUCKER", "Zucker").replace("KAFFEE", "Kaffee")));
        });
    }

    function checkAlchemy() {
        const correct = state.alchemy.size === 2 && state.alchemy.has("Heißes Wasser") && state.alchemy.has("Beifuß");
        if (correct) {
            addNotebook("VOKABULAR", "warm = warm · bitter = bitter · Beifuß = mugwort · ohne Zucker = without sugar");
            setBarMessage("ALCHEMIE-REGAL", "Die fertige Tasse", {
                de: "Die Mischung wird silbergrau. Für einen Moment erinnerst du dich an ein deutsches Wort, das du nie gelernt hast.",
                levels: ["Das Getränk wird grau. Du erinnerst dich plötzlich an ein neues deutsches Wort.", "Getränk grau. Neues Wort im Kopf.", "The mixture turns silbergrau. For a moment you remember a deutsches Wort you never learned.", "The mixture turns silver-gray. For a moment, you remember a German word you never learned."]
            }, [{ label: "VOKABULAR SICHERN", run: () => addNotebook("REZEPT", "Heißes Wasser + Beifuß // warm, bitter, ohne Zucker") }]);
        } else {
            setBarMessage("ALCHEMIE-REGAL", "Fehlversuch", {
                de: "Die Tasse seufzt. Warm und bitter war richtig; Zucker war ausdrücklich nicht eingeladen.",
                levels: ["Die Tasse ist unzufrieden. Warm und bitter sind richtig. Zucker ist falsch.", "Warm gut. Bitter gut. Zucker nein.", "The Tasse sighs. Warm und bitter were right; Zucker was not invited.", "The cup sighs. Warm and bitter were correct; sugar was explicitly not invited."]
            }, [{ label: "NEU MISCHEN", run: openAlchemy }]);
        }
    }

    document.querySelectorAll("[data-bar-action]").forEach((button) => {
        button.addEventListener("click", () => {
            const action = button.dataset.barAction;
            if (action === "counter") state.activeCase ? resumeCase() : state.guestStage ? showStreetEvent() : openGuest();
            if (action === "radio") showRadio();
            if (action === "alchemy") openAlchemy();
            if (action === "lost") showLostObject();
            if (action === "door") showStreetEvent();
        });
    });

    document.querySelectorAll("[data-location]").forEach((button) => button.addEventListener("click", () => travel(button.dataset.location)));
    document.getElementById("returnToBar").addEventListener("click", pauseCase);
    document.getElementById("openNotebook").addEventListener("click", () => els.notebookDialog.showModal());

    renderNotebook();
    setBarMessage("DIE BAR", "Nachtschicht", {
        de: "Der Regen klopft an die Scheiben. Das Radio flüstert. Vor der Tür wartet jemand, der seine Geschichte noch nicht erzählt hat.",
        levels: [
            "Es regnet. Das Radio ist leise. Eine Person wartet vor der Tür und hat eine Geschichte.",
            "Regen. Radio. Person wartet draußen.",
            "Der Regen knocks on the windows. The Radio whispers. Someone waits outside with eine Geschichte.",
            "Rain taps against the windows. The radio whispers. Someone is waiting outside with a story they have not told yet."
        ]
    }, [{ label: "DIE TÜR ÖFFNEN", run: openGuest, className: "primary" }]);
}());
