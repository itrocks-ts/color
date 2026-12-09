import { colorForeground } from './hex-color.js'
import { isHexColor }      from './hex-color.js'

export { colorForeground } from './hex-color.js'

type Hsl = { hue: number, lightness: number, saturation: number }

const attached = new WeakSet<HTMLInputElement>()

export function attachColorPicker(input: HTMLInputElement): void
{
	if (attached.has(input) || input.readOnly || input.matches(':disabled')) return
	attached.add(input)
	input.classList.add('color-value')

	let committedValue = input.value
	let lastValidColor = ''
	let picker: ReturnType<typeof createColorPicker> | undefined

	function open(): void
	{
		if (input.readOnly || input.matches(':disabled')) return
		picker ??= preparePicker()
		picker.open(input.value)
	}

	function preparePicker()
	{
		const picker = createColorPicker(input, 'manual', color => {
			if (input.value === color) return
			input.value = color
			input.dispatchEvent(new Event('input', { bubbles: true }))
		})
		const { panel } = picker
		if (!isHexColor(input.value)) {
			picker.sync(lastValidColor)
		}

		panel.addEventListener('change', () => {
			if (input.value !== committedValue) input.dispatchEvent(new Event('change', { bubbles: true }))
		})
		for (const part of [input, panel]) {
			part.addEventListener('focusout', () => {
				// A pointer action can blur the field before the slider receives focus.
				setTimeout(() => {
					const active = input.ownerDocument.activeElement
					if ((active !== input) && !panel.contains(active) && panel.matches(':popover-open')) {
						panel.hidePopover()
					}
				})
			})
			part.addEventListener('keydown', event => {
				if ((event.key !== 'Escape') || !panel.matches(':popover-open')) return
				event.stopPropagation()
				input.focus()
				panel.hidePopover()
			})
		}
		return picker
	}

	function refresh(): void
	{
		const color = isHexColor(input.value) ? input.value : ''
		input.classList.toggle('color-checkerboard', input.value === '')
		input.style.setProperty('--color-background', color)
		input.style.setProperty('--color-foreground', color ? colorForeground(color) : '')
		if (picker) {
			picker.sync(input.value)
		}
		else if (color) {
			lastValidColor = color
		}
	}

	input.addEventListener('input',  refresh)
	input.addEventListener('change', () => { committedValue = input.value })
	input.addEventListener('click',  open)
	input.addEventListener('focus',  open)
	input.form?.addEventListener('reset', () => { queueMicrotask(refresh) })
	refresh()
}

function createColorPicker(
	anchor: HTMLElement, mode: 'auto' | 'manual', onInput: (color: string) => void, fallbackColor = ''
)
{
	const document = anchor.ownerDocument
	const panel    = document.createElement('div')
	const firstRow = document.createElement('div')
	const clear    = document.createElement('button')

	panel.className = 'color-picker-popup'
	panel.popover   = mode
	panel.tabIndex  = -1
	panel.setAttribute('aria-label', anchor.dataset.colorPicker || 'Choose a colour')
	panel.setAttribute('role', 'group')
	firstRow.className = 'color-picker-hue-row'
	panel.append(firstRow)
	const hue        = range(firstRow, anchor.dataset.colorPickerHue     || 'Hue',          0)
	const saturation = range(panel, anchor.dataset.colorPickerSaturation || 'Saturation', 100)
	const lightness  = range(panel, anchor.dataset.colorPickerLightness  || 'Lightness',   50)
	hue.max          = '360'

	clear.className = 'color-picker-transparent color-checkerboard'
	clear.type      = 'button'
	clear.title     = anchor.dataset.colorPickerTransparent || 'Transparent'
	clear.setAttribute('aria-label', clear.title)
	firstRow.append(clear)

	let displayedValue: string | undefined
	let positioning = 0

	function refresh(initial?: string): string
	{
		const selected = initial ?? toHex(hue.valueAsNumber, saturation.valueAsNumber, lightness.valueAsNumber)

		panel.style.setProperty('--hue',        hue.value)
		panel.style.setProperty('--lightness',  lightness.value + '%')
		panel.style.setProperty('--saturation', saturation.value + '%')
		setThumb(panel, selected)
		setThumb(hue, toHex(hue.valueAsNumber, 100, 50))
		return selected
	}

	function sync(current: string): void
	{
		if (current === displayedValue) return
		displayedValue = current
		const initial  = isHexColor(current) ? current : fallbackColor
		if (isHexColor(initial)) {
			const color              = fromHex(initial)
			hue.valueAsNumber        = Math.round(color.hue)
			saturation.valueAsNumber = Math.round(color.saturation)
			lightness.valueAsNumber  = Math.round(color.lightness)
		}
		clear.setAttribute('aria-pressed', String(current === ''))
		refresh(isHexColor(initial) ? initial : undefined)
	}

	function followAnchor(view: Window): void
	{
		const gap                = 6
		const margin             = 8
		let   previous: number[] = []

		view.cancelAnimationFrame(positioning)

		function update(): void
		{
			if (!panel.matches(':popover-open')) return
			if (!anchor.isConnected) {
				panel.hidePopover()
				return
			}
			positioning = view.requestAnimationFrame(update)

			const viewport = view.visualViewport
			const left     = (viewport?.offsetLeft ?? 0) + margin
			const top      = (viewport?.offsetTop  ?? 0) + margin
			const width    = (viewport?.width      ?? document.documentElement.clientWidth) - 2 * margin
			const height   = (viewport?.height     ?? document.documentElement.clientHeight) - 2 * margin
			const field    = anchor.getBoundingClientRect()

			const [, , previousWidth, previousHeight] = previous
			if ((width !== previousWidth) || (height !== previousHeight)) {
				panel.style.maxWidth  = `${width}px`
				panel.style.maxHeight = `${height}px`
			}

			const popup    = panel.getBoundingClientRect()
			const geometry = [left, top, width, height, field.x, field.y, field.width, field.height, popup.width, popup.height]
			if (geometry.every((value, index) => value === previous[index])) return
			previous = geometry

			const maxX       = left + width - popup.width
			const maxY       = top + height - popup.height
			const beside     = field.right + gap <= maxX
			const above      = field.top - gap - popup.height
			const preferredX = beside
				? (field.right + gap)
				: field.left
			const preferredY = beside
				? (field.top + (field.height - popup.height) / 2)
				: ((above >= top) ? above : (field.bottom + gap))

			panel.style.left = `${Math.max(left, Math.min(preferredX, maxX))}px`
			panel.style.top  = `${Math.max(top, Math.min(preferredY, maxY))}px`
		}
		update()
	}

	function open(color: string): void
	{
		if (panel.matches(':popover-open')) return
		if (mode === 'auto') {
			document.body.append(panel)
		}
		else {
			anchor.after(panel)
		}
		sync(color)
		panel.showPopover()
		if (document.defaultView) {
			followAnchor(document.defaultView)
		}
		if (mode === 'auto') {
			hue.focus({ preventScroll: true })
		}
	}

	panel.addEventListener('toggle', () => {
		if (panel.matches(':popover-open')) return
		panel.remove()
	})
	panel.addEventListener('input', event => {
		event.stopPropagation()
		displayedValue = refresh()
		clear.setAttribute('aria-pressed', 'false')
		onInput(displayedValue)
	})
	clear.addEventListener('click', () => {
		sync('')
		onInput('')
		panel.dispatchEvent(new Event('change', { bubbles: true }))
	})
	panel.addEventListener('change', event => { event.stopPropagation() })
	return { open, panel, sync }
}

function fromHex(hex: string): Hsl
{
	const rgb       = Number.parseInt(hex.slice(1), 16)
	const red       = (rgb >> 16) / 255
	const green     = ((rgb >> 8) & 255) / 255
	const blue      = (rgb & 255) / 255
	const max       = Math.max(red, green, blue)
	const min       = Math.min(red, green, blue)
	const span      = max - min
	const lightness = (max + min) / 2
	if (!span) {
		return { hue: 0, lightness: lightness * 100, saturation: 0 }
	}
	const sector =
		(max === red)   ? ((green - blue) / span)   :
		(max === green) ? ((blue - red) / span + 2) :
		                  ((red - green) / span + 4)
	return {
		hue:        (60 * sector + 360) % 360,
		lightness:  lightness * 100,
		saturation: (span / (1 - Math.abs(2 * lightness - 1))) * 100
	}
}

export function openColorPicker(
	anchor: HTMLElement, color: string, onInput: (color: string) => void, fallbackColor = ''
): void
{
	createColorPicker(anchor, 'auto', selected => {
		if (selected && (selected === color)) return
		color = selected
		onInput(selected)
	}, fallbackColor).open(color)
}

function range(panel: HTMLElement, label: string, value: number): HTMLInputElement
{
	const input         = panel.ownerDocument.createElement('input')
	input.type          = 'range'
	input.valueAsNumber = value
	input.setAttribute('aria-label', label)
	panel.append(input)
	return input
}

function setThumb(element: HTMLElement, color: string): void
{
	element.style.setProperty('--thumb-color', color)
	element.style.setProperty('--thumb-border', colorForeground(color))
}

function toHex(hue: number, saturation: number, lightness: number): string
{
	const level    = lightness / 100
	const chroma   = (saturation / 100) * Math.min(level, 1 - level)
	const channels = [0, 8, 4].map(offset => {
		const sector = (offset + hue / 30) % 12
		const value  = level - chroma * Math.max(-1, Math.min(sector - 3, 9 - sector, 1))
		return Math.round(value * 255).toString(16).padStart(2, '0')
	})
	return '#' + channels.join('').toUpperCase()
}
