(function () {
    function populateCategories(spells, select) {
        const categories = [...new Set(spells.map(spell => spell['Категория']).filter(Boolean))]
        const previousValue = select.value
        select.replaceChildren(new Option('Все категории', ''))

        categories.forEach(category => select.add(new Option(category, category)))
        select.value = categories.includes(previousValue) ? previousValue : ''
    }

    function renderAspectFilters(spells, selectedAspect, container, onSelect) {
        function createButton(aspect, label) {
            const button = document.createElement('button')
            const isSelected = selectedAspect === aspect
            button.className = `magic-filter${isSelected ? ' active' : ''}`
            button.type = 'button'
            button.dataset.aspect = aspect
            button.textContent = label
            button.dataset.hint = aspect
                ? `Оставь в гримуаре только аспект «${aspect}».`
                : 'Сними фильтр аспектов и верни весь гримуар.'
            button.setAttribute('aria-pressed', String(isSelected))
            button.addEventListener('click', () => onSelect(aspect))
            return button
        }

        container.replaceChildren(createButton('', 'Все аспекты'))
        const aspects = [...new Set(spells.map(spell => spell['Аспект']).filter(Boolean))]
        aspects.forEach(aspect => container.append(createButton(aspect, aspect)))
    }

    function filterSpells(spells, query, category, aspect) {
        const normalizedQuery = query.trim().toLocaleLowerCase('ru')
        return spells.filter(spell => {
            const matchesAspect = !aspect || spell['Аспект'] === aspect
            const matchesCategory = !category || spell['Категория'] === category
            const matchesQuery = !normalizedQuery || Object.values(spell).some(value => value.toLocaleLowerCase('ru').includes(normalizedQuery))
            return matchesAspect && matchesCategory && matchesQuery
        })
    }

    window.magicApp = window.magicApp || {}
    window.magicApp.populateCategories = populateCategories
    window.magicApp.renderAspectFilters = renderAspectFilters
    window.magicApp.filterSpells = filterSpells
})()
