import { LocalPlayer } from "client/constants/local-player";
import { AssetService } from "@rbxts/services";

export function getMouseCanvasPixel(image: ImageLabel, editableImage: EditableImage) {
	const localMouse = LocalPlayer.GetMouse();
	const mousePosition = new Vector2(localMouse.X, localMouse.Y);
	const absolutePosition = image.AbsolutePosition;
	const absoluteSize = image.AbsoluteSize;

	const relativeMousePosition = mousePosition.sub(absolutePosition);
	const relativeMouseScale = relativeMousePosition.div(absoluteSize);

	const pixelPosition = relativeMouseScale.mul(editableImage.Size);

	return new Vector2(
		math.clamp(math.round(pixelPosition.X), 0, editableImage.Size.X),
		math.clamp(math.round(pixelPosition.Y), 0, editableImage.Size.Y),
	);
}

/**
 * Most of the code comes from:
 * https://github.com/Ethanthegrand/CanvasDraw/blob/main/src/CanvasDraw/FastCanvas.luau
 * <3
 */
export type FragmentFunction = (
	x: number,
	y: number,
	w: number,
	h: number,
	t: number,
	isMouseHovering: boolean,
) => [color: Color3, alpha: number];

export const hz = (hertzNum: number) => 1 / hertzNum;

export class CanvasHelper {
	private width: number;
	private height: number;
	private resolution: Vector2 = Vector2.zero;
	private scale: number = 8;
	private imageLabel: ImageLabel;

	private grid: buffer = buffer.create(0);
	private clearingGrid: buffer = buffer.create(0);
	private currentClearRGBA: buffer = buffer.create(0);

	private editableImage: EditableImage | undefined;

	public getWidth() {
		return math.floor(this.width / this.scale);
	}
	public getHeight() {
		return math.floor(this.height / this.scale);
	}

	constructor(width: number, height: number, imageLabel: ImageLabel, scale: number) {
		this.width = width;
		this.height = height;
		this.scale = scale;
		this.imageLabel = imageLabel;

		this.initBuffers();
		this.createEditableImage(this.getWidth(), this.getHeight());
	}

	private initBuffers() {
		const width = this.getWidth();
		const height = this.getHeight();
		const bufferSize = width * height * 4;

		this.grid = buffer.create(bufferSize);
		this.clearingGrid = buffer.create(bufferSize);
		this.currentClearRGBA = buffer.create(4);

		buffer.fill(this.grid, 0, 255);
		buffer.fill(this.clearingGrid, 0, 255);
		buffer.writeu8(this.currentClearRGBA, 0, 255);
		buffer.writeu8(this.currentClearRGBA, 1, 255);
		buffer.writeu8(this.currentClearRGBA, 2, 255);
		buffer.writeu8(this.currentClearRGBA, 3, 0);
	}

	private createEditableImage(width: number, height: number) {
		const res = new Vector2(width, height);
		const [success] = pcall(() => {
			this.editableImage = AssetService.CreateEditableImage({ Size: res });
		});

		if (!success || !this.editableImage) {
			warn("CanvasHelper: Failed to create EditableImage (memory limit reached).");
			return;
		}

		this.resolution = res;
		this.imageLabel.ImageContent = Content.fromObject(this.editableImage);
	}

	private saveClearColor(): [number, number, number, number] {
		return [
			buffer.readu8(this.currentClearRGBA, 0),
			buffer.readu8(this.currentClearRGBA, 1),
			buffer.readu8(this.currentClearRGBA, 2),
			buffer.readu8(this.currentClearRGBA, 3),
		];
	}

	private restoreClearColor(r: number, g: number, b: number, a: number, expectedLen: number) {
		buffer.writeu8(this.currentClearRGBA, 0, r);
		buffer.writeu8(this.currentClearRGBA, 1, g);
		buffer.writeu8(this.currentClearRGBA, 2, b);
		buffer.writeu8(this.currentClearRGBA, 3, a);

		const clear32 = buffer.readu32(this.currentClearRGBA, 0);
		for (let i = 0; i < expectedLen; i += 4) {
			buffer.writeu32(this.clearingGrid, i, clear32);
		}

		buffer.copy(this.grid, 0, this.clearingGrid, 0);
	}

	public setScale(newScale: number) {
		this.scale = math.clamp(newScale, 1, 22);

		const [r, g, b, a] = this.saveClearColor();
		const newW = math.floor(this.width / this.scale);
		const newH = math.floor(this.height / this.scale);
		this.createEditableImage(newW, newH);

		const len = newW * newH * 4;
		this.grid = buffer.create(len);
		this.clearingGrid = buffer.create(len);
		this.currentClearRGBA = buffer.create(4);

		this.restoreClearColor(r, g, b, a, len);
	}

	public runFragmentLoop(fragment: FragmentFunction, timeRunning: number) {
		if (!this.editableImage) return;

		const w = this.getWidth();
		const h = this.getHeight();
		const gridBuf = this.grid;

		const mousePixel = getMouseCanvasPixel(this.imageLabel, this.editableImage);
		const mouseX = mousePixel?.X ?? -1;
		const mouseY = mousePixel?.Y ?? -1;

		let index = 0;
		for (let y = 1; y <= h; y++) {
			const isYHover = y === mouseY;
			task.spawn(() => {
				for (let x = 1; x <= w; x++) {
					const isHover = isYHover && x === mouseX;
					const [color, alpha] = fragment(x, y, w, h, timeRunning, isHover);

					buffer.writeu8(gridBuf, index + 0, math.floor(color.R * 255));
					buffer.writeu8(gridBuf, index + 1, math.floor(color.G * 255));
					buffer.writeu8(gridBuf, index + 2, math.floor(color.B * 255));
					buffer.writeu8(gridBuf, index + 3, math.clamp(alpha, 0, 1) * 255);
					index += 4;
				}
			});
		}
	}

	public flushBuffer() {
		if (this.resolution.X <= 0 || this.resolution.Y <= 0) {
			return;
		}
		this.editableImage?.WritePixelsBuffer(new Vector2(0, 0), this.resolution, this.grid);
	}

	public setClearRGBA(r: number, g: number, b: number, a: number) {
		const ri = math.floor(r * 255);
		const gi = math.floor(g * 255);
		const bi = math.floor(b * 255);
		const ai = math.floor(a * 255);

		buffer.writeu8(this.currentClearRGBA, 0, ri);
		buffer.writeu8(this.currentClearRGBA, 1, gi);
		buffer.writeu8(this.currentClearRGBA, 2, bi);
		buffer.writeu8(this.currentClearRGBA, 3, ai);

		const clearUint32 = buffer.readu32(this.currentClearRGBA, 0);
		const totalBytes = this.getWidth() * this.getHeight() * 4;

		for (let i = 0; i < totalBytes; i += 4) {
			buffer.writeu32(this.clearingGrid, i, clearUint32);
		}
	}

	public clear() {
		buffer.copy(this.grid, 0, this.clearingGrid, 0);
	}

	public resize(newWidth: number, newHeight: number, newScale: number) {
		if (newScale !== this.scale) {
			this.setScale(newScale);
		}
		if (newWidth === this.width && newHeight === this.height) return;

		const [r, g, b, a] = this.saveClearColor();
		const newW = math.floor(newWidth / this.scale);
		const newH = math.floor(newHeight / this.scale);
		this.createEditableImage(newW, newH);

		this.width = newWidth;
		this.height = newHeight;
		this.resolution = new Vector2(newW, newH);

		const len = newW * newH * 4;
		this.grid = buffer.create(len);
		this.clearingGrid = buffer.create(len);
		this.currentClearRGBA = buffer.create(4);

		this.restoreClearColor(r, g, b, a, len);
	}

	public destroy() {
		this.editableImage?.Destroy();
		this.editableImage = undefined;
	}
}
