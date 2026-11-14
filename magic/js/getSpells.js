(function () {
    const SHEET_ID = '16JpvzSBNoKw6zHBpNtcGkFeyVQGXdKcWJNUVyY9GZLM'
    const SPELLS_SHEET_GID = '666802001'
    const COEFFICIENTS_SHEET_GID = '1740351513'

    function parseRows(table) {
        if (!Array.isArray(table.cols) || !Array.isArray(table.rows)) {
            throw new Error('В таблице отсутствуют столбцы или строки заклинаний.')
        }

        const headers = table.cols.map(column => column.label)
        if (!headers.includes('Название')) {
            throw new Error('В таблице не найден столбец «Название».')
        }

        return table.rows
            .map((row, rowIndex) => {
                const spell = {}
                headers.forEach((header, index) => {
                    const cell = row.c && row.c[index]
                    const value = cell && cell.f !== undefined ? cell.f : cell && cell.v
                    spell[header] = value === null || value === undefined ? '' : String(value)
                })
                Object.defineProperty(spell, 'sourceRow', { value: rowIndex + 2 })
                return spell
            })
            .filter(spell => spell['Название'].trim())
    }

    function fetchSheet(sheetGid) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script')
            const callbackName = `receiveMagicSheetData${Date.now()}${Math.floor(Math.random() * 1000000)}`
            let timeoutId
            let settled = false

            function finish(error, response) {
                if (settled) return
                settled = true
                clearTimeout(timeoutId)
                script.remove()
                delete window[callbackName]

                if (error) {
                    reject(error)
                    return
                }

                resolve(response.table)
            }

            window[callbackName] = response => {
                if (!response || response.status !== 'ok' || !response.table) {
                    finish(new Error('Таблица не вернула данные. Проверьте доступ по ссылке.'))
                    return
                }

                finish(null, response)
            }

            script.onerror = () => finish(new Error('Не удалось получить таблицу. Проверьте подключение к интернету.'))
            timeoutId = setTimeout(() => finish(new Error('Таблица не ответила вовремя. Попробуйте обновить список ещё раз.')), 15000)
            const query = encodeURIComponent(`out:json;responseHandler:${callbackName}`)
            script.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?gid=${sheetGid}&tqx=${query}&_=${Date.now()}`
            document.head.appendChild(script)
        })
    }

    async function loadSpells() {
        try {
            return parseRows(await fetchSheet(SPELLS_SHEET_GID))
        } catch (error) {
            throw new Error(`Не удалось загрузить базу заклинаний: ${error.message}`)
        }
    }

    async function loadCoefficients() {
        try {
            const table = await fetchSheet(COEFFICIENTS_SHEET_GID)
            if (!Array.isArray(table.cols) || !Array.isArray(table.rows) || table.cols.length < 3) {
                throw new Error('В листе коэффициентов отсутствуют необходимые столбцы.')
            }

            const values = Object.create(null)
            const choices = Object.create(null)
            table.rows.forEach(row => {
                const component = row.c && row.c[0] && row.c[0].v
                const variation = row.c && row.c[1] && row.c[1].v
                const coefficient = row.c && row.c[2] && row.c[2].v
                if (!component || !variation) return

                const key = String(variation)
                if (!choices[component]) choices[component] = []
                if (!choices[component].includes(key)) choices[component].push(key)

                if (coefficient === null || coefficient === undefined || coefficient === '') {
                    if (component === 'Аспект' && key === 'Аномальный') return
                    throw new Error(`Для параметра «${key}» не задан числовой коэффициент.`)
                }
                const numericCoefficient = Number(coefficient)
                if (!Number.isFinite(numericCoefficient)) {
                    throw new Error(`Для параметра «${key}» не задан числовой коэффициент.`)
                }

                if (!Object.prototype.hasOwnProperty.call(values, key)) {
                    values[key] = numericCoefficient
                }
            })

            if (Object.keys(values).length === 0) {
                throw new Error('В листе коэффициентов не найдено ни одного значения.')
            }

            return { values, choices }
        } catch (error) {
            throw new Error(`Не удалось загрузить лист «Коэффициенты»: ${error.message}`)
        }
    }

    window.magicApp = window.magicApp || {}
    window.magicApp.loadSpells = loadSpells
    window.magicApp.loadCoefficients = loadCoefficients
})()
