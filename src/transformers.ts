import type { ObjectOrType }  from '@itrocks/class-type'
import type { HtmlContainer } from '@itrocks/core-transformers'
import type { ControlScope }  from '@itrocks/form-controls'
import { controlField }       from '@itrocks/form-controls'
import { escapeHtml }         from '@itrocks/form-controls'
import { textControl }        from '@itrocks/form-controls'
import { HtmlResponse }       from '@itrocks/template'
import { EDIT }               from '@itrocks/transformer'
import { HTML }               from '@itrocks/transformer'
import { IGNORE }             from '@itrocks/transformer'
import { INPUT }              from '@itrocks/transformer'
import { LIST }               from '@itrocks/transformer'
import { OUTPUT }             from '@itrocks/transformer'
import type { Transformers }  from '@itrocks/transformer'
import { tr }                 from '@itrocks/translate'
import { colorForeground }    from './front/hex-color'
import { isHexColor }         from './front/hex-color'

export const colorTransformers: Transformers = [
	{ direction: EDIT,   format: HTML, transformer: editColor   },
	{ direction: INPUT,                transformer: inputColor  },
	{ direction: LIST,   format: HTML, transformer: listColor   },
	{ direction: OUTPUT, format: HTML, transformer: outputColor }
]

function colorStyle(color: string): string
{
	return `--color-background:${color};--color-foreground:${colorForeground(color)}`
}

function editColor<T extends object>(value: unknown, target: ObjectOrType<T>, property: keyof T, scope?: ControlScope)
	: HtmlResponse
{
	const field      = controlField(target, property, scope)
	const color      = isHexColor(value) ? value.toUpperCase() : ''
	const labelledBy = (scope?.label === 'caption') ? ` aria-labelledby="${field.id}-label"` : ''
	const style      = color ? ` style="${colorStyle(color)}"` : ''
	const classes    = (value === '') ? 'color-value color-checkerboard' : 'color-value'
	const attributes = ` autocomplete="off" class="${classes}"`
		+ ` data-color-picker="${escapeHtml(tr('Choose a colour'))}"`
		+ ` data-color-picker-hue="${escapeHtml(tr('Hue'))}"`
		+ ` data-color-picker-lightness="${escapeHtml(tr('Lightness'))}"`
		+ ` data-color-picker-saturation="${escapeHtml(tr('Saturation'))}"`
		+ ` data-color-picker-transparent="${escapeHtml(tr('Transparent'))}"`
		+ ` maxlength="7" pattern="#[0-9A-Fa-f]{6}" placeholder="#RRGGBB" spellcheck="false"${style}${labelledBy}`

	return new HtmlResponse(
		textControl(color, field).replace('<input ', () => `<input${attributes} `),
		'<script src="/@itrocks/color/build.js" type="module"></script>'
	)
}

function inputColor(value: unknown): string
{
	if (value === '') return ''
	return isHexColor(value)
		? value.toUpperCase()
		: IGNORE
}

function listColor<T extends object>(
	value: unknown, _target: ObjectOrType<T>, _property: keyof T, container?: HtmlContainer
): string
{
	if (!isHexColor(value)) return ''

	const color = value.toUpperCase()

	return (container?.container === false)
		? color
		: `<span data-color-list style="${colorStyle(color)}">${color}</span>`
}

function outputColor<T extends object>(
	value: unknown, _target: ObjectOrType<T>, _property: keyof T, container?: HtmlContainer
): string
{
	if (!isHexColor(value)) return ''

	const color = value.toUpperCase()
	if (container?.container === false) return color

	const attributes = ` data-color-value style="${colorStyle(color)}"`
	if (container?.mandatoryContainer) {
		container.attributes += attributes
		return color
	}
	return `<div${container?.attributes ?? ''}${attributes}>${color}</div>`
}
