let selectedCategory = '';

function randomInteger(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function weightedChoice(items) {
    const total = items.reduce((sum, item) => sum + Math.max(0, Number(item.weight || item.вес_появления || 1)), 0);
    if (!total) return null;
    let roll = Math.random() * total;
    for (const item of items) {
        roll -= Math.max(0, Number(item.weight || item.вес_появления || 1));
        if (roll <= 0) return item;
    }
    return items[items.length - 1];
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function uniqueSorted(values) {
    return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'ru'));
}

function createFilters() {
    const biomes = uniqueSorted(wildlifeState.creatures.flatMap(creature => creature.biomes));
    const dangers = uniqueSorted(wildlifeState.creatures.map(creature => creature.опасность));
    const categories = uniqueSorted(wildlifeState.creatures.map(creature => creature.категория));
    const biomeSelect = document.querySelector('#biome-filter');
    const dangerSelect = document.querySelector('#danger-filter');
    const categoryContainer = document.querySelector('#category-filters');

    biomeSelect.insertAdjacentHTML('beforeend', biomes.map(value =>
        `<option>${escapeHtml(value)}</option>`).join(''));
    dangerSelect.insertAdjacentHTML('beforeend', dangers.map(value =>
        `<option>${escapeHtml(value)}</option>`).join(''));
    categoryContainer.insertAdjacentHTML('beforeend', categories.map(value =>
        `<button class="wildlife-filter" type="button" data-category="${escapeHtml(value)}">${escapeHtml(value)}</button>`).join(''));

    categoryContainer.addEventListener('click', event => {
        const button = event.target.closest('[data-category]');
        if (!button) return;
        selectedCategory = button.dataset.category;
        categoryContainer.querySelectorAll('.wildlife-filter').forEach(item =>
            item.classList.toggle('active', item === button));
        if (document.querySelectorAll('.creature-card').length) renderFilteredCards();
    });
}

function matchesFilters(creature) {
    const biome = document.querySelector('#biome-filter').value;
    const time = document.querySelector('#time-filter').value;
    const danger = document.querySelector('#danger-filter').value;
    const query = document.querySelector('#creature-search').value.trim().toLowerCase();
    const searchText = [creature.название, creature.категория, ...creature.tags].join(' ').toLowerCase();
    return (!biome || creature.biomes.includes(biome)) &&
        (!time || creature.время_суток === time || creature.время_суток === 'Любое') &&
        (!danger || creature.опасность === danger) &&
        (!selectedCategory || creature.категория === selectedCategory) &&
        (!query || searchText.includes(query));
}

function createInstance(creature) {
    const hp = randomInteger(Number(creature.оз_мин), Number(creature.оз_макс));
    return {
        creature,
        hp,
        maxHp: hp,
        uid: `${creature.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`
    };
}

function listMarkup(items, formatter) {
    return items.length ? `<ul>${items.map(item => `<li>${formatter(item)}</li>`).join('')}</ul>` : '<p>Нет</p>';
}

function creatureCardMarkup(instance) {
    const creature = instance.creature;
    const attacks = wildlifeState.attacks.get(creature.id) || [];
    const loot = wildlifeState.loot.get(creature.id) || [];
    const stats = [
        ['ОЗ', `${instance.hp}/${instance.maxHp}`],
        ['ОБ', creature.об],
        ['Уворот', creature.уворот],
        ['Инициатива', creature.инициатива],
        ['Действий', creature.действий],
        ['Скорость', `${creature.скорость_м} м`],
        ['СИЛ', creature.сила],
        ['ЛОВ', creature.ловкость],
        ['ИНТ', creature.интеллект],
        ['ВЫН', creature.выносливость],
        ['ХАР', creature.харизма],
        ['МУД', creature.мудрость],
        ['УДЧ', creature.удача]
    ];

    return `
        <article class="creature-card" data-uid="${instance.uid}" data-category="${escapeHtml(creature.категория)}" data-search="${escapeHtml([creature.название, ...creature.tags].join(' ').toLowerCase())}">
            <div class="creature-card__title">
                <div>
                    <h2>${escapeHtml(creature.название)}</h2>
                    <p>${escapeHtml(creature.описание)}</p>
                </div>
                <strong>${escapeHtml(creature.опасность)}</strong>
            </div>
            <div class="creature-card__badges">
                ${[creature.категория, creature.размер, creature.поведение, creature.время_суток, creature.тип_защиты].filter(Boolean).map(value =>
                    `<span class="badge">${escapeHtml(value)}</span>`).join('')}
            </div>
            <p><strong>Биомы:</strong> ${escapeHtml(creature.biomes.join(', '))}</p>
            <p><strong>Способности:</strong> ${escapeHtml(creature.способности || 'Нет')}</p>
            <div class="creature-stats">
                ${stats.map(([label, value]) => `<div class="stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}
            </div>
            <section class="creature-section">
                <h3>Навыки</h3>
                <p>${creature.skills.map(skill => `${escapeHtml(skill.name)}: ${escapeHtml(skill.value)}`).join(' · ') || 'Нет'}</p>
            </section>
            <section class="creature-section">
                <h3>Атаки</h3>
                ${listMarkup(attacks, attack => `<strong>${escapeHtml(attack.название_атаки)}</strong>: ${escapeHtml(attack.урон_куб)}${attack.бонус_урона && attack.бонус_урона !== 'Нет' ? ` + ${escapeHtml(attack.бонус_урона)}` : ''}; ${escapeHtml(attack.дистанция_м)} м. ${escapeHtml(attack.спецэффект)}`)}
            </section>
            <section class="creature-section">
                <h3>Добыча</h3>
                ${listMarkup(loot, item => `${escapeHtml(item.предмет)} — ${escapeHtml(item.шанс_процент)}%, ${escapeHtml(item.кол_во_мин)}–${escapeHtml(item.кол_во_макс)} шт., КС ${escapeHtml(item.кс_добычи)} ${escapeHtml(item.навык_добычи)}, ${escapeHtml(item.цена_монеты)} монет`)}
            </section>
            <div class="creature-actions">
                <button type="button" data-reroll-hp>Перебросить ОЗ</button>
                <button type="button" data-remove-card>Убрать</button>
            </div>
        </article>`;
}

function renderInstances(instances) {
    const list = document.querySelector('#creature-list');
    list.innerHTML = instances.map(creatureCardMarkup).join('');
    document.querySelector('#encounter-count').textContent = `${instances.length} существ`;
    renderFilteredCards();
}

function renderFilteredCards() {
    const query = document.querySelector('#creature-search').value.trim().toLowerCase();
    document.querySelectorAll('.creature-card').forEach(card => {
        card.hidden = Boolean(
            (selectedCategory && card.dataset.category !== selectedCategory) ||
            (query && !card.dataset.search.includes(query))
        );
    });
}

function generateCreature() {
    const mode = document.querySelector('#generation-mode').value;
    const candidates = wildlifeState.creatures.filter(creature => {
        if (mode !== 'any') return matchesFilters(creature);
        const query = document.querySelector('#creature-search').value.trim().toLowerCase();
        const searchText = [creature.название, creature.категория, ...creature.tags].join(' ').toLowerCase();
        return (!selectedCategory || creature.категория === selectedCategory) &&
            (!query || searchText.includes(query));
    });
    if (!candidates.length) throw new Error('Под фильтры не попало ни одного существа.');
    const chosen = weightedChoice(candidates);
    document.querySelector('#wildlife-title').textContent = chosen.название;
    document.querySelector('#encounter-description').textContent =
        `${chosen.категория} · ${chosen.опасность} · ${chosen.biomes.join(', ')}`;
    renderInstances([createInstance(chosen)]);
}

function generateEncounter() {
    const biome = document.querySelector('#biome-filter').value;
    if (!biome) throw new Error('Для встречи выбери биом.');
    const time = document.querySelector('#time-filter').value;
    const danger = document.querySelector('#danger-filter').value;
    const candidates = wildlifeState.biomeEntries.filter(entry =>
        entry.биом === biome &&
        (!time || entry.время_суток === time || entry.время_суток === 'Любое') &&
        (!danger || entry.опасность_зоны === danger)
    );
    if (!candidates.length) throw new Error('Для выбранного биома, времени и опасности нет записи.');

    const entry = weightedChoice(candidates);
    const instances = [];
    if (entry.тип_записи === 'Встреча') {
        const encounter = wildlifeState.encounters.find(item => item.id_встречи === entry.целевой_id);
        if (!encounter) throw new Error('Связанная встреча не найдена.');
        encounter.composition.forEach(part => {
            const creature = wildlifeState.creatures.find(item => item.id === part.id);
            if (!creature) return;
            const count = randomInteger(part.min, part.max);
            for (let index = 0; index < count; index++) instances.push(createInstance(creature));
        });
        document.querySelector('#wildlife-title').textContent = encounter.название;
        document.querySelector('#encounter-description').textContent = encounter.тактика_и_описание;
    } else {
        const creature = wildlifeState.creatures.find(item => item.id === entry.целевой_id);
        if (!creature) throw new Error('Связанное существо не найдено.');
        instances.push(createInstance(creature));
        document.querySelector('#wildlife-title').textContent = creature.название;
        document.querySelector('#encounter-description').textContent =
            `${creature.поведение}. ${creature.описание}`;
    }
    renderInstances(instances);
}

function generateWildlife() {
    const status = document.querySelector('#wildlife-status');
    try {
        const mode = document.querySelector('#generation-mode').value;
        if (mode === 'biome') generateEncounter();
        else generateCreature();
        status.textContent = 'Готово. ОЗ и количество участников выбраны случайно.';
    } catch (error) {
        status.textContent = error.message;
    }
}

function handleCardAction(event) {
    const card = event.target.closest('.creature-card');
    if (!card) return;
    if (event.target.closest('[data-remove-card]')) {
        card.remove();
        document.querySelector('#encounter-count').textContent =
            `${document.querySelectorAll('.creature-card').length} существ`;
    }
    if (event.target.closest('[data-reroll-hp]')) {
        const title = card.querySelector('h2').textContent;
        const creature = wildlifeState.creatures.find(item => item.название === title);
        if (!creature) return;
        const stat = card.querySelector('.creature-stats .stat strong');
        const hp = randomInteger(Number(creature.оз_мин), Number(creature.оз_макс));
        stat.textContent = `${hp}/${hp}`;
    }
}

async function startWildlife() {
    const status = document.querySelector('#wildlife-status');
    try {
        await loadWildlifeData();
        createFilters();
        status.textContent = `Загружено: ${wildlifeState.creatures.length} существ, ${wildlifeState.encounters.length} встреч.`;
    } catch (error) {
        status.textContent = `Ошибка загрузки: ${error.message}`;
    }
}

document.querySelector('#generate-wildlife').addEventListener('click', generateWildlife);
document.querySelector('#clear-wildlife').addEventListener('click', () => {
    document.querySelector('#creature-list').replaceChildren();
    document.querySelector('#encounter-count').textContent = '';
    document.querySelector('#wildlife-title').textContent = 'Встреча';
    document.querySelector('#encounter-description').textContent = 'Выбери биом и время, затем сгенерируй встречу.';
});
document.querySelector('#creature-search').addEventListener('input', renderFilteredCards);
document.querySelector('#creature-list').addEventListener('click', handleCardAction);

startWildlife();
