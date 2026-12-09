import type { DecorateCaller } from '@itrocks/decorator/property'
import { Transform }           from '@itrocks/transformer'
import { colorTransformers }   from './transformers'

export { isHexColor } from './front/hex-color'

export function Color<T extends object>(): DecorateCaller<T>
{
	return Transform<T>(colorTransformers)
}
