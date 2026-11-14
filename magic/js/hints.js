(function () {
    const toggleButton = document.querySelector('#toggle-hints')
    const hintPopover = document.querySelector('#spell-hints')
    let enabled = false
    let activeTarget = null
    let describedTarget = null

    function findHintTarget(target) {
        return target instanceof Element ? target.closest('[data-hint]') : null
    }

    function positionHint(x, y) {
        const margin = 12
        const offset = 14
        const hintRect = hintPopover.getBoundingClientRect()
        let left = x + offset
        let top = y + offset

        if (left + hintRect.width > window.innerWidth - margin) {
            left = x - hintRect.width - offset
        }
        if (top + hintRect.height > window.innerHeight - margin) {
            top = y - hintRect.height - offset
        }

        hintPopover.style.left = `${Math.max(margin, left)}px`
        hintPopover.style.top = `${Math.max(margin, top)}px`
    }

    function showHint(target, x, y, descriptionTarget) {
        if (!enabled || !target || !target.dataset.hint) return
        activeTarget = target
        descriptionTarget = descriptionTarget || target
        if (describedTarget !== descriptionTarget) {
            clearDescription()
            const descriptions = (descriptionTarget.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)
            if (!descriptions.includes('spell-hints')) {
                descriptions.push('spell-hints')
                descriptionTarget.setAttribute('aria-describedby', descriptions.join(' '))
            }
            describedTarget = descriptionTarget
        }
        hintPopover.textContent = target.dataset.hint
        hintPopover.hidden = false
        positionHint(x, y)
    }

    function clearDescription() {
        if (!describedTarget) return
        const descriptions = (describedTarget.getAttribute('aria-describedby') || '')
            .split(/\s+/)
            .filter(description => description && description !== 'spell-hints')
        if (descriptions.length) {
            describedTarget.setAttribute('aria-describedby', descriptions.join(' '))
        } else {
            describedTarget.removeAttribute('aria-describedby')
        }
        describedTarget = null
    }

    function showFocusedHint(target, focusTarget) {
        const rect = target.getBoundingClientRect()
        showHint(target, rect.left + Math.min(rect.width / 2, 100), rect.bottom, focusTarget)
    }

    function hideHint() {
        clearDescription()
        activeTarget = null
        hintPopover.hidden = true
    }

    toggleButton.addEventListener('click', event => {
        enabled = !enabled
        toggleButton.setAttribute('aria-expanded', String(enabled))
        toggleButton.textContent = enabled ? 'Выключить подсказки' : 'Включить подсказки'

        if (enabled) {
            if (event.detail === 0) {
                showFocusedHint(toggleButton)
            } else {
                showHint(toggleButton, event.clientX, event.clientY)
            }
        } else {
            hideHint()
        }
    })

    document.addEventListener('pointerover', event => {
        if (!enabled) return
        const target = findHintTarget(event.target)
        if (!target || target.contains(event.relatedTarget)) return
        showHint(target, event.clientX, event.clientY)
    })

    document.addEventListener('pointermove', event => {
        if (enabled && activeTarget === findHintTarget(event.target)) {
            positionHint(event.clientX, event.clientY)
        }
    })

    document.addEventListener('pointerout', event => {
        if (!enabled || !activeTarget) return
        const nextTarget = findHintTarget(event.relatedTarget)
        if (nextTarget === activeTarget || activeTarget.contains(event.relatedTarget)) return
        if (activeTarget === event.target || activeTarget.contains(event.target)) hideHint()
    })

    document.addEventListener('focusin', event => {
        if (!enabled) return
        const target = findHintTarget(event.target)
        if (target) showFocusedHint(target, event.target)
    })

    document.addEventListener('focusout', event => {
        if (!enabled || !activeTarget) return
        const target = findHintTarget(event.target)
        const nextTarget = findHintTarget(event.relatedTarget)
        if (target === activeTarget && nextTarget !== activeTarget) hideHint()
    })

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') hideHint()
    })
})()
