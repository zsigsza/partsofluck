/**
 * https://github.com/littensy/slither/blob/main/src/shared/utils/color-utils.ts
 */

const lerpAlpha = (a: number, b: number, t: number) => math.clamp(a + (b - a) * t, 0, 1);

export function brighten(color: Color3, amount: number, desaturation = 0.25 * amount) {
	const [h, s, v] = color.ToHSV();

	return Color3.fromHSV(h, lerpAlpha(s, 0, desaturation), lerpAlpha(v, 1, 0.7 * amount));
}

export function darken(color: Color3, amount: number, saturation = 0.25 * amount) {
	const [h, s, v] = color.ToHSV();

	return Color3.fromHSV(h, lerpAlpha(s, 1, saturation), lerpAlpha(v, 0, 0.7 * amount));
}

export function brightness(color: Color3) {
	const [r, g, b] = [color.R, color.G, color.B];

	return (r * 299 + g * 587 + b * 114) / 1000;
}

export function isValidContrast(color: Color3) {
	return brightness(color) < 0.5 ? true : false;
}

export function brightenIfDark(color: Color3) {
	const darkness = 1 - brightness(color);

	return darkness > 0.5 ? brighten(color, darkness, 0.5) : color;
}

export function hsvToRgb(h: number, s: number, v: number): Color3 {
	const i = math.floor(h * 6);
	const f = h * 6 - i;
	const p = v * (1 - s);
	const q = v * (1 - f * s);
	const t = v * (1 - (1 - f) * s);

	let r = 0;
	let g = 0;
	let b = 0;

	switch (i % 6) {
		case 0:
			r = v;
			g = t;
			b = p;
			break;
		case 1:
			r = q;
			g = v;
			b = p;
			break;
		case 2:
			r = p;
			g = v;
			b = t;
			break;
		case 3:
			r = p;
			g = q;
			b = v;
			break;
		case 4:
			r = t;
			g = p;
			b = v;
			break;
		case 5:
			r = v;
			g = p;
			b = q;
			break;
	}

	return new Color3(r, g, b);
}
