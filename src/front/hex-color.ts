
export function colorForeground(color: string): string
{
	const rgb       = Number.parseInt(color.slice(1), 16)
	const luminance = (0.2126 * linearChannel(rgb >> 16))
		+ (0.7152 * linearChannel((rgb >> 8) & 255))
		+ (0.0722 * linearChannel(rgb & 255))
	const blackContrast = (luminance + 0.05) / 0.05
	const whiteContrast = 1.05 / (luminance + 0.05)
	return (blackContrast >= whiteContrast) ? '#000' : '#FFF'
}

export function isHexColor(value: unknown): value is string
{
	return (typeof value === 'string') && /^#[0-9a-f]{6}$/i.test(value)
}

function linearChannel(channel: number): number
{
	const srgb = channel / 255
	return (srgb <= 0.04045)
		? (srgb / 12.92)
		: (((srgb + 0.055) / 1.055) ** 2.4)
}
