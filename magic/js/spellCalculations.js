(function () {
    const COST_FIELDS = [
        ['Аспект', 'C'],
        ['Действие', 'G'],
        ['Масштаб', 'H'],
        ['Точка каста', 'I'],
        ['Перемещение', 'J'],
        ['Триггер', 'K'],
        ['Длительность', 'L'],
        ['Заряд', 'M'],
        ['Скорость каста', 'N'],
        ['Источник маны', 'O'],
        ['Реагент', 'P']
    ]
    const EDITABLE_FIELDS = [
        'Название',
        'Категория',
        'Аспект',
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
        'Реагент'
    ]
    const DAMAGE_DICE = [4, 6, 8, 10, 12, 20]
    const DAMAGE_BY_SCALE = {
        'Малый': 1,
        'Средний': 2,
        'Большой': 4,
        'Колоссальный': 8
    }

    function calculateSpell(spell, coefficients) {
        if (!spell['Аспект']) return { mana: '', damage: '' }
        if (spell['Аспект'] === 'Аномальный') {
            return { mana: 'ОБСУДИТЬ С ГМ', damage: '' }
        }

        let product = 1
        for (const [field] of COST_FIELDS) {
            const value = spell[field]
            if (!value) {
                return { error: `Заполни поле «${field}», чтобы рассчитать стоимость маны.` }
            }
            if (!Object.prototype.hasOwnProperty.call(coefficients, value)) {
                return { error: `Для значения «${value}» нет коэффициента в листе «Коэффициенты».` }
            }
            product *= coefficients[value]
        }

        const mana = Math.floor(product)
        if (!Number.isFinite(mana)) {
            return { error: 'Не удалось рассчитать стоимость маны.' }
        }
        if (mana < 1) {
            return { error: 'Стоимость маны меньше 1; формула урона не поддерживает это значение.' }
        }

        let die = 4
        if (mana > 3) {
            die = DAMAGE_DICE[0]
            for (const candidate of DAMAGE_DICE) {
                if (candidate > mana) break
                die = candidate
            }
        }

        let damage
        if (spell['Масштаб'] === 'Крохотный') {
            damage = `${mana} урона`
        } else if (Object.prototype.hasOwnProperty.call(DAMAGE_BY_SCALE, spell['Масштаб'])) {
            damage = `${DAMAGE_BY_SCALE[spell['Масштаб']]}d${die}`
        } else {
            return { error: `Для масштаба «${spell['Масштаб']}» нет правила расчёта урона.` }
        }

        return { mana: String(mana), damage }
    }

    function createCostFormula() {
        const lookups = COST_FIELDS.map(([, column]) =>
            `VLOOKUP(INDIRECT("${column}"&ROW());'Коэффициенты'!$B$2:$C$100;2;FALSE)`
        )
        return `=IF(INDIRECT("C"&ROW())="";"";IF(INDIRECT("C"&ROW())="Аномальный";"ОБСУДИТЬ С ГМ";ROUNDDOWN(PRODUCT(${lookups.join(';')});0)))`
    }

    const DAMAGE_FORMULA = '=IF(OR(INDIRECT("Q"&ROW())="";INDIRECT("Q"&ROW())="ОБСУДИТЬ С ГМ");"";LET(dice;IF(OR(INDIRECT("Q"&ROW())=1;INDIRECT("Q"&ROW())=2;INDIRECT("Q"&ROW())=3);4;LOOKUP(INDIRECT("Q"&ROW());{4;6;8;10;12;20};{4;6;8;10;12;20}));IFS(INDIRECT("H"&ROW())="Крохотный";INDIRECT("Q"&ROW())&" урона";INDIRECT("H"&ROW())="Малый";"1d"&dice;INDIRECT("H"&ROW())="Средний";"2d"&dice;INDIRECT("H"&ROW())="Большой";"4d"&dice;INDIRECT("H"&ROW())="Колоссальный";"8d"&dice;TRUE;"")))'

    function escapeTsvCell(value) {
        const text = value === null || value === undefined ? '' : String(value)
        return /[\t\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }

    function buildCopyRow(spell, coefficients) {
        const calculated = calculateSpell(spell, coefficients)
        if (calculated.error) throw new Error(calculated.error)

        const cells = EDITABLE_FIELDS.map(field => spell[field] || '')
        cells.push(createCostFormula(), DAMAGE_FORMULA, 'FALSE')
        return cells.map(escapeTsvCell).join('\t')
    }

    window.magicApp = window.magicApp || {}
    window.magicApp.calculateSpell = calculateSpell
    window.magicApp.buildCopyRow = buildCopyRow
    window.magicApp.editableSpellFields = EDITABLE_FIELDS
})()
