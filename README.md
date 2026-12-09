[![npm version](https://img.shields.io/npm/v/@itrocks/color?logo=npm)](https://www.npmjs.org/package/@itrocks/color)
[![npm downloads](https://img.shields.io/npm/dm/@itrocks/color)](https://www.npmjs.org/package/@itrocks/color)
[![GitHub](https://img.shields.io/github/last-commit/itrocks-ts/color?color=2dba4e&label=commit&logo=github)](https://github.com/itrocks-ts/color)
[![issues](https://img.shields.io/github/issues/itrocks-ts/color)](https://github.com/itrocks-ts/color/issues)
[![discord](https://img.shields.io/discord/1314141024020467782?color=7289da&label=discord&logo=white)](https://25.re/ditr)

# color

Displays and edits hexadecimal colour properties with a lightweight colour picker.

*This documentation was written by an artificial intelligence and may contain errors or approximations.
It has not yet been fully reviewed by a human. If anything seems unclear or incomplete,
please feel free to contact the author of this package.*

## Use on a property

```sh
npm i @itrocks/color
```

```ts
import { Color } from '@itrocks/color'

class Project
{

	@Color()
	color = '#1D4ED8'

}
```

Apply `@Color()` to a string property or constructor parameter property. Descendants inherit the property's
transformers. List, record and edit views show the hexadecimal value in black or white for contrast with its colour.
List cells keep the dimensions of ordinary text cells and leave a 3 px inset showing the row background. The text
field also works without JavaScript.

The HTML and JSON input transformers accept six-digit hexadecimal colours with a leading `#`, convert them to
uppercase and ignore other submissions. `isHexColor(value)` tests the same format without changing the value.

Focus the field to open the picker. It opens beside the field when space permits, then tries above it and below
it. The picker follows the field as the surrounding layout moves or resizes. Each slider thumb shows the colour
under it. The panel stays open while you use the field or the sliders. The chequered button beside the hue slider clears the colour.

## Use with it.rocks

The package configuration loads the stylesheet in the application container. The edit control adds its browser
entry when rendered, including in forms inserted after navigation.

## Use outside the it.rocks framework

The decorator registers the property transformers when the class is declared. Use
[`applyTransformer()`](https://github.com/itrocks-ts/transformer) with `HTML` and `EDIT`, `INPUT`, `LIST` or `OUTPUT` to
render or process the property. `JSON` and `INPUT` apply the same input conversion.

Load `@itrocks/color/color-picker.css` for the picker and the colour fields. Import `attachColorPicker()` from
`@itrocks/color/color-picker.js` and pass the rendered `input[data-color-picker]` to enable visual selection.

Call `openColorPicker(anchor, color, onInput)` to open the same picker from a button or another element. Pass the
element to position the popup beside, the current hexadecimal colour and a callback that receives each new colour.
An empty string represents transparency. Pass a fourth argument to initialise the sliders from an inherited colour
while the current value is empty.
Use `colorForeground(hex)` from the same entry point to choose a contrasting black or white foreground for
a six-digit hexadecimal background. The picker uses this function for its own swatches.
Serve [demo.html](demo.html) over HTTP to try both modes.
