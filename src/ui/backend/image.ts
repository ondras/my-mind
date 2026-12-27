import BackendUI from "./backend.js";
import Image, { Format } from "../../backend/image.js";


export default class ImageUI extends BackendUI<Image> {
	constructor() {
		super(new Image(), "Image");
	}

	protected get format() { return this.node.querySelector<HTMLSelectElement>(".format")!; }
	protected get transparent() { return this.node.querySelector<HTMLInputElement>(".transparent")!; }

	async save() {
		try {
			let url = await this.backend.save(this.format.value as Format, this.transparent.checked);
			this.backend.download(url);
		} catch (e) {
			this.error(e);
		}
	}

	load() {}
}
