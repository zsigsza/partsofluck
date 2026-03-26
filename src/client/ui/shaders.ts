import { FragmentFunction } from "client/utils/draw";
import { hsvToRgb } from "shared/utils/color-utils";
import { voronoi, sin } from "shared/utils/math";

export function backgroundTopologyShader(
	color: Color3 = new Color3(0, 0, 0),
	zoom: number = 4,
	alpha = 1,
): FragmentFunction {
	const seed = math.random(0, 1000);

	return (x, y, w, h, t, isMouseHovering) => {
		const noise = math.noise(x / (w / zoom), seed / 1000, y / (h / zoom));
		const height = math.clamp(noise, -0.5, 0.5) + 0.5;

		for (const i of $range(0.2, 1, 0.2)) {
			const random = math.cos(t * 0.5) * 0.2;

			if (height > i - 0.1 + random && height < i + random) {
				return [color, alpha];
			}
		}

		return [new Color3(1, 1, 1), 0];
	};
}

export function vornoiShader(color: Color3 = Color3.fromHex("0091ff"), zoom: number = 4, alpha = 1): FragmentFunction {
	const seed = math.random(0, 1000);

	return (x, y, w, h, t, isMouseHovering) => {
		const noise = voronoi(x / (w / zoom), y / (h / zoom) + t, seed);
		const height = noise;

		if (height > 0.8 + 0.05 * sin(t)) {
			return [Color3.fromHex("ffffff"), 1];
		} else if (height < 0.3 + 0.05 * sin(t)) {
			return [Color3.fromHex("00c1cf"), 1];
		}

		return [Color3.fromHex("4dd2ff"), 1];
	};
}

export function fireShader(
	color: Color3 = Color3.fromHex("00ffaa"),
	rotationDeg = 0,
	fade: boolean = false,
): FragmentFunction {
	const rotationRad = math.rad(rotationDeg);
	const cosR = math.cos(rotationRad);
	const sinR = math.sin(rotationRad);

	return (x, y, w, h, t, isMouseHovering) => {
		let u = x / w;
		let v = y / h;

		u -= 0.5;
		v -= 0.5;
		const rotU = u * cosR - v * sinR;
		const rotV = u * sinR + v * cosR;
		u = rotU + 0.5;
		v = rotV + 0.5;

		u = u % 1;
		if (u < 0) u += 1;

		const scale = 5;
		const timeScale = 1.5;
		const noiseValue = math.noise(u * scale, v * scale + t, t * timeScale);
		const baseShape = math.pow(v, 2.5);
		const intensity = math.clamp(baseShape + noiseValue * 0.5, 0, 1);

		if (intensity < 0.15) {
			return [Color3.fromRGB(0, 0, 0), 0];
		}

		let outColor: Color3;
		if (intensity < 0.4) {
			outColor = color.Lerp(new Color3(0, 0, 0), 0.8);
		} else if (intensity < 0.5) {
			outColor = color.Lerp(new Color3(0, 0, 0), 0.75);
		} else if (intensity < 0.7) {
			outColor = color.Lerp(new Color3(0, 0, 0), 0.2);
		} else if (intensity < 0.9) {
			outColor = color.Lerp(new Color3(0, 0, 0), 0.1);
		} else {
			outColor = color.Lerp(new Color3(1, 1, 1), 0.8);
		}

		const topFade = fade ? math.clamp((v - 0.05) / 0.15, 0, 1) : 1;

		return [outColor, topFade];
	};
}

export function rippleShader(speed: number = 4, cycleLength: number = 12, alpha: number = 1): FragmentFunction {
	return (x, y, w, h, t, isMouseHovering) => {
		t = tick();
		const cx = w / 2;
		const cy = h / 2;

		const dx = x - cx;
		const dy = y - cy;
		const dist = math.sqrt(dx * dx + dy * dy);

		const wavePos = (dist - t * speed) / cycleLength;
		const frac = wavePos - math.floor(wavePos);

		const ringMask = math.abs(sin(frac * math.pi));

		const hue = frac;
		const saturation = 1;
		const brightness = ringMask;

		return [hsvToRgb(hue, saturation, brightness), alpha];
	};
}
