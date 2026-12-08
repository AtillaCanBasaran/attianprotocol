(function () {
    "use strict";

    const STORAGE_KEY = "attian-anomaliezentrum-save-v1";
    const LEGACY_NOTEBOOK_KEY = "attian-anomaliezentrum-notebook-v3";
    const VERSION = 2;

    function freshState() {
        return {
            version: VERSION,
            settings: { assistance: "standard", reducedMotion: false, muted: true, languageLens: false },
            shift: { number: 1, time: "21:13", currentLocation: "bar", activeScene: "intro", customerIndex: 0 },
            characters: {
                frau_nebel: { met: false, visits: 0, relationship: 0, preferenceKnown: false, lastDrink: null, memoryAcknowledged: false },
                emil_krauss: { met: false, visits: 0, relationship: 0, preferenceKnown: false, lastDrink: null },
                mara_kraehe: { met: false, visits: 0, relationship: 0, preferenceKnown: false, lastDrink: null },
                rudi: { met: false, visits: 0, relationship: 0, preferenceKnown: false, lastDrink: null },
                herr_voss: { met: false, visits: 0, relationship: 0, preferenceKnown: false, lastDrink: null }
            },
            drinks: { servedOrders: [], preparedOrders: [] },
            investigations: {
                case01: { status: "unopened", documents: [], evidence: [], examined: [], hypothesis: null, verdict: null },
                case02: { status: "unopened", documents: [], evidence: [], examined: [], hypothesis: null, verdict: null }
            },
            notebook: { vocabulary: [], people: [], evidence: [], cases: [], notes: [] },
            radio: { frequency: "88.4", discovered: [], tuneCount: 0 },
            lostProperty: { examined: [], catalogued: [], returned: [] },
            alchemy: { discoveredRecipes: [] },
            worldFlags: { caseClipping: false, nebelGloves: false }
        };
    }

    function isObject(value) {
        return Boolean(value) && typeof value === "object" && !Array.isArray(value);
    }

    function copy(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function stringArray(value) {
        return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
    }

    function recordArray(value) {
        return Array.isArray(value) ? value.filter(isObject) : [];
    }

    function hydrate(raw) {
        const base = freshState();
        if (!isObject(raw)) return base;

        const settings = isObject(raw.settings) ? raw.settings : {};
        if (["standard", "assisted", "unassisted"].includes(settings.assistance)) base.settings.assistance = settings.assistance;
        base.settings.reducedMotion = Boolean(settings.reducedMotion);
        base.settings.muted = settings.muted !== false;
        base.settings.languageLens = Boolean(settings.languageLens);

        const shift = isObject(raw.shift) ? raw.shift : {};
        base.shift.number = Number.isInteger(shift.number) && shift.number > 0 ? shift.number : 1;
        base.shift.time = typeof shift.time === "string" ? shift.time : base.shift.time;
        base.shift.currentLocation = typeof shift.currentLocation === "string" ? shift.currentLocation : "bar";
        base.shift.activeScene = typeof shift.activeScene === "string" ? shift.activeScene : "intro";
        base.shift.customerIndex = Number.isInteger(shift.customerIndex) && shift.customerIndex >= 0 ? shift.customerIndex : 0;

        Object.keys(base.characters).forEach((id) => {
            const source = isObject(raw.characters) && isObject(raw.characters[id]) ? raw.characters[id] : {};
            base.characters[id] = Object.assign(base.characters[id], {
                met: Boolean(source.met),
                visits: Number.isInteger(source.visits) && source.visits >= 0 ? source.visits : 0,
                relationship: Number.isInteger(source.relationship) ? source.relationship : 0,
                preferenceKnown: Boolean(source.preferenceKnown),
                lastDrink: isObject(source.lastDrink) ? Object.assign({ spirit: "none", mixer: "none" }, source.lastDrink) : null
            });
            if (id === "frau_nebel") base.characters[id].memoryAcknowledged = Boolean(source.memoryAcknowledged);
        });

        base.drinks.servedOrders = recordArray(raw.drinks && raw.drinks.servedOrders);
        base.drinks.preparedOrders = recordArray(raw.drinks && raw.drinks.preparedOrders);
        Object.keys(base.investigations).forEach((caseId) => {
            const source = isObject(raw.investigations) && isObject(raw.investigations[caseId]) ? raw.investigations[caseId] : {};
            if (["unopened", "open", "resolved"].includes(source.status)) base.investigations[caseId].status = source.status;
            base.investigations[caseId].documents = stringArray(source.documents);
            base.investigations[caseId].evidence = stringArray(source.evidence);
            base.investigations[caseId].examined = stringArray(source.examined);
            base.investigations[caseId].hypothesis = typeof source.hypothesis === "string" ? source.hypothesis : null;
            base.investigations[caseId].verdict = typeof source.verdict === "string" ? source.verdict : null;
        });

        Object.keys(base.notebook).forEach((section) => {
            base.notebook[section] = recordArray(raw.notebook && raw.notebook[section]);
        });
        base.radio.frequency = typeof raw.radio?.frequency === "string" ? raw.radio.frequency : "88.4";
        base.radio.discovered = stringArray(raw.radio && raw.radio.discovered);
        base.radio.tuneCount = Number.isInteger(raw.radio && raw.radio.tuneCount) ? raw.radio.tuneCount : 0;
        Object.keys(base.lostProperty).forEach((key) => {
            base.lostProperty[key] = stringArray(raw.lostProperty && raw.lostProperty[key]);
        });
        base.alchemy.discoveredRecipes = stringArray(raw.alchemy && raw.alchemy.discoveredRecipes);
        base.worldFlags.caseClipping = Boolean(raw.worldFlags && raw.worldFlags.caseClipping);
        base.worldFlags.nebelGloves = Boolean(raw.worldFlags && raw.worldFlags.nebelGloves);
        return base;
    }

    function migrateLegacy(state) {
        if (state.notebook.notes.length || state.notebook.evidence.length) return state;
        try {
            const legacy = JSON.parse(localStorage.getItem(LEGACY_NOTEBOOK_KEY));
            if (!Array.isArray(legacy)) return state;
            legacy.filter(isObject).forEach((item, index) => {
                const entry = { id: `legacy-${index}`, label: String(item.type || "NOTIZ"), text: String(item.text || "") };
                if (/BEWEIS/i.test(entry.label)) state.notebook.evidence.push(entry);
                else state.notebook.notes.push(entry);
            });
        } catch (error) { /* A damaged legacy save is ignored. */ }
        return state;
    }

    function load() {
        try {
            return migrateLegacy(hydrate(JSON.parse(localStorage.getItem(STORAGE_KEY))));
        } catch (error) {
            return migrateLegacy(freshState());
        }
    }

    let current = load();
    const listeners = new Set();

    function persist() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); }
        catch (error) { /* The game remains playable for this session. */ }
    }

    function update(mutator) {
        mutator(current);
        current.version = VERSION;
        persist();
        listeners.forEach((listener) => listener(current));
        return current;
    }

    function addUnique(list, entry, identity) {
        const key = identity || "id";
        if (!list.some((item) => item && item[key] === entry[key])) list.unshift(entry);
    }

    window.AnomaliezentrumState = {
        key: STORAGE_KEY,
        get: () => current,
        snapshot: () => copy(current),
        update,
        addUnique,
        subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
        reset() { current = freshState(); persist(); listeners.forEach((listener) => listener(current)); return current; }
    };
}());
