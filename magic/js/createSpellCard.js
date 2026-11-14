(function () {
    const CHARACTER_SPELL_CLIPBOARD_PREFIX = 'ZCHPRF_CHARACTER_SPELL_V1:'
    const FIELD_HINTS = {
        'Название': 'Дай заклинанию короткое имя, чтобы его было легко найти в гримуаре.',
        'Категория': 'Отнеси заклинание к группе — так его проще отыскать через фильтр.',
        'Аспект': 'Укажи направление магии: аспект задаёт природу заклинания и участвует в расчёте маны.',
        'Описание': 'Что происходит при сотворении заклинания? Опиши его эффект так, чтобы сцену можно было представить.',
        'Применение': 'Как запустить заклинание на практике: могут понадобиться слова, жесты, касание или предмет.',
        'Особенности': 'Запиши особые условия, ограничения или риск неудачной активации.',
        'Действие': 'Как магия меняет мир: разрушает, создаёт, восстанавливает или управляет чем-либо.',
        'Масштаб': 'Размер и размах эффекта. Он учитывается в стоимости маны и влияет на число кубов урона.',
        'Точка каста': 'Откуда действует заклинание: на себя, через прикосновение, из рук или на расстоянии.',
        'Перемещение': 'Как эффект движется после сотворения — или остаётся на месте.',
        'Триггер': 'Что запускает эффект: контакт, разрушение, заданное условие или непрерывное воздействие.',
        'Длительность': 'Как долго сохраняется эффект — от короткого до бесконечного.',
        'Заряд': 'Насколько силён подготовленный заряд: минимальный, частичный или полный.',
        'Скорость каста': 'Сколько времени занимает сотворение — от ритуала до мгновенного.',
        'Источник маны': 'Откуда берётся энергия: из запаса мага, накопителя или окружающего фона.',
        'Реагент': 'Дополнительная помощь или условие каста: например, концентратор или жертва.',
        'Стоимость маны': 'Итоговый расход энергии на заклинание. Для аспекта «Аномальный» значение нужно обсудить с ГМ.',
        'Урон': 'Расчётный результат: стоимость маны выбирает куб, а масштаб — количество кубов.',
        'Проверено': 'Отметка, что запись заклинания проверена в базе.'
    }

    const DETAIL_FIELDS = [
        'Описание',
        'Применение',
        'Особенности',
        'Действие',
        'Масштаб',
        'Точка каста',
        'Перемещение',
        'Триггер',
        'Длительность',
        'Заряд',
        'Скорость каста',
        'Источник маны',
        'Реагент',
        'Стоимость маны',
        'Урон'
    ]
    const LONG_FIELDS = new Set(['Описание', 'Применение', 'Особенности'])
    const COEFFICIENT_GROUPS = {
        'Аспект': 'Аспект',
        'Действие': 'Действие',
        'Масштаб': 'Масштаб',
        'Точка каста': 'Точка каста',
        'Перемещение': 'Перемещение',
        'Триггер': 'Триггер',
        'Длительность': 'Длительность',
        'Заряд': 'Заряд',
        'Скорость каста': 'Скорость каста',
        'Источник маны': 'Источник маны',
        'Реагент': 'Реагент'
    }

    function getFieldHint(field) {
        return FIELD_HINTS[field] || `Подсказка к параметру «${field}» заклинания.`
    }

    function createCharacterSheetTransfer(spell, manaCost) {
        const description = [
            spell['Описание'],
            spell['Применение'] && `Применение: ${spell['Применение']}`,
            spell['Особенности'] && `Особенности: ${spell['Особенности']}`
        ].filter(Boolean).join('\n')

        return CHARACTER_SPELL_CLIPBOARD_PREFIX + JSON.stringify({
            type: 'zchprf-character-spell',
            version: 1,
            name: spell['Название'] || '',
            aspect: spell['Аспект'] || '',
            manaCost: manaCost || '',
            castTime: spell['Скорость каста'] || '',
            duration: spell['Длительность'] || '',
            distance: spell['Точка каста'] || '',
            description
        })
    }

    async function copyToCharacterSheet(spell, manaCost, status, button) {
        button.disabled = true
        status.hidden = false
        status.dataset.state = 'loading'
        status.textContent = 'Готовлю заклинание для листа персонажа...'

        try {
            await copyText(createCharacterSheetTransfer(spell, manaCost))
            status.textContent = 'Скопировано. На листе персонажа нажми «Вставить заклинание».'
            status.dataset.state = 'success'
        } catch (error) {
            status.textContent = `Не удалось скопировать заклинание: ${error.message}`
            status.dataset.state = 'error'
        } finally {
            button.disabled = false
        }
    }

    function createDetail(label, value) {
        if (!value) return null

        const detail = document.createElement('div')
        detail.className = 'magic-mid__detail'
        detail.dataset.hint = getFieldHint(label)
        if (LONG_FIELDS.has(label)) {
            detail.classList.add('magic-mid__detail--wide')
        }

        const name = document.createElement('span')
        name.className = 'magic-mid__detail-name'
        name.textContent = label

        const content = document.createElement('span')
        content.className = 'magic-mid__detail-value'
        content.textContent = value
        detail.append(name, content)
        return detail
    }

    function createButton(label, className) {
        const button = document.createElement('button')
        button.className = className
        button.type = 'button'
        button.textContent = label
        return button
    }

    function getFieldOptions(field, coefficientChoices, categories, currentValue) {
        const group = COEFFICIENT_GROUPS[field]
        const options = group
            ? [...(coefficientChoices[group] || [])]
            : field === 'Категория' ? [...categories] : []
        if (field === 'Аспект' && !options.includes('Аномальный')) options.push('Аномальный')
        if (options.length && currentValue && !options.includes(currentValue)) {
            options.unshift(currentValue)
        }
        return options
    }

    function createEditorField(field, value, coefficientChoices, categories) {
        const label = document.createElement('label')
        label.className = 'magic-edit-field'
        label.dataset.hint = getFieldHint(field)
        label.append(document.createTextNode(field))

        const options = getFieldOptions(field, coefficientChoices, categories, value)
        let control
        if (options.length) {
            control = document.createElement('select')
            control.add(new Option('— выбрать —', ''))
            options.forEach(option => control.add(new Option(option, option)))
        } else if (LONG_FIELDS.has(field)) {
            control = document.createElement('textarea')
            control.rows = 3
        } else {
            control = document.createElement('input')
            control.type = 'text'
        }

        control.className = 'magic-edit-field__control'
        control.dataset.field = field
        control.value = value || ''
        label.append(control)
        return label
    }

    async function copyText(text) {
        let clipboardError
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text)
                return
            } catch (error) {
                clipboardError = error
            }
        }

        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.left = '-9999px'
        document.body.append(textarea)

        let copied = false
        try {
            textarea.select()
            copied = typeof document.execCommand === 'function' && document.execCommand('copy')
        } finally {
            textarea.remove()
        }

        if (!copied) {
            const reason = clipboardError && clipboardError.message ? `: ${clipboardError.message}` : ''
            throw new Error(`Браузер не разрешил скопировать строку${reason}`)
        }
    }

    function createSpellCard(spell, options) {
        const {
            coefficients,
            coefficientChoices = {},
            categories = [],
            drafts
        } = options
        const card = document.createElement('details')
        card.className = 'magic-mid__item'

        const summary = document.createElement('summary')
        summary.dataset.hint = `Открой печать «${spell['Название']}», чтобы увидеть свойства заклинания.`
        const title = document.createElement('span')
        title.className = 'magic-mid__item-title'
        title.dataset.hint = getFieldHint('Название')
        title.textContent = spell['Название']
        summary.append(title)

        const badgeFields = ['Категория', 'Аспект']
        badgeFields.forEach((field, index) => {
            if (!spell[field]) return
            const badge = document.createElement('span')
            badge.className = `magic-badge${index === 1 ? ' magic-badge--aspect' : ''}`
            badge.dataset.hint = getFieldHint(field)
            badge.textContent = spell[field]
            summary.append(badge)
        })

        if (spell['Проверено'].toLowerCase() === 'true') {
            const verified = document.createElement('span')
            verified.className = 'magic-badge magic-badge--verified'
            verified.dataset.hint = getFieldHint('Проверено')
            verified.textContent = 'Проверено'
            summary.append(verified)
        }

        const previewParts = []
        if (spell['Стоимость маны']) previewParts.push(`Мана: ${spell['Стоимость маны']}`)
        if (spell['Урон']) previewParts.push(`Урон: ${spell['Урон']}`)
        if (previewParts.length) {
            const preview = document.createElement('span')
            preview.className = 'magic-mid__item-preview'
            preview.dataset.hint = 'Показывает рассчитанные ману и урон заклинания.'
            preview.textContent = previewParts.join(' · ')
            summary.append(preview)
        }

        const details = document.createElement('div')
        details.className = 'magic-mid__item-details'

        function renderReadMode() {
            details.replaceChildren()
            DETAIL_FIELDS.forEach(field => {
                const detail = createDetail(field, spell[field])
                if (detail) details.append(detail)
            })

            const actions = document.createElement('div')
            actions.className = 'magic-edit-actions'
            const editButton = createButton('Редактировать', 'magic-edit-button')
            editButton.dataset.hint = 'Измени свойства заклинания: мана и урон пересчитаются сами.'
            editButton.disabled = !coefficients
            editButton.addEventListener('click', renderEditMode)
            const transferButton = createButton('Копировать в основной лист', 'magic-edit-button magic-edit-button--secondary')
            transferButton.dataset.hint = 'Скопируй поля, подходящие для карточки заклинания персонажа.'
            transferButton.addEventListener('click', () =>
                copyToCharacterSheet(spell, spell['Стоимость маны'], status, transferButton)
            )
            const status = document.createElement('p')
            status.className = 'magic-edit-status'
            status.hidden = true
            status.setAttribute('role', 'status')
            status.setAttribute('aria-live', 'polite')
            actions.append(editButton, transferButton)
            details.append(actions)
            details.append(status)

            if (!coefficients) {
                const notice = document.createElement('p')
                notice.className = 'magic-edit-status'
                notice.textContent = 'Для редактирования сначала загрузите лист «Коэффициенты».'
                details.append(notice)
            }
        }

        function renderEditMode() {
            const sourceRow = spell.sourceRow
            const savedDraft = drafts && drafts.get(sourceRow)
            const draft = { ...(savedDraft || spell) }
            const form = document.createElement('form')
            form.className = 'magic-edit-form'
            form.addEventListener('submit', event => event.preventDefault())

            window.magicApp.editableSpellFields.forEach(field => {
                form.append(createEditorField(field, draft[field], coefficientChoices, categories))
            })

            const calculatedFields = document.createElement('div')
            calculatedFields.className = 'magic-edit-calculated'
            const manaDetail = createDetail('Стоимость маны', '—')
            const damageDetail = createDetail('Урон', '—')
            const manaValue = document.createElement('span')
            const damageValue = document.createElement('span')
            manaValue.className = 'magic-mid__detail-value'
            damageValue.className = 'magic-mid__detail-value'
            manaDetail.append(manaValue)
            damageDetail.append(damageValue)
            calculatedFields.append(manaDetail, damageDetail)
            form.append(calculatedFields)

            const status = document.createElement('p')
            status.className = 'magic-edit-status'
            status.setAttribute('role', 'status')
            status.setAttribute('aria-live', 'polite')

            const actions = document.createElement('div')
            actions.className = 'magic-edit-actions'
            const copyButton = createButton('Скопировать всё заклинание', 'magic-edit-button')
            copyButton.dataset.hint = 'Скопируй свиток целиком — все 19 ячеек отправятся в буфер обмена.'
            const transferButton = createButton('Копировать в основной лист', 'magic-edit-button magic-edit-button--secondary')
            transferButton.dataset.hint = 'Скопируй поля, подходящие для карточки заклинания персонажа.'
            const cancelButton = createButton('Отменить', 'magic-edit-button magic-edit-button--secondary')
            cancelButton.dataset.hint = 'Закрой редактор и вернись к просмотру заклинания.'
            actions.append(copyButton, transferButton, cancelButton)
            form.append(actions, status)
            details.replaceChildren(form)

            function updateCalculation() {
                const calculated = window.magicApp.calculateSpell(draft, coefficients)
                manaValue.textContent = calculated.error ? '—' : calculated.mana || '—'
                damageValue.textContent = calculated.error ? '—' : calculated.damage || '—'
                status.textContent = calculated.error || 'После копирования кликни ячейку в столбце A нужной строки и нажми Ctrl+V. Все столбцы заклинания заполнятся, «Проверено» сбросится.'
                status.dataset.state = calculated.error ? 'error' : ''
                copyButton.disabled = Boolean(calculated.error)
                transferButton.disabled = Boolean(calculated.error)
            }

            function updateDraft(event) {
                const field = event.target.dataset.field
                if (!field) return

                draft[field] = event.target.value
                if (drafts) drafts.set(sourceRow, { ...draft })
                updateCalculation()
            }

            form.addEventListener('input', updateDraft)
            form.addEventListener('change', updateDraft)
            updateCalculation()

            copyButton.addEventListener('click', async () => {
                copyButton.disabled = true
                status.textContent = 'Копирую строку...'
                status.dataset.state = 'loading'
                try {
                    await copyText(window.magicApp.buildCopyRow(draft, coefficients))
                    status.textContent = 'Заклинание скопировано (19 ячеек). Вставь его в ячейку столбца A нужной строки.'
                    status.dataset.state = 'success'
                } catch (error) {
                    status.textContent = `Не удалось скопировать строку: ${error.message}`
                    status.dataset.state = 'error'
                } finally {
                    copyButton.disabled = false
                }
            })

            transferButton.addEventListener('click', () =>
                copyToCharacterSheet(draft, window.magicApp.calculateSpell(draft, coefficients).mana, status, transferButton)
            )

            cancelButton.addEventListener('click', () => {
                if (drafts) drafts.delete(sourceRow)
                renderReadMode()
            })
            form.querySelector('[data-field="Название"]').focus()
        }

        card.append(summary, details)
        renderReadMode()
        return card
    }

    function createSpellDraftDialog(options) {
        const {
            coefficients,
            coefficientChoices = {},
            categories = []
        } = options
        const dialog = document.createElement('dialog')
        dialog.className = 'magic-create-dialog'
        dialog.setAttribute('aria-labelledby', 'magic-create-dialog-title')

        function closeDialog() {
            if (dialog.open) dialog.close()
            dialog.remove()
        }

        dialog.addEventListener('cancel', event => {
            event.preventDefault()
            closeDialog()
        })

        const content = document.createElement('div')
        content.className = 'magic-create-dialog__content'
        const header = document.createElement('header')
        header.className = 'magic-create-dialog__header'

        const title = document.createElement('h2')
        title.id = 'magic-create-dialog-title'
        title.textContent = 'Новое заклинание'
        const closeButton = createButton('×', 'magic-create-dialog__close')
        closeButton.setAttribute('aria-label', 'Закрыть форму создания заклинания')
        closeButton.dataset.hint = 'Закрой форму. Заклинание не попадёт в каталог, пока ты не вставишь его в таблицу.'
        closeButton.addEventListener('click', closeDialog)
        header.append(title, closeButton)

        const form = document.createElement('form')
        form.className = 'magic-create-dialog__form'
        form.addEventListener('submit', event => event.preventDefault())

        const fields = document.createElement('div')
        fields.className = 'magic-edit-form'
        const draft = {}
        window.magicApp.editableSpellFields.forEach(field => {
            draft[field] = ''
            fields.append(createEditorField(field, '', coefficientChoices, categories))
        })

        const calculatedFields = document.createElement('div')
        calculatedFields.className = 'magic-edit-calculated'
        const manaDetail = createDetail('Стоимость маны', '—')
        const damageDetail = createDetail('Урон', '—')
        const manaValue = manaDetail.querySelector('.magic-mid__detail-value')
        const damageValue = damageDetail.querySelector('.magic-mid__detail-value')
        calculatedFields.append(manaDetail, damageDetail)

        const actions = document.createElement('div')
        actions.className = 'magic-edit-actions'
        const copyButton = createButton('Скопировать строку в таблицу', 'magic-edit-button')
        copyButton.dataset.hint = 'Скопируй все 19 ячеек. Вставь их вручную в столбец A нужной строки таблицы.'
        copyButton.disabled = true
        const cancelButton = createButton('Закрыть', 'magic-edit-button magic-edit-button--secondary')
        cancelButton.addEventListener('click', closeDialog)
        actions.append(copyButton, cancelButton)

        const status = document.createElement('p')
        status.className = 'magic-edit-status'
        status.setAttribute('role', 'status')
        status.setAttribute('aria-live', 'polite')

        form.append(fields, calculatedFields, actions, status)
        content.append(header, form)
        dialog.append(content)

        const requiredFields = window.magicApp.editableSpellFields.filter(field => !LONG_FIELDS.has(field))
        let hasInteracted = false

        function getValidationError() {
            if (!coefficients) {
                return 'Лист коэффициентов ещё не загружен. Попробуй открыть форму после обновления списка.'
            }

            const missingField = requiredFields.find(field => !String(draft[field] || '').trim())
            if (missingField) return `Заполни поле «${missingField}», чтобы подготовить строку.`

            return window.magicApp.calculateSpell(draft, coefficients).error || ''
        }

        function updateCalculation() {
            const error = getValidationError()
            const calculated = error ? null : window.magicApp.calculateSpell(draft, coefficients)
            manaValue.textContent = calculated ? calculated.mana || '—' : '—'
            damageValue.textContent = calculated ? calculated.damage || '—' : '—'
            copyButton.disabled = Boolean(error)

            if (error) {
                status.textContent = hasInteracted || !coefficients
                    ? error
                    : 'Заполни обязательные поля, чтобы подготовить строку для таблицы.'
                status.dataset.state = hasInteracted || !coefficients ? 'error' : ''
                return
            }

            status.textContent = 'Проверь расчёт, скопируй строку и вставь её вручную в ячейку столбца A нужной строки.'
            status.dataset.state = ''
        }

        function updateDraft(event) {
            const field = event.target.dataset.field
            if (!field) return

            hasInteracted = true
            draft[field] = event.target.value
            updateCalculation()
        }

        form.addEventListener('input', updateDraft)
        form.addEventListener('change', updateDraft)
        copyButton.addEventListener('click', async () => {
            const controls = [...form.querySelectorAll('.magic-edit-field__control')]
            controls.forEach(control => {
                control.disabled = true
            })
            copyButton.disabled = true
            status.textContent = 'Копирую строку из 19 ячеек...'
            status.dataset.state = 'loading'

            try {
                const row = window.magicApp.buildCopyRow({ ...draft }, coefficients)
                await copyText(row)
                status.textContent = 'Скопировано 19 ячеек. Вставь их в столбец A нужной строки базы заклинаний.'
                status.dataset.state = 'success'
            } catch (error) {
                status.textContent = `Не удалось скопировать строку: ${error.message}`
                status.dataset.state = 'error'
            } finally {
                controls.forEach(control => {
                    control.disabled = false
                })
                copyButton.disabled = false
            }
        })

        dialog.addEventListener('click', event => {
            if (event.target === dialog) closeDialog()
        })

        updateCalculation()
        return dialog
    }

    window.magicApp = window.magicApp || {}
    window.magicApp.createSpellCard = createSpellCard
    window.magicApp.createSpellDraftDialog = createSpellDraftDialog
})()
