import { build }             from '@itrocks/build/build.js'
import { attachColorPicker } from './color-picker.js'

build<HTMLInputElement>('input[data-color-picker]', attachColorPicker)
