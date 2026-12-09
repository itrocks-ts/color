const assert                = require('node:assert/strict')
const { test }              = require('node:test')
const { Color, isHexColor } = require('@itrocks/color')
const {
	HtmlContainer, initContainerTransformers
}                           = require('@itrocks/core-transformers')
const { formControl }       = require('@itrocks/form-controls')
const {
	applyTransformer, HTML, IGNORE, INPUT, JSON, LIST, OUTPUT
} = require('@itrocks/transformer')

class Example
{

	color = '#123abc'

}

Color()(Example.prototype, 'color')
initContainerTransformers()

test('accepts six-digit RGB values and clears an explicitly empty colour', async () => {
	const example = new Example()
	assert.equal(isHexColor(example.color), true)
	assert.equal(isHexColor('#ABCDEF'), true)
	for (const format of [HTML, JSON]) {
		assert.equal(await applyTransformer(example.color, example, 'color', format, INPUT), '#123ABC')
		assert.equal(await applyTransformer('', example, 'color', format, INPUT), '')
		for (const value of [undefined, '#123', '#ABCDEF12', '#FFFFFF\n', 'red', ['#123ABC']]) {
			assert.equal(isHexColor(value), false)
			assert.equal(await applyTransformer(value, example, 'color', format, INPUT), IGNORE)
		}
	}
})

test('renders a labelled text control with a scoped name for the picker', async () => {
	const example = new Example()
	const result  = await formControl(example.color, example, 'color', { label: 'caption', prefix: 'items.2' })
	const html    = String(result)
	assert.match(html, /<label id="items\.2\.color-label">.*<\/label>\s+<input /)
	assert.match(html, /<input .*data-color-picker="Choose a colour"/)
	assert.match(html, /name="items\.2\.color"/)
	assert.match(html, /value="#123ABC"/)
	assert.match(html, /style="--color-background:#123ABC;--color-foreground:#FFF"/)
	assert.match(html, /aria-labelledby="items\.2\.color-label"/)
	assert.doesNotMatch(html, /type="color"|\bsize=/)
	assert.match(result.dependencies[0], /src="\/@itrocks\/color\/build\.js"/)
})

test('renders each colour as the field background with contrasting hexadecimal text', async () => {
	const example = new Example()
	for (const [color, foreground] of [['#123abc', '#FFF'], ['#00FF00', '#000'], ['#FFFFFF', '#000']]) {
		const hex  = color.toUpperCase()
		const html = `<div data-color-value style="--color-background:${hex};--color-foreground:${foreground}">${hex}</div>`
		assert.equal(await applyTransformer(color, example, 'color', HTML, OUTPUT), html)
		assert.equal(await applyTransformer(color, example, 'color', HTML, OUTPUT, new HtmlContainer(true)), html)
	}
	assert.equal(await applyTransformer('malformed value', example, 'color', HTML, OUTPUT), '')
})

test('renders inline hexadecimal text with a colour marker in a list cell', async () => {
	const example = new Example()
	const render  = (color, container) => applyTransformer(color, example, 'color', HTML, [LIST, OUTPUT], container)
	assert.equal(await render(example.color, new HtmlContainer(false)),
		'<span data-color-list style="--color-background:#123ABC;--color-foreground:#FFF">#123ABC</span>')
	assert.equal(await render(example.color, new HtmlContainer(false, false)), '#123ABC')
	assert.equal(await render('malformed value', new HtmlContainer(false)), '')
})

test('preserves the standard read-only container attributes on the coloured field', async () => {
	const example   = new Example()
	const container = new HtmlContainer(true, true, ' data-read-only id="color"')
	const output    = await applyTransformer(example.color, example, 'color', HTML, OUTPUT, container)
	assert.equal(output,
		'<div data-read-only id="color" data-color-value style="--color-background:#123ABC;--color-foreground:#FFF">'
		+ '#123ABC</div>'
	)
})
