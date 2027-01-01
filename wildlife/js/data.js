const WILDLIFE_SHEET_ID = '175I3-JCrJSM4mNfPNevmV9cTdLtRF95Vv9R2EoPmuQY';

const wildlifeState = {
    creatures: [],
    attacks: new Map(),
    loot: new Map(),
    encounters: [],
    biomeEntries: []
};

function parseGoogleRows(table) {
    const columns = table.cols.map(column => column.label);
    return table.rows.map(row => Object.fromEntries(columns.map((column, index) => [
        column,
        row.c[index]?.v ?? ''
    ])));
}

async function loadWildlifeSheet(sheetName) {
    const url = `https://docs.google.com/spreadsheets/d/${WILDLIFE_SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${sheetName}: ${response.status}`);
    const text = await response.text();
    const payload = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    return parseGoogleRows(payload.table);
}

function splitList(value) {
    return String(value || '')
        .split(';')
        .map(item => item.trim())
        .filter(Boolean);
}

function parseNumberRange(value) {
    const match = String(value).match(/(\d+)\s*[-–]\s*(\d+)/);
    return match ? [Number(match[1]), Number(match[2])] : [1, 1];
}

function parsePairs(value) {
    return splitList(value).map(item => {
        const separator = item.lastIndexOf(':');
        return {
            name: item.slice(0, separator).trim(),
            value: item.slice(separator + 1).trim()
        };
    }).filter(item => item.name && item.value);
}

async function loadWildlifeData() {
    const [creatureRows, attackRows, lootRows, encounterRows, biomeRows] = await Promise.all([
        loadWildlifeSheet('Живность'),
        loadWildlifeSheet('Атаки'),
        loadWildlifeSheet('Добыча'),
        loadWildlifeSheet('Стаи и встречи'),
        loadWildlifeSheet('Биомы и таблицы')
    ]);

    wildlifeState.creatures = creatureRows
        .filter(row => String(row.активно).toUpperCase() !== 'FALSE')
        .map(row => ({
            ...row,
            biomes: splitList(row.биомы),
            skills: parsePairs(row.навыки),
            tags: splitList(row.теги)
        }));

    attackRows.forEach(row => {
        if (!wildlifeState.attacks.has(row.id_существа)) wildlifeState.attacks.set(row.id_существа, []);
        wildlifeState.attacks.get(row.id_существа).push(row);
    });

    lootRows.forEach(row => {
        if (!wildlifeState.loot.has(row.id_существа)) wildlifeState.loot.set(row.id_существа, []);
        wildlifeState.loot.get(row.id_существа).push(row);
    });

    wildlifeState.encounters = encounterRows
        .filter(row => String(row.активно).toUpperCase() !== 'FALSE')
        .map(row => ({
            ...row,
            biomes: splitList(row.биомы),
            composition: parsePairs(row.состав_коды).map(item => {
                const [min, max] = parseNumberRange(item.value);
                return { id: item.name, min, max };
            })
        }));

    wildlifeState.biomeEntries = biomeRows.map(row => ({
        ...row,
        weight: Number(row.вес) || 0
    }));
}
