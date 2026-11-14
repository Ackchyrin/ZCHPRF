(function () {
    const app = window.magicApp
    const refreshButton = document.querySelector('#refresh-spells')
    const statusElement = document.querySelector('#load-status')
    const searchInput = document.querySelector('#spell-search')
    const categoryFilter = document.querySelector('#category-filter')
    const aspectFilters = document.querySelector('#aspect-filters')
    const spellList = document.querySelector('#spell-list')
    const emptyState = document.querySelector('#empty-state')
    const resultCount = document.querySelector('#result-count')
    const createSpellButton = document.querySelector('#create-spell')

    let spells = []
    let coefficientData = null
    let selectedAspect = ''
    const drafts = new Map()

    function setStatus(message, state) {
        statusElement.textContent = message
        statusElement.dataset.state = state
    }

    function renderSpells() {
        const filteredSpells = app.filterSpells(
            spells,
            searchInput.value,
            categoryFilter.value,
            selectedAspect
        )

        const categories = [...new Set(spells.map(spell => spell['Категория']).filter(Boolean))]
        spellList.replaceChildren(...filteredSpells.map(spell => app.createSpellCard(spell, {
            coefficients: coefficientData && coefficientData.values,
            coefficientChoices: coefficientData && coefficientData.choices,
            categories,
            drafts
        })))
        resultCount.textContent = `${filteredSpells.length} из ${spells.length}`
        emptyState.hidden = filteredSpells.length > 0

        if (spells.length === 0) {
            emptyState.textContent = 'Заклинаний пока нет. Обновите список из таблицы.'
        } else if (filteredSpells.length === 0) {
            emptyState.textContent = 'По выбранным фильтрам заклинания не найдены.'
        } else {
            emptyState.textContent = ''
        }
    }

    function updateFilters() {
        if (!spells.some(spell => spell['Аспект'] === selectedAspect)) {
            selectedAspect = ''
        }

        app.populateCategories(spells, categoryFilter)
        app.renderAspectFilters(spells, selectedAspect, aspectFilters, aspect => {
            selectedAspect = aspect
            updateFilters()
            renderSpells()
        })
    }

    async function loadSpells() {
        if (drafts.size && !window.confirm('Есть несохранённые правки. Обновить список и удалить черновики?')) {
            return
        }

        refreshButton.disabled = true
        setStatus('Загружаем заклинания из таблицы...', 'loading')
        emptyState.hidden = false
        emptyState.textContent = 'Загружаем заклинания из таблицы...'

        try {
            spells = await app.loadSpells()
            drafts.clear()
            updateFilters()
            renderSpells()

            try {
                coefficientData = await app.loadCoefficients()
                renderSpells()
                setStatus(`Список обновлён. Загружено заклинаний: ${spells.length}.`, 'success')
            } catch (error) {
                coefficientData = null
                renderSpells()
                setStatus(`Заклинания загружены: ${spells.length}. ${error.message} Редактирование недоступно.`, 'error')
            }
        } catch (error) {
            setStatus(`Не удалось обновить список: ${error.message}`, 'error')
            if (spells.length === 0) {
                emptyState.hidden = false
                emptyState.textContent = 'Не удалось загрузить список. Проверьте подключение или откройте таблицу-источник.'
            }
        } finally {
            refreshButton.disabled = false
        }
    }

    document.querySelector('#toggle-technical').addEventListener('click', event => {
        const button = event.currentTarget
        const controls = document.querySelector('#technical-controls')
        const isExpanded = button.getAttribute('aria-expanded') === 'true'
        button.setAttribute('aria-expanded', String(!isExpanded))
        button.textContent = isExpanded ? 'Показать' : 'Скрыть'
        controls.hidden = isExpanded
    })

    createSpellButton.addEventListener('click', () => {
        const categories = [...new Set(spells.map(spell => spell['Категория']).filter(Boolean))]
        const dialog = app.createSpellDraftDialog({
            coefficients: coefficientData && coefficientData.values,
            coefficientChoices: coefficientData && coefficientData.choices,
            categories
        })

        document.body.append(dialog)
        dialog.addEventListener('close', () => dialog.remove(), { once: true })
        dialog.showModal()
        dialog.querySelector('[data-field="Название"]').focus()
    })

    refreshButton.addEventListener('click', loadSpells)
    searchInput.addEventListener('input', renderSpells)
    categoryFilter.addEventListener('change', renderSpells)

    loadSpells()
})()
